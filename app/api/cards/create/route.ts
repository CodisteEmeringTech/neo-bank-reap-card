import { type NextRequest, NextResponse } from "next/server"

const REAP_API_BASE_URL = "https://sandbox.api.caas.reap.global"
const REAP_API_KEY = "2m8c6ndhsx623qrek8zjfpyv3"

export async function POST(request: NextRequest) {
  try {
    console.log("=== Card Creation API Called ===")

    // Check if request has body
    const contentType = request.headers.get("content-type")
    console.log("Content-Type:", contentType)

    if (!contentType || !contentType.includes("application/json")) {
      return NextResponse.json({ error: "Content-Type must be application/json" }, { status: 400 })
    }

    let body
    try {
      body = await request.json()
      console.log("Request body received:", JSON.stringify(body, null, 2))
    } catch (parseError) {
      console.error("Failed to parse request body:", parseError)
      return NextResponse.json({ error: "Invalid JSON in request body" }, { status: 400 })
    }

    // Validate required fields
    if (!body.kyc?.firstName || !body.kyc?.lastName || !body.meta?.email) {
      return NextResponse.json(
        {
          error: "Missing required fields: firstName, lastName, or email",
        },
        { status: 400 },
      )
    }

    // Validate customerType
    if (!["Business", "Consumer"].includes(body.customerType)) {
      return NextResponse.json(
        {
          error: "customerType must be either 'Business' or 'Consumer'",
        },
        { status: 400 },
      )
    }

    // Consumer-specific validations
    if (body.customerType === "Consumer") {
      if (body.kyc.firstName.length > 20) {
        return NextResponse.json(
          {
            error: "firstName must be 20 characters or less for Consumer type",
          },
          { status: 400 },
        )
      }

      if (body.kyc.lastName.length > 20) {
        return NextResponse.json(
          {
            error: "lastName must be 20 characters or less for Consumer type",
          },
          { status: 400 },
        )
      }

      if (body.kyc.idDocumentNumber.length > 255) {
        return NextResponse.json(
          {
            error: "idDocumentNumber must be 255 characters or less for Consumer type",
          },
          { status: 400 },
        )
      }

      // Validate Consumer ID document types
      const validConsumerIdTypes = [
        "Passport",
        "Health",
        "NationalID",
        "TaxIDNumber",
        "SocialService",
        "DriversLicense",
      ]
      if (!validConsumerIdTypes.includes(body.kyc.idDocumentType)) {
        return NextResponse.json(
          {
            error: `Invalid idDocumentType for Consumer. Must be one of: ${validConsumerIdTypes.join(", ")}`,
          },
          { status: 400 },
        )
      }

      // Validate date format (YYYY-MM-DD)
      const dateRegex = /^\d{4}-\d{2}-\d{2}$/
      if (!dateRegex.test(body.kyc.dob)) {
        return NextResponse.json(
          {
            error: "dob must be in YYYY-MM-DD format for Consumer type",
          },
          { status: 400 },
        )
      }

      // Validate residential address is provided
      if (!body.kyc.residentialAddress || !body.kyc.residentialAddress.line1) {
        return NextResponse.json(
          {
            error: "residentialAddress is required for Consumer type",
          },
          { status: 400 },
        )
      }
    }

    // Additional validation for names
    if (!body.kyc.firstName.trim() || !body.kyc.lastName.trim()) {
      return NextResponse.json(
        {
          error: "First name and last name cannot be empty",
        },
        { status: 400 },
      )
    }

    // Ensure we have either signature or expiresAt
    const hasSignature = body.kyc.signature && body.kyc.signature.trim() !== ""
    const hasExpiresAt = body.kyc.expiresAt && body.kyc.expiresAt.trim() !== ""

    if (!hasSignature && !hasExpiresAt) {
      return NextResponse.json(
        {
          error: "Either signature or document expiry date must be provided",
        },
        { status: 400 },
      )
    }

    // Format the data according to Reap API requirements
    const kycData: any = {
      firstName: body.kyc.firstName,
      lastName: body.kyc.lastName,
      dob: body.kyc.dob,
      residentialAddress: {
        line1: body.kyc.residentialAddress.line1,
        line2: body.kyc.residentialAddress.line2 || "",
        line3: body.kyc.residentialAddress.line3 || "",
        line4: body.kyc.residentialAddress.line4 || "",
        line5: body.kyc.residentialAddress.line5 || "",
        country: body.kyc.residentialAddress.country || "HKG",
        postalCode: body.kyc.residentialAddress.postalCode,
        city: body.kyc.residentialAddress.city,
      },
      idDocumentType: body.kyc.idDocumentType || "Passport",
      idDocumentNumber: body.kyc.idDocumentNumber,
    }

    const cardData: any = {
      cardType: body.cardType || "Virtual",
      spendLimit: body.spendLimit || 0,
      customerType: body.customerType || "Consumer",
      kyc: kycData,
      expiryDate: body.expiryDate,
      preferredCardName: body.preferredCardName,
      meta: {
        otpPhoneNumber: {
          dialCode: body.meta.otpPhoneNumber.dialCode || 852,
          phoneNumber: body.meta.otpPhoneNumber.phoneNumber,
        },
        id: body.meta.id,
        email: body.meta.email,
      },
    }

    // Only include secondaryCardName for Physical cards
    if (body.cardType === "Physical" && body.secondaryCardName) {
      cardData.secondaryCardName = body.secondaryCardName
    }

    console.log("Sending request to Reap API:", JSON.stringify(cardData, null, 2))

    // Add timeout to prevent hanging requests
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout

    const response = await fetch(`${REAP_API_BASE_URL}/cards`, {
      method: "POST",
      headers: {
        "Accept-Version": "v1.0",
        Accept: "application/json",
        "Content-Type": "application/json",
        "x-reap-api-key": REAP_API_KEY,
      },
      body: JSON.stringify(cardData),
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    console.log("Reap API Response status:", response.status)
    console.log("Reap API Response headers:", Object.fromEntries(response.headers.entries()))

    // Check if response is HTML (error page)
    const responseContentType = response.headers.get("content-type")
    if (responseContentType && responseContentType.includes("text/html")) {
      const htmlText = await response.text()
      console.error("Received HTML instead of JSON:", htmlText.substring(0, 500))

      return NextResponse.json(
        {
          error: "API returned HTML response instead of JSON",
          details: "The card creation endpoint may be unavailable or the request format is incorrect",
          status: response.status,
        },
        { status: 502 },
      )
    }

    let responseData
    try {
      responseData = await response.json()
      console.log("Parsed API response:", responseData)
    } catch (parseError) {
      console.error("Failed to parse API response JSON:", parseError)
      return NextResponse.json(
        {
          error: "Invalid JSON response from API",
          details: "The API response could not be parsed",
          status: response.status,
        },
        { status: 502 },
      )
    }

    if (!response.ok) {
      console.error("Reap API Error:", responseData)
      return NextResponse.json(
        {
          error: "Failed to create card",
          details: responseData,
          status: response.status,
        },
        { status: response.status },
      )
    }

    return NextResponse.json({
      success: true,
      data: responseData,
      message: "Card created successfully",
    })
  } catch (error) {
    console.error("=== Card Creation API Error ===")
    console.error("Error details:", error)

    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json(
        {
          error: "Request timed out",
          details: "The card creation request took too long to complete",
        },
        { status: 408 },
      )
    }

    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
