import { type NextRequest, NextResponse } from "next/server"

const REAP_API_BASE_URL = "https://sandbox.api.caas.reap.global"
const REAP_API_KEY = "2m8c6ndhsx623qrek8zjfpyv3"

export async function PUT(request: NextRequest, { params }: { params: { cardId: string } }) {
  try {
    const { cardId } = params
    const body = await request.json()

    // Validate required fields
    if (!body.reason || typeof body.reason !== "string") {
      return NextResponse.json(
        {
          error: "reason field is required and must be a string",
        },
        { status: 400 },
      )
    }

    console.log(`Blocking card ${cardId} with reason: ${body.reason}`)

    const response = await fetch(`${REAP_API_BASE_URL}/cards/${cardId}/block`, {
      method: "PUT",
      headers: {
        "Accept-Version": "v1.0",
        Accept: "application/json",
        "Content-Type": "application/json",
        "x-reap-api-key": REAP_API_KEY,
      },
      body: JSON.stringify({ reason: body.reason }),
    })

    const responseData = await response.json()

    if (!response.ok) {
      console.error("Reap API Error:", responseData)
      return NextResponse.json(
        {
          error: "Failed to block card",
          details: responseData,
          status: response.status,
        },
        { status: response.status },
      )
    }

    return NextResponse.json({
      success: true,
      data: responseData,
      message: "Card blocked successfully",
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
