"use client"

import { useState } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  CreditCard,
  User,
  Mail,
  Phone,
  DollarSign,
  Shield,
  Activity,
  Copy,
  Eye,
  EyeOff,
  Sparkles,
  Receipt,
} from "lucide-react"
import { TransactionsModal } from "./transactions-modal"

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

interface CardDetailsModalProps {
  card: CardData | null
  isOpen: boolean
  onClose: () => void
}

export function CardDetailsModal({ card, isOpen, onClose }: CardDetailsModalProps) {
  const [showFullCardId, setShowFullCardId] = useState(false)
  const [isTransactionsModalOpen, setIsTransactionsModalOpen] = useState(false)

  if (!card) return null

  const formatCurrency = (amount: string | number) => {
    const numAmount = typeof amount === "string" ? Number.parseFloat(amount) : amount
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(numAmount)
  }

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case "ACTIVE":
        return "bg-emerald-500/20 text-emerald-700 border-emerald-300/50 backdrop-blur-sm"
      case "INACTIVE":
        return "bg-gray-500/20 text-gray-700 border-gray-300/50 backdrop-blur-sm"
      case "BLOCKED":
        return "bg-red-500/20 text-red-700 border-red-300/50 backdrop-blur-sm"
      case "PENDING":
        return "bg-amber-500/20 text-amber-700 border-amber-300/50 backdrop-blur-sm"
      case "SUSPENDED":
        return "bg-orange-500/20 text-orange-700 border-orange-300/50 backdrop-blur-sm"
      default:
        return "bg-blue-500/20 text-blue-700 border-blue-300/50 backdrop-blur-sm"
    }
  }

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text)
  }

  const handleViewTransactions = () => {
    setIsTransactionsModalOpen(true)
  }

  return (
    <>
      <Dialog open={isOpen} onOpenChange={onClose}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto bg-white/80 backdrop-blur-2xl border border-white/20 shadow-2xl">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-purple-50/30 to-pink-50/50 rounded-lg" />

          <DialogHeader className="relative z-10">
            <DialogTitle className="flex items-center gap-3 text-xl">
              <div className="p-2 bg-gradient-to-br from-blue-500 to-purple-600 rounded-xl text-white shadow-lg">
                <CreditCard className="h-5 w-5" />
              </div>
              Card Details
              <Sparkles className="h-5 w-5 text-purple-500" />
            </DialogTitle>
          </DialogHeader>

          <div className="space-y-6 relative z-10">
            {/* Card Overview */}
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-white/30 shadow-lg">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-xl font-bold text-gray-800">{card.cardName}</h3>
                  <p className="text-gray-600 font-mono text-lg">•••• •••• •••• {card.last4}</p>
                </div>
                <Badge className={`${getStatusColor(card.status)} px-4 py-2 text-sm font-medium`}>{card.status}</Badge>
              </div>

              <div className="grid grid-cols-2 gap-6 text-sm">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-white/50 rounded-xl backdrop-blur-sm">
                    <span className="text-gray-600 font-medium">Card Type:</span>
                    <span className="font-bold text-gray-800 capitalize">{card.cardType}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white/50 rounded-xl backdrop-blur-sm">
                    <span className="text-gray-600 font-medium">Physical Status:</span>
                    <span className="font-bold text-gray-800">{card.physicalCardStatus.replace(/_/g, " ")}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gradient-to-r from-emerald-50 to-green-50 rounded-xl backdrop-blur-sm border border-emerald-200/50">
                    <span className="text-gray-600 font-medium">Available Credit:</span>
                    <span className="font-bold text-emerald-700 text-lg">{formatCurrency(card.availableCredit)}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white/50 rounded-xl backdrop-blur-sm">
                    <span className="text-gray-600 font-medium">3DS Forwarding:</span>
                    <span className="font-bold text-gray-800">{card.threeDSForwarding ? "Enabled" : "Disabled"}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Contact Information */}
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-white/30 shadow-lg">
              <h4 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800">
                <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg text-white">
                  <User className="h-4 w-4" />
                </div>
                Contact Information
              </h4>
              <div className="space-y-4">
                <div className="flex items-center gap-4 p-4 bg-white/50 rounded-xl backdrop-blur-sm">
                  <Mail className="h-5 w-5 text-blue-500" />
                  <span className="text-gray-700 flex-1">{card.meta.email}</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => copyToClipboard(card.meta.email)}
                    className="h-8 w-8 p-0 hover:bg-blue-100/50"
                  >
                    <Copy className="h-4 w-4 text-blue-500" />
                  </Button>
                </div>
                <div className="flex items-center gap-4 p-4 bg-white/50 rounded-xl backdrop-blur-sm">
                  <Phone className="h-5 w-5 text-green-500" />
                  <span className="text-gray-700 flex-1">
                    +{card.meta.otpPhoneNumber.dialCode} {card.meta.otpPhoneNumber.phoneNumber}
                  </span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      copyToClipboard(`+${card.meta.otpPhoneNumber.dialCode}${card.meta.otpPhoneNumber.phoneNumber}`)
                    }
                    className="h-8 w-8 p-0 hover:bg-green-100/50"
                  >
                    <Copy className="h-4 w-4 text-green-500" />
                  </Button>
                </div>
              </div>
            </div>

            {/* Spend Control */}
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-white/30 shadow-lg">
              <h4 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800">
                <div className="p-2 bg-gradient-to-br from-orange-500 to-red-600 rounded-lg text-white">
                  <Activity className="h-4 w-4" />
                </div>
                Spending Activity
              </h4>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <h5 className="text-sm font-bold text-gray-700 mb-3">Spent Amounts</h5>
                  {[
                    { label: "Daily", value: card.spendControl.spendControlAmount.dailySpent },
                    { label: "Weekly", value: card.spendControl.spendControlAmount.weeklySpent },
                    { label: "Monthly", value: card.spendControl.spendControlAmount.monthlySpent },
                    { label: "Yearly", value: card.spendControl.spendControlAmount.yearlySpent },
                    { label: "All Time", value: card.spendControl.spendControlAmount.allTimeSpent },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-3 bg-white/50 rounded-xl backdrop-blur-sm"
                    >
                      <span className="text-gray-600 font-medium">{item.label}:</span>
                      <span className="font-bold text-gray-800">{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>

                <div className="space-y-3">
                  <h5 className="text-sm font-bold text-gray-700 mb-3">Spend Limits</h5>
                  {[
                    { label: "Transaction", value: card.spendControl.spendControlCap.transactionLimit },
                    { label: "Daily", value: card.spendControl.spendControlCap.dailyLimit },
                    { label: "Weekly", value: card.spendControl.spendControlCap.weeklyLimit },
                    { label: "Monthly", value: card.spendControl.spendControlCap.monthlyLimit },
                    { label: "Yearly", value: card.spendControl.spendControlCap.yearlyLimit },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="flex justify-between items-center p-3 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl backdrop-blur-sm border border-blue-200/50"
                    >
                      <span className="text-gray-600 font-medium">{item.label}:</span>
                      <span className="font-bold text-blue-700">{formatCurrency(item.value)}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* ATM Control */}
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-white/30 shadow-lg">
              <h4 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800">
                <div className="p-2 bg-gradient-to-br from-green-500 to-teal-600 rounded-lg text-white">
                  <DollarSign className="h-4 w-4" />
                </div>
                ATM Controls
              </h4>
              <div className="grid grid-cols-2 gap-6">
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-white/50 rounded-xl backdrop-blur-sm">
                    <span className="text-gray-600 font-medium">Daily Frequency:</span>
                    <span className="font-bold text-gray-800">{card.spendControl.atmControl.dailyFrequency}</span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-white/50 rounded-xl backdrop-blur-sm">
                    <span className="text-gray-600 font-medium">Monthly Frequency:</span>
                    <span className="font-bold text-gray-800">{card.spendControl.atmControl.monthlyFrequency}</span>
                  </div>
                </div>
                <div className="space-y-3">
                  <div className="flex justify-between items-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl backdrop-blur-sm border border-green-200/50">
                    <span className="text-gray-600 font-medium">Daily Withdrawal:</span>
                    <span className="font-bold text-green-700">
                      {formatCurrency(card.spendControl.atmControl.dailyWithdrawal)}
                    </span>
                  </div>
                  <div className="flex justify-between items-center p-3 bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl backdrop-blur-sm border border-green-200/50">
                    <span className="text-gray-600 font-medium">Monthly Withdrawal:</span>
                    <span className="font-bold text-green-700">
                      {formatCurrency(card.spendControl.atmControl.monthlyWithdrawal)}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Technical Details */}
            <div className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-white/30 shadow-lg">
              <h4 className="text-lg font-bold mb-4 flex items-center gap-2 text-gray-800">
                <div className="p-2 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg text-white">
                  <Shield className="h-4 w-4" />
                </div>
                Technical Details
              </h4>
              <div className="space-y-4">
                <div className="flex items-center justify-between p-4 bg-white/50 rounded-xl backdrop-blur-sm">
                  <span className="text-gray-600 font-medium">Card ID:</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-gray-800">
                      {showFullCardId ? card.id : `${card.id.slice(0, 8)}...${card.id.slice(-8)}`}
                    </span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => setShowFullCardId(!showFullCardId)}
                      className="h-8 w-8 p-0 hover:bg-indigo-100/50"
                    >
                      {showFullCardId ? (
                        <EyeOff className="h-4 w-4 text-indigo-500" />
                      ) : (
                        <Eye className="h-4 w-4 text-indigo-500" />
                      )}
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(card.id)}
                      className="h-8 w-8 p-0 hover:bg-indigo-100/50"
                    >
                      <Copy className="h-4 w-4 text-indigo-500" />
                    </Button>
                  </div>
                </div>
                <div className="flex justify-between items-center p-4 bg-white/50 rounded-xl backdrop-blur-sm">
                  <span className="text-gray-600 font-medium">Meta ID:</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-sm text-gray-800">{card.meta.id}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(card.meta.id)}
                      className="h-8 w-8 p-0 hover:bg-indigo-100/50"
                    >
                      <Copy className="h-4 w-4 text-indigo-500" />
                    </Button>
                  </div>
                </div>
                <div className="flex justify-between items-center p-4 bg-white/50 rounded-xl backdrop-blur-sm">
                  <span className="text-gray-600 font-medium">Card Design ID:</span>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-xs text-gray-800">{card.cardDesign}</span>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={() => copyToClipboard(card.cardDesign)}
                      className="h-8 w-8 p-0 hover:bg-indigo-100/50"
                    >
                      <Copy className="h-4 w-4 text-indigo-500" />
                    </Button>
                  </div>
                </div>
              </div>
            </div>

            {/* Action Buttons */}
            <div className="flex gap-3 pt-4">
              <Button className="flex-1 bg-gradient-to-r from-red-500 to-pink-600 hover:from-red-600 hover:to-pink-700 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                Freeze Card
              </Button>
              <Button className="flex-1 bg-gradient-to-r from-blue-500 to-indigo-600 hover:from-blue-600 hover:to-indigo-700 text-white shadow-lg hover:shadow-xl transition-all duration-300">
                Update Limits
              </Button>
              <Button
                onClick={handleViewTransactions}
                className="flex-1 bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700 text-white shadow-lg hover:shadow-xl transition-all duration-300"
              >
                <Receipt className="w-4 h-4 mr-2" />
                View Transactions
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Transactions Modal */}
      <TransactionsModal
        card={card}
        isOpen={isTransactionsModalOpen}
        onClose={() => setIsTransactionsModalOpen(false)}
      />
    </>
  )
}
