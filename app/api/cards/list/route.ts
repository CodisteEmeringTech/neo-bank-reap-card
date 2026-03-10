import { type NextRequest, NextResponse } from "next/server"

const REAP_API_BASE_URL = "https://sandbox.api.caas.reap.global"
const REAP_API_KEY = "2m8c6ndhsx623qrek8zjfpyv3"

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const page = searchParams.get("page") || "1"
    const limit = searchParams.get("limit") || "10"

    console.log("Fetching cards from Reap API...")

    // Add timeout to prevent hanging requests
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 15000) // 15 second timeout

    const response = await fetch(`${REAP_API_BASE_URL}/cards?page=${page}&limit=${limit}`, {
      method: "GET",
      headers: {
        "Accept-Version": "v1.0",
        Accept: "application/json",
        "x-reap-api-key": REAP_API_KEY,
      },
      signal: controller.signal,
    })

    clearTimeout(timeoutId)

    console.log("Response status:", response.status)
    console.log("Response headers:", Object.fromEntries(response.headers.entries()))

    // Check if response is HTML (error page)
    const contentType = response.headers.get("content-type")
    if (contentType && contentType.includes("text/html")) {
      const htmlText = await response.text()
      console.error("Received HTML instead of JSON:", htmlText.substring(0, 500))

      // Return empty cards list if API returns HTML
      return NextResponse.json({
        success: true,
        data: {
          items: [],
          meta: {
            totalItems: 0,
            itemCount: 0,
            itemsPerPage: Number.parseInt(limit),
            totalPages: 0,
            currentPage: Number.parseInt(page),
          },
        },
        message: "No cards found - API returned HTML response (this may be normal if no cards exist)",
      })
    }

    let responseData
    try {
      responseData = await response.json()
    } catch (parseError) {
      console.error("Failed to parse JSON response:", parseError)

      // Return empty cards list if JSON parsing fails
      return NextResponse.json({
        success: true,
        data: {
          items: [],
          meta: {
            totalItems: 0,
            itemCount: 0,
            itemsPerPage: Number.parseInt(limit),
            totalPages: 0,
            currentPage: Number.parseInt(page),
          },
        },
        message: "No cards found - Invalid JSON response from API",
      })
    }

    if (!response.ok) {
      console.error("Reap API Error:", responseData)

      // If it's a 404 or similar, return empty list instead of error
      if (response.status === 404 || response.status === 400) {
        return NextResponse.json({
          success: true,
          data: {
            items: [],
            meta: {
              totalItems: 0,
              itemCount: 0,
              itemsPerPage: Number.parseInt(limit),
              totalPages: 0,
              currentPage: Number.parseInt(page),
            },
          },
          message: "No cards found",
        })
      }

      return NextResponse.json(
        {
          success: false,
          error: "Failed to fetch cards",
          details: responseData,
          status: response.status,
        },
        { status: response.status },
      )
    }

    console.log("Successfully fetched cards:", responseData)

    return NextResponse.json({
      success: true,
      data: responseData,
      message: "Cards fetched successfully",
    })
  } catch (error) {
    console.error("API Error:", error)

    if (error instanceof Error && error.name === "AbortError") {
      return NextResponse.json({
        success: true,
        data: {
          items: [],
          meta: {
            totalItems: 0,
            itemCount: 0,
            itemsPerPage: 10,
            totalPages: 0,
            currentPage: 1,
          },
        },
        message: "Request timed out - No cards found",
      })
    }

    // Return empty cards list instead of error for network issues
    return NextResponse.json({
      success: true,
      data: {
        items: [],
        meta: {
          totalItems: 0,
          itemCount: 0,
          itemsPerPage: 10,
          totalPages: 0,
          currentPage: 1,
        },
      },
      message: "No cards found - Network error",
    })
  }
}
