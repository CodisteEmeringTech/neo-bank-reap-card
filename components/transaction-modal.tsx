"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Label } from "@/components/ui/label"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { CreditCard, Loader2, CheckCircle, XCircle, ShoppingBag, Shield } from "lucide-react"

interface Product {
  id: string
  name: string
  price: number
  image: string
}

interface CardData {
  id: string
  cardName: string
  last4: string
  availableCredit: string
  status: string
}

interface TransactionModalProps {
  product: Product | null
  cards: CardData[]
  isOpen: boolean
  onClose: () => void
  onTransactionComplete: () => void
}

export function TransactionModal({ product, cards, isOpen, onClose, onTransactionComplete }: TransactionModalProps) {
  const [selectedCardId, setSelectedCardId] = useState<string>("")
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  if (!product) return null

  const selectedCard = cards.find((card) => card.id === selectedCardId)

  const resetState = () => {
    setSelectedCardId("")
    setResult(null)
    setError(null)
  }

  const handleClose = () => {
    resetState()
    onClose()
  }

  const handleTransaction = async () => {
    if (!selectedCard) {
      setError("Please select a card")
      return
    }

    // Check if card has sufficient balance
    const availableBalance = Number.parseFloat(selectedCard.availableCredit)
    if (availableBalance < product.price) {
      setError(
        `Insufficient balance. Available: ${formatPrice(availableBalance)}, Required: ${formatPrice(product.price)}`,
      )
      return
    }

    setIsLoading(true)
    setError(null)
    setResult(null)

    try {
      const transactionData = {
        cardID: selectedCard.id,
        billAmount: product.price,
      }

      console.log("Initiating transaction:", transactionData)

      const response = await fetch("/api/transactions/simulate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(transactionData),
      })

      const data = await response.json()
      console.log("Transaction response:", data)

      if (!response.ok) {
        throw new Error(data.error || "Transaction failed")
      }

      setResult(data)

      // Auto-close on success after showing result
      if (data.success) {
        setTimeout(() => {
          onTransactionComplete()
          handleClose()
        }, 3000)
      }
    } catch (err) {
      console.error("Transaction error:", err)
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price)
  }

  // Success/Error Result Display
  if (result) {
    const isSuccess = result.success && result.data

    return (
      <Dialog open={isOpen} onOpenChange={handleClose}>
        <DialogContent className="max-w-md bg-white/80 backdrop-blur-2xl border border-white/20 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-purple-50/30 to-pink-50/50 rounded-lg" />

          <div className="relative z-10 text-center py-8">
            {isSuccess ? (
              <>
                <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Transaction Successful!</h3>
                <p className="text-gray-600 mb-4">Your purchase has been processed successfully.</p>
                <div className="bg-green-50/80 p-4 rounded-lg text-left">
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Product:</strong> {product.name}
                  </p>
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Amount:</strong> {formatPrice(product.price)}
                  </p>
                  <p className="text-sm text-gray-700 mb-2">
                    <strong>Card:</strong> •••• {selectedCard?.last4}
                  </p>
                  {result.data && (
                    <div className="mt-3 p-2 bg-gray-100/80 rounded text-xs">
                      <strong>Response:</strong>
                      <pre className="mt-1 overflow-auto">{JSON.stringify(result.data, null, 2)}</pre>
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-500 mt-4">Closing automatically...</p>
              </>
            ) : (
              <>
                <XCircle className="h-16 w-16 text-red-500 mx-auto mb-4" />
                <h3 className="text-xl font-semibold text-gray-900 mb-2">Transaction Failed</h3>
                <p className="text-gray-600 mb-4">There was an issue processing your payment.</p>
                <div className="bg-red-50/80 p-4 rounded-lg text-left">
                  <p className="text-sm text-red-700 mb-2">
                    <strong>Error:</strong> {result.error || "Unknown error"}
                  </p>
                  {result.details && (
                    <pre className="text-xs text-red-600 overflow-auto mt-2 bg-red-100/50 p-2 rounded">
                      {JSON.stringify(result.details, null, 2)}
                    </pre>
                  )}
                </div>
                <Button onClick={handleClose} className="mt-4">
                  Try Again
                </Button>
              </>
            )}
          </div>
        </DialogContent>
      </Dialog>
    )
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl bg-white/80 backdrop-blur-2xl border border-white/20 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-purple-50/30 to-pink-50/50 rounded-lg" />

        <DialogHeader className="relative z-10">
          <DialogTitle className="flex items-center gap-3 text-xl">
            <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl text-white shadow-lg">
              <ShoppingBag className="h-5 w-5" />
            </div>
            Secure Checkout
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 relative z-10">
          {/* Product Summary */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-white/30 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <ShoppingBag className="h-5 w-5" />
              Order Summary
            </h3>
            <div className="flex items-center gap-4">
              <img
                src={product.image || "/placeholder.svg"}
                alt={product.name}
                className="w-20 h-20 object-cover rounded-lg"
              />
              <div className="flex-1">
                <h4 className="font-semibold text-gray-800">{product.name}</h4>
                <p className="text-2xl font-bold text-purple-600">{formatPrice(product.price)}</p>
              </div>
            </div>
          </div>

          {/* Card Selection */}
          <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-white/30 shadow-lg">
            <h3 className="text-lg font-semibold text-gray-800 mb-4 flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment Method
            </h3>
            <div className="space-y-4">
              <div>
                <Label htmlFor="card-select">Select Card</Label>
                <Select value={selectedCardId} onValueChange={setSelectedCardId}>
                  <SelectTrigger className="mt-1">
                    <SelectValue placeholder="Choose a card for payment" />
                  </SelectTrigger>
                  <SelectContent>
                    {cards.map((card) => (
                      <SelectItem key={card.id} value={card.id}>
                        <div className="flex items-center justify-between w-full">
                          <span>
                            {card.cardName} •••• {card.last4}
                          </span>
                          <span className="text-green-600 font-semibold ml-4">
                            {formatPrice(Number.parseFloat(card.availableCredit))}
                          </span>
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {selectedCard && (
                <div className="bg-gray-50/80 p-4 rounded-lg">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Available Credit:</span>
                    <span className="font-semibold text-green-600">
                      {formatPrice(Number.parseFloat(selectedCard.availableCredit))}
                    </span>
                  </div>
                  <div className="flex justify-between items-center mt-1">
                    <span className="text-sm text-gray-600">After Purchase:</span>
                    <span className="font-semibold text-gray-800">
                      {formatPrice(Number.parseFloat(selectedCard.availableCredit) - product.price)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Security Notice */}
          <div className="bg-green-50/80 backdrop-blur-xl rounded-2xl p-4 border border-green-200/50">
            <div className="flex items-center gap-3">
              <Shield className="h-5 w-5 text-green-600" />
              <div>
                <p className="text-sm font-semibold text-green-800">Secure Transaction</p>
                <p className="text-xs text-green-700">
                  Your payment is protected by advanced encryption and fraud detection.
                </p>
              </div>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <Alert variant="destructive" className="bg-red-50/80 backdrop-blur-xl border-red-200/50">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Action Buttons */}
          <div className="flex gap-3 pt-4">
            <Button
              onClick={handleClose}
              variant="outline"
              className="flex-1 bg-white/60 backdrop-blur-xl border-white/30 hover:bg-white/80"
            >
              Cancel
            </Button>
            <Button
              onClick={handleTransaction}
              disabled={isLoading || !selectedCardId}
              className="flex-1 bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  <CreditCard className="w-4 h-4 mr-2" />
                  Pay {formatPrice(product.price)}
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  )
}
