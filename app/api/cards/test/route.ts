import { NextResponse } from "next/server"

const REAP_API_BASE_URL = "https://sandbox.api.caas.reap.global"
const REAP_API_KEY = "2m8c6ndhsx623qrek8zjfpyv3"

export async function GET() {
  try {
    console.log("Testing Reap API connection...")
    console.log("API Base URL:", REAP_API_BASE_URL)
    console.log("API Key present:", REAP_API_KEY ? "Yes" : "No")

    // Test basic connectivity
    const response = await fetch(`${REAP_API_BASE_URL}/cards?page=1&limit=1`, {
      method: "GET",
      headers: {
        "Accept-Version": "v1.0",
        Accept: "application/json",
        "x-reap-api-key": REAP_API_KEY,
      },
    })

    const responseHeaders = Object.fromEntries(response.headers.entries())
    const contentType = response.headers.get("content-type")

    let responseBody
    if (contentType && contentType.includes("application/json")) {
      try {
        responseBody = await response.json()
      } catch (e) {
        responseBody = "Failed to parse JSON"
      }
    } else {
      responseBody = await response.text()
    }

    return NextResponse.json({
      success: true,
      test: {
        url: `${REAP_API_BASE_URL}/cards?page=1&limit=1`,
        status: response.status,
        statusText: response.statusText,
        headers: responseHeaders,
        contentType,
        body: responseBody,
        apiKeyPresent: !!REAP_API_KEY,
        timestamp: new Date().toISOString(),
      },
    })
  } catch (error) {
    console.error("API Test Error:", error)
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      test: {
        url: `${REAP_API_BASE_URL}/cards?page=1&limit=1`,
        apiKeyPresent: !!REAP_API_KEY,
        timestamp: new Date().toISOString(),
      },
    })
  }
}
