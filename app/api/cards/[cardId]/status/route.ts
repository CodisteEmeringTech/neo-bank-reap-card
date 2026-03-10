import { type NextRequest, NextResponse } from "next/server"

const REAP_API_BASE_URL = "https://sandbox.api.caas.reap.global"
const REAP_API_KEY = "2m8c6ndhsx623qrek8zjfpyv3"

export async function PUT(request: NextRequest, { params }: { params: { cardId: string } }) {
  try {
    const { cardId } = params
    const body = await request.json()

    // Validate required fields
    if (typeof body.freeze !== "boolean") {
      return NextResponse.json(
        {
          error: "freeze field is required and must be a boolean",
        },
        { status: 400 },
      )
    }

    console.log(`${body.freeze ? "Freezing" : "Unfreezing"} card ${cardId}...`)

    const response = await fetch(`${REAP_API_BASE_URL}/cards/${cardId}/status`, {
      method: "PUT",
      headers: {
        "Accept-Version": "v1.0",
        Accept: "application/json",
        "Content-Type": "application/json",
        "x-reap-api-key": REAP_API_KEY,
      },
      body: JSON.stringify({ freeze: body.freeze }),
    })

    const responseData = await response.json()

    if (!response.ok) {
      console.error("Reap API Error:", responseData)
      return NextResponse.json(
        {
          error: `Failed to ${body.freeze ? "freeze" : "unfreeze"} card`,
          details: responseData,
          status: response.status,
        },
        { status: response.status },
      )
    }

    return NextResponse.json({
      success: true,
      data: responseData,
      message: `Card ${body.freeze ? "frozen" : "unfrozen"} successfully`,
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
