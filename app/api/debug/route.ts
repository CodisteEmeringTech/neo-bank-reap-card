import { NextResponse } from "next/server"

const REAP_API_BASE_URL = "https://sandbox.api.caas.reap.global"
const REAP_API_KEY = "2m8c6ndhsx623qrek8zjfpyv3"

export async function GET() {
  try {
    console.log("Testing Reap API connection...")

    const response = await fetch(`${REAP_API_BASE_URL}/cards?page=1&limit=5`, {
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
      responseBody = await response.json()
    } else {
      responseBody = await response.text()
    }

    return NextResponse.json({
      success: true,
      debug: {
        url: `${REAP_API_BASE_URL}/cards?page=1&limit=5`,
        status: response.status,
        statusText: response.statusText,
        headers: responseHeaders,
        contentType,
        body: responseBody,
      },
    })
  } catch (error) {
    return NextResponse.json({
      success: false,
      error: error instanceof Error ? error.message : "Unknown error",
      debug: {
        url: `${REAP_API_BASE_URL}/cards?page=1&limit=5`,
        apiKey: REAP_API_KEY ? "Present" : "Missing",
      },
    })
  }
}
