import { type NextRequest, NextResponse } from "next/server"

const REAP_API_BASE_URL = "https://sandbox.api.caas.reap.global"
const REAP_API_KEY = "2m8c6ndhsx623qrek8zjfpyv3"

export async function POST(request: NextRequest) {
  try {
    const body = await request.json()

    // Validate required fields
    if (!body.cardID || !body.billAmount) {
      return NextResponse.json(
        {
          error: "Missing required fields: cardID or billAmount",
        },
        { status: 400 },
      )
    }

    // Format the transaction data with only required fields
    const transactionData = {
      cardID: body.cardID,
      billAmount: Number(body.billAmount),
    }

    console.log("Simulating transaction with data:", JSON.stringify(transactionData, null, 2))

    const response = await fetch(`${REAP_API_BASE_URL}/simulate/authorisation`, {
      method: "POST",
      headers: {
        "Accept-Version": "v1.0",
        Accept: "application/json",
        "Content-Type": "application/json",
        "x-reap-api-key": REAP_API_KEY,
      },
      body: JSON.stringify(transactionData),
    })

    console.log("Response status:", response.status)
    console.log("Response headers:", Object.fromEntries(response.headers.entries()))

    // Check if response is HTML (error page)
    const contentType = response.headers.get("content-type")
    if (contentType && contentType.includes("text/html")) {
      const htmlText = await response.text()
      console.error("Received HTML instead of JSON:", htmlText.substring(0, 500))

      return NextResponse.json(
        {
          error: "API returned HTML response instead of JSON",
          details: "The transaction simulation endpoint may be unavailable or the request format is incorrect",
          status: response.status,
        },
        { status: 502 },
      )
    }

    let responseData
    try {
      responseData = await response.json()
    } catch (parseError) {
      console.error("Failed to parse JSON response:", parseError)
      return NextResponse.json(
        {
          error: "Invalid JSON response from API",
          details: "The API response could not be parsed",
          status: response.status,
        },
        { status: 502 },
      )
    }

    console.log("API Response:", responseData)

    if (!response.ok) {
      console.error("Reap API Error:", responseData)
      return NextResponse.json(
        {
          error: "Transaction simulation failed",
          details: responseData,
          status: response.status,
        },
        { status: response.status },
      )
    }

    return NextResponse.json({
      success: true,
      data: responseData,
      message: "Transaction simulated successfully",
    })
  } catch (error) {
    console.error("API Error:", error)
    return NextResponse.json(
      {
        error: "Internal server error",
        details: error instanceof Error ? error.message : "Unknown error",
      },
      { status: 500 },
    )
  }
}
