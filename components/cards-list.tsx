"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, RefreshCw, Plus, CreditCard, Sparkles, AlertCircle } from "lucide-react"
import { CardDisplay } from "./card-display"
import { CardDetailsModal } from "./card-details-modal"
import { CardActionsModal } from "./card-actions-modal"

interface SpendControl {
  spendControlAmount: {
    dailySpent: string
    weeklySpent: string
    monthlySpent: string
    yearlySpent: string
    allTimeSpent: string
  }
  spendControlCap: {
    transactionLimit: string
    dailyLimit: string
    weeklyLimit: string
    monthlyLimit: string
    yearlyLimit: string
    allTimeLimit: string
  }
  atmControl: {
    dailyFrequency: string
    monthlyFrequency: string
    dailyWithdrawal: string
    monthlyWithdrawal: string
  }
}

interface CardData {
  id: string
  cardName: string
  secondaryCardName: string
  last4: string
  cardType: string
  availableCredit: string
  status: string
  physicalCardStatus: string
  shippingAddress: any
  spendControl: SpendControl
  cardDesign: string
  threeDSForwarding: boolean
  meta: {
    id: string
    email: string
    otpPhoneNumber: {
      dialCode: number
      phoneNumber: string
    }
  }
}

interface CardsResponse {
  success: boolean
  data: {
    items: CardData[]
    meta: {
      totalItems: number
      itemCount: number
      itemsPerPage: number
      totalPages: number
      currentPage: number
    }
  }
  message: string
}

interface CardsListProps {
  onCreateCard: () => void
}

export function CardsList({ onCreateCard }: CardsListProps) {
  const [cards, setCards] = useState<CardData[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<any>(null)
  const [selectedCard, setSelectedCard] = useState<CardData | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [selectedCardForActions, setSelectedCardForActions] = useState<CardData | null>(null)
  const [isActionsModalOpen, setIsActionsModalOpen] = useState(false)
  const [apiMessage, setApiMessage] = useState<string | null>(null)

  const fetchCards = async (pageNum = 1) => {
    setIsLoading(true)
    setError(null)
    setApiMessage(null)

    try {
      console.log("Fetching cards from API...")

      // Add timeout to prevent hanging requests
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 10000) // 10 second timeout

      const response = await fetch(`/api/cards/list?page=${pageNum}&limit=10`, {
        signal: controller.signal,
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      clearTimeout(timeoutId)

      console.log("Response status:", response.status)
      console.log("Response headers:", Object.fromEntries(response.headers.entries()))

      // Check content type first
      const contentType = response.headers.get("content-type")
      console.log("Content-Type:", contentType)

      if (!contentType || !contentType.includes("application/json")) {
        const text = await response.text()
        console.error("Non-JSON response:", text.substring(0, 200))

        // If we get HTML, it might be a Next.js error page or the API route doesn't exist
        if (text.includes("<!DOCTYPE html")) {
          throw new Error("API endpoint returned HTML instead of JSON. The cards API may not be working properly.")
        }

        throw new Error("Server returned non-JSON response")
      }

      // Check if response is ok before parsing
      if (!response.ok) {
        const errorText = await response.text()
        console.error("HTTP error response:", errorText)
        throw new Error(`HTTP error! status: ${response.status}`)
      }

      let data: CardsResponse
      try {
        data = await response.json()
      } catch (parseError) {
        console.error("Failed to parse JSON response:", parseError)
        throw new Error("Invalid JSON response from server")
      }

      console.log("API Response:", data)

      // Handle the response data structure
      let cardsData: CardData[] = []
      let metaData = {
        totalItems: 0,
        itemCount: 0,
        itemsPerPage: Number.parseInt(String(10)),
        totalPages: 0,
        currentPage: pageNum,
      }

      if (data && typeof data === "object") {
        if (data.success === false && data.error) {
          throw new Error(data.error || "Failed to fetch cards")
        }

        if (data.data) {
          if (Array.isArray(data.data)) {
            // If data.data is directly an array
            cardsData = data.data.filter((card: CardData) => card.status && card.status.toUpperCase() !== "DELETED")
            metaData.totalItems = cardsData.length
            metaData.itemCount = cardsData.length
          } else if (data.data.items && Array.isArray(data.data.items)) {
            // If data.data has items property
            cardsData = data.data.items.filter(
              (card: CardData) => card.status && card.status.toUpperCase() !== "DELETED",
            )
            metaData = { ...metaData, ...data.data.meta }
            metaData.totalItems = cardsData.length
            metaData.itemCount = cardsData.length
          }
        }

        if (data.message) {
          setApiMessage(data.message)
        }
      }

      setCards(cardsData)
      setPagination(metaData)
      setPage(pageNum)

      console.log("Cards loaded:", cardsData.length)
    } catch (err) {
      console.error("Error fetching cards:", err)

      if (err instanceof Error) {
        if (err.name === "AbortError") {
          setError("Request timed out. Please try again.")
        } else {
          setError(err.message)
        }
      } else {
        setError("An unknown error occurred while fetching cards")
      }

      setCards([])
      setPagination(null)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchCards()
  }, [])

  const handleViewDetails = (card: CardData) => {
    console.log("handleViewDetails called with card:", card.id, card.cardName)
    setSelectedCard(card)
    setIsModalOpen(true)
  }

  const handleCloseModal = () => {
    setIsModalOpen(false)
    setSelectedCard(null)
  }

  const handleManageCard = (card: CardData) => {
    console.log("handleManageCard called with card:", card.id, card.cardName)
    setSelectedCardForActions(card)
    setIsActionsModalOpen(true)
  }

  const handleCloseActionsModal = () => {
    setIsActionsModalOpen(false)
    setSelectedCardForActions(null)
  }

  const handleActionComplete = () => {
    // Refresh the cards list after an action is completed
    fetchCards(page)
  }

  return (
    <div className="space-y-8">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent">
            My Cards
          </h2>
          <p className="text-gray-300 text-lg">Manage and view all your cards</p>
        </div>
        <div className="flex gap-3">
          <Button
            onClick={() => fetchCards(page)}
            disabled={isLoading}
            className="bg-black/20 backdrop-blur-xl border-white/10 hover:bg-black/30 text-white/90 shadow-lg"
            variant="outline"
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
          <Button
            onClick={onCreateCard}
            className="bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-700 hover:to-purple-800 text-white shadow-lg hover:shadow-xl transition-all duration-300"
          >
            <Plus className="mr-2 h-4 w-4" />
            Add New Card
          </Button>
        </div>
      </div>

      {/* API Message */}
      {apiMessage && !error && (
        <Alert className="bg-blue-900/20 backdrop-blur-xl border-blue-400/20 text-blue-100">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>{apiMessage}</AlertDescription>
        </Alert>
      )}

      {/* Error Message */}
      {error && (
        <Alert variant="destructive" className="bg-red-900/20 backdrop-blur-xl border-red-400/20 text-red-100">
          <AlertDescription>
            <div className="space-y-2">
              <p>
                <strong>Error:</strong> {error}
              </p>
              <p className="text-sm">This might happen if:</p>
              <ul className="text-sm list-disc list-inside space-y-1">
                <li>The API endpoint is not responding correctly</li>
                <li>No cards have been created yet</li>
                <li>Network connectivity issues</li>
                <li>The server is experiencing issues</li>
              </ul>
              <p className="text-sm">Try creating a new card first, then refresh this page.</p>
            </div>
          </AlertDescription>
        </Alert>
      )}

      {isLoading && cards.length === 0 ? (
        <div className="flex items-center justify-center py-16">
          <div className="text-center">
            <Loader2 className="h-12 w-12 animate-spin text-blue-400 mx-auto mb-4" />
            <span className="text-lg text-white">Loading your cards...</span>
            <p className="text-sm text-gray-400 mt-2">This may take a moment...</p>
          </div>
        </div>
      ) : cards.length === 0 ? (
        <div className="text-center py-16">
          <div className="bg-black/20 backdrop-blur-xl rounded-3xl shadow-2xl p-12 max-w-md mx-auto border border-white/10">
            <div className="p-4 bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl text-white shadow-lg w-fit mx-auto mb-6">
              <CreditCard className="h-12 w-12" />
            </div>
            <h3 className="text-2xl font-bold text-white mb-3 flex items-center justify-center gap-2">
              No cards found
              <Sparkles className="h-6 w-6 text-purple-400" />
            </h3>
            <p className="text-gray-300 mb-8 text-lg">
              {error
                ? "There was an issue loading your cards. Try creating a new card to get started."
                : "You haven't created any cards yet. Create your first card to get started."}
            </p>
            <Button
              onClick={onCreateCard}
              className="bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-700 hover:to-purple-800 text-white shadow-lg hover:shadow-xl transition-all duration-300 px-8 py-3"
            >
              <Plus className="mr-2 h-5 w-5" />
              Create Your First Card
            </Button>
          </div>
        </div>
      ) : (
        <>
          {/* Cards Grid - Improved layout */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-8 justify-items-center">
            {cards.map((card) => (
              <CardDisplay
                key={card.id}
                card={card}
                onViewDetails={handleViewDetails}
                onManageCard={handleManageCard}
              />
            ))}
          </div>

          {/* Pagination */}
          {pagination && pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-3 mt-12">
              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchCards(page - 1)}
                disabled={page <= 1 || isLoading}
                className="bg-black/20 backdrop-blur-xl border-white/10 hover:bg-black/30 shadow-lg text-white/90"
              >
                Previous
              </Button>

              <div className="flex items-center gap-2">
                {Array.from({ length: Math.min(5, pagination.totalPages) }, (_, i) => {
                  const pageNum = i + 1
                  return (
                    <Button
                      key={pageNum}
                      variant={page === pageNum ? "default" : "outline"}
                      size="sm"
                      onClick={() => fetchCards(pageNum)}
                      disabled={isLoading}
                      className={
                        page === pageNum
                          ? "bg-gradient-to-r from-blue-600 to-purple-700 text-white shadow-lg"
                          : "bg-black/20 backdrop-blur-xl border-white/10 hover:bg-black/30 shadow-lg text-white/90"
                      }
                    >
                      {pageNum}
                    </Button>
                  )
                })}
              </div>

              <Button
                variant="outline"
                size="sm"
                onClick={() => fetchCards(page + 1)}
                disabled={page >= pagination.totalPages || isLoading}
                className="bg-black/20 backdrop-blur-xl border-white/10 hover:bg-black/30 shadow-lg text-white/90"
              >
                Next
              </Button>
            </div>
          )}

          {pagination && (
            <div className="text-center text-gray-300 text-lg">
              Showing {cards.length} of {pagination.totalItems} cards
            </div>
          )}
        </>
      )}

      {/* Card Details Modal */}
      <CardDetailsModal card={selectedCard} isOpen={isModalOpen} onClose={handleCloseModal} />

      {/* Card Actions Modal */}
      <CardActionsModal
        card={selectedCardForActions}
        isOpen={isActionsModalOpen}
        onClose={handleCloseActionsModal}
        onActionComplete={handleActionComplete}
      />
    </div>
  )
}
