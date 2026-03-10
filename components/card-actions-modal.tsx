"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Snowflake, Sun, Shield, ShieldOff, Trash2, AlertTriangle, CheckCircle, Loader2, X } from "lucide-react"

interface CardData {
  id: string
  cardName: string
  last4: string
  status: string
}

interface CardActionsModalProps {
  card: CardData | null
  isOpen: boolean
  onClose: () => void
  onActionComplete: () => void
}

type ActionType = "freeze" | "unfreeze" | "block" | "unblock" | "delete" | null

export function CardActionsModal({ card, isOpen, onClose, onActionComplete }: CardActionsModalProps) {
  console.log("CardActionsModal rendered with:", {
    cardId: card?.id,
    cardName: card?.cardName,
    isOpen,
  })

  const [currentAction, setCurrentAction] = useState<ActionType>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [success, setSuccess] = useState<string | null>(null)
  const [blockReason, setBlockReason] = useState("")
  const [deleteConfirmation, setDeleteConfirmation] = useState("")

  if (!card) {
    console.log("CardActionsModal: No card provided")
    return null
  }

  const resetState = () => {
    setCurrentAction(null)
    setIsLoading(false)
    setError(null)
    setSuccess(null)
    setBlockReason("")
    setDeleteConfirmation("")
  }

  const handleClose = () => {
    resetState()
    onClose()
  }

  const handleFreezeUnfreeze = async (freeze: boolean) => {
    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch(`/api/cards/${card.id}/status`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ freeze }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || `Failed to ${freeze ? "freeze" : "unfreeze"} card`)
      }

      setSuccess(data.message)
      setTimeout(() => {
        onActionComplete()
        handleClose()
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleBlock = async () => {
    if (!blockReason.trim()) {
      setError("Please provide a reason for blocking the card")
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch(`/api/cards/${card.id}/block`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ reason: blockReason }),
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to block card")
      }

      setSuccess(data.message)
      setTimeout(() => {
        onActionComplete()
        handleClose()
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleUnblock = async () => {
    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch(`/api/cards/${card.id}/unblock`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to unblock card")
      }

      setSuccess(data.message)
      setTimeout(() => {
        onActionComplete()
        handleClose()
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const handleDelete = async () => {
    if (deleteConfirmation !== card.cardName) {
      setError("Please type the card name exactly to confirm deletion")
      return
    }

    setIsLoading(true)
    setError(null)
    setSuccess(null)

    try {
      const response = await fetch(`/api/cards/${card.id}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (!response.ok) {
        throw new Error(data.error || "Failed to delete card")
      }

      setSuccess(data.message)
      setTimeout(() => {
        onActionComplete()
        handleClose()
      }, 2000)
    } catch (err) {
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const getActionButtons = () => {
    const isActive = card.status.toUpperCase() === "ACTIVE"
    const isBlocked = card.status.toUpperCase() === "BLOCKED"
    const isFrozen = card.status.toUpperCase() === "INACTIVE" || card.status.toUpperCase() === "FROZEN"

    return (
      <div className="grid grid-cols-2 gap-4">
        {/* Freeze/Unfreeze - Fixed Logic */}
        {!isBlocked && (
          <Button
            onClick={() => setCurrentAction(isFrozen ? "unfreeze" : "freeze")}
            className={`${
              isFrozen
                ? "bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700"
                : "bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700"
            } text-white shadow-lg hover:shadow-xl transition-all duration-300`}
          >
            {isFrozen ? (
              <>
                <Sun className="w-4 h-4 mr-2" />
                Unfreeze Card
              </>
            ) : (
              <>
                <Snowflake className="w-4 h-4 mr-2" />
                Freeze Card
              </>
            )}
          </Button>
        )}

        {/* Block/Unblock */}
        <Button
          onClick={() => setCurrentAction(isBlocked ? "unblock" : "block")}
          className={`${
            isBlocked
              ? "bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              : "bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700"
          } text-white shadow-lg hover:shadow-xl transition-all duration-300`}
        >
          {isBlocked ? (
            <>
              <ShieldOff className="w-4 h-4 mr-2" />
              Unblock Card
            </>
          ) : (
            <>
              <Shield className="w-4 h-4 mr-2" />
              Block Card
            </>
          )}
        </Button>

        {/* Delete Card */}
        <Button
          onClick={() => setCurrentAction("delete")}
          className="col-span-2 bg-gradient-to-r from-gray-600 to-gray-800 hover:from-gray-700 hover:to-gray-900 text-white shadow-lg hover:shadow-xl transition-all duration-300"
        >
          <Trash2 className="w-4 h-4 mr-2" />
          Delete Card
        </Button>
      </div>
    )
  }

  const renderActionContent = () => {
    if (success) {
      return (
        <div className="text-center py-8">
          <CheckCircle className="h-16 w-16 text-green-500 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Success!</h3>
          <p className="text-gray-600">{success}</p>
        </div>
      )
    }

    switch (currentAction) {
      case "freeze":
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="p-4 bg-gradient-to-br from-blue-500 to-cyan-600 rounded-2xl text-white w-fit mx-auto mb-4">
                <Snowflake className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Freeze Card</h3>
              <p className="text-gray-600">
                Freezing will temporarily disable all transactions on this card. You can unfreeze it anytime.
              </p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => handleFreezeUnfreeze(true)}
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-blue-500 to-cyan-600 hover:from-blue-600 hover:to-cyan-700 text-white"
              >
                {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Snowflake className="w-4 h-4 mr-2" />}
                Confirm Freeze
              </Button>
              <Button onClick={() => setCurrentAction(null)} variant="outline" className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        )

      case "unfreeze":
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="p-4 bg-gradient-to-br from-orange-500 to-red-600 rounded-2xl text-white w-fit mx-auto mb-4">
                <Sun className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Unfreeze Card</h3>
              <p className="text-gray-600">Unfreezing will reactivate all transactions on this card.</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={() => handleFreezeUnfreeze(false)}
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-orange-500 to-red-600 hover:from-orange-600 hover:to-red-700 text-white"
              >
                {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Sun className="w-4 h-4 mr-2" />}
                Confirm Unfreeze
              </Button>
              <Button onClick={() => setCurrentAction(null)} variant="outline" className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        )

      case "block":
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="p-4 bg-gradient-to-br from-red-500 to-pink-600 rounded-2xl text-white w-fit mx-auto mb-4">
                <Shield className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Block Card</h3>
              <p className="text-gray-600">
                Blocking will permanently disable this card for security reasons. Please provide a reason.
              </p>
            </div>
            <div className="space-y-4">
              <div>
                <Label htmlFor="blockReason">Reason for blocking</Label>
                <Textarea
                  id="blockReason"
                  value={blockReason}
                  onChange={(e) => setBlockReason(e.target.value)}
                  placeholder="e.g., Lost card, Suspicious activity, etc."
                  className="mt-1"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={handleBlock}
                  disabled={isLoading || !blockReason.trim()}
                  className="flex-1 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Shield className="w-4 h-4 mr-2" />}
                  Confirm Block
                </Button>
                <Button onClick={() => setCurrentAction(null)} variant="outline" className="flex-1">
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )

      case "unblock":
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="p-4 bg-gradient-to-br from-green-500 to-emerald-600 rounded-2xl text-white w-fit mx-auto mb-4">
                <ShieldOff className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Unblock Card</h3>
              <p className="text-gray-600">Unblocking will reactivate this card and allow transactions again.</p>
            </div>
            <div className="flex gap-3">
              <Button
                onClick={handleUnblock}
                disabled={isLoading}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white"
              >
                {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <ShieldOff className="w-4 h-4 mr-2" />}
                Confirm Unblock
              </Button>
              <Button onClick={() => setCurrentAction(null)} variant="outline" className="flex-1">
                Cancel
              </Button>
            </div>
          </div>
        )

      case "delete":
        return (
          <div className="space-y-6">
            <div className="text-center">
              <div className="p-4 bg-gradient-to-br from-gray-600 to-gray-800 rounded-2xl text-white w-fit mx-auto mb-4">
                <Trash2 className="h-8 w-8" />
              </div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Delete Card</h3>
              <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-4">
                <div className="flex items-center gap-2 text-red-800 mb-2">
                  <AlertTriangle className="h-5 w-5" />
                  <span className="font-semibold">Warning: This action cannot be undone!</span>
                </div>
                <p className="text-red-700 text-sm">
                  Deleting this card will permanently remove it from your account and all associated data will be lost.
                </p>
              </div>
            </div>
            <div className="space-y-4">
              <div>
                <Label htmlFor="deleteConfirmation">Type the card name "{card.cardName}" to confirm deletion</Label>
                <Input
                  id="deleteConfirmation"
                  value={deleteConfirmation}
                  onChange={(e) => setDeleteConfirmation(e.target.value)}
                  placeholder={card.cardName}
                  className="mt-1"
                />
              </div>
              <div className="flex gap-3">
                <Button
                  onClick={handleDelete}
                  disabled={isLoading || deleteConfirmation !== card.cardName}
                  className="flex-1 bg-gradient-to-r from-red-600 to-red-800 hover:from-red-700 hover:to-red-900 text-white"
                >
                  {isLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Trash2 className="w-4 h-4 mr-2" />}
                  Confirm Delete
                </Button>
                <Button onClick={() => setCurrentAction(null)} variant="outline" className="flex-1">
                  Cancel
                </Button>
              </div>
            </div>
          </div>
        )

      default:
        return (
          <div className="space-y-6">
            <div className="text-center">
              <h3 className="text-xl font-semibold text-gray-900 mb-2">Card Actions</h3>
              <p className="text-gray-600">Choose an action to perform on this card</p>
              <div className="bg-gray-50 rounded-lg p-4 mt-4">
                <p className="text-sm text-gray-700">
                  <strong>Card:</strong> {card.cardName} (•••• {card.last4})
                </p>
                <p className="text-sm text-gray-700">
                  <strong>Status:</strong> {card.status}
                </p>
              </div>
            </div>
            {getActionButtons()}
          </div>
        )
    }
  }

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case "ACTIVE":
        return "bg-emerald-500/20 text-emerald-300 border-emerald-400/30 backdrop-blur-sm"
      case "INACTIVE":
      case "FROZEN":
        return "bg-blue-500/20 text-blue-300 border-blue-400/30 backdrop-blur-sm"
      case "BLOCKED":
        return "bg-red-500/20 text-red-300 border-red-400/30 backdrop-blur-sm"
      case "PENDING":
        return "bg-yellow-500/20 text-yellow-300 border-yellow-400/30 backdrop-blur-sm"
      case "SUSPENDED":
        return "bg-orange-500/20 text-orange-300 border-orange-400/30 backdrop-blur-sm"
      default:
        return "bg-gray-500/20 text-gray-300 border-gray-400/30 backdrop-blur-sm"
    }
  }

  return (
    <Dialog open={isOpen} onOpenChange={handleClose}>
      <DialogContent className="max-w-md bg-white/80 backdrop-blur-2xl border border-white/20 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-purple-50/30 to-pink-50/50 rounded-lg" />

        <DialogHeader className="relative z-10">
          <DialogTitle className="flex items-center justify-between">
            <span>Card Management</span>
            <Button onClick={handleClose} variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-gray-100/50">
              <X className="h-4 w-4" />
            </Button>
          </DialogTitle>
        </DialogHeader>

        <div className="relative z-10">
          {error && (
            <Alert variant="destructive" className="mb-4 bg-red-50/80 backdrop-blur-xl border-red-200/50">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {renderActionContent()}
        </div>
      </DialogContent>
    </Dialog>
  )
}
