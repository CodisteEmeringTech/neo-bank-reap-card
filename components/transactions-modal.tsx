"use client"

import { useState, useEffect } from "react"
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Separator } from "@/components/ui/separator"
import {
  Receipt,
  Calendar,
  MapPin,
  TrendingDown,
  TrendingUp,
  Clock,
  CheckCircle,
  XCircle,
  AlertCircle,
  Loader2,
  RefreshCw,
  X,
  Store,
  Globe,
  DollarSign,
} from "lucide-react"

interface MerchantData {
  merchant_id: string
  merchant_name: string
  merchant_city: string
  merchant_post_code: string
  merchant_state: string
  merchant_country: string
  mcc_category: string
  mcc_code: string
}

interface Fees {
  atm_fees: string
  fx_fees: string
}

interface LifecycleEvent {
  lifecycle_event_id: string
  bill_amount: string
  transaction_amount: string
  bill_currency: string
  transaction_currency: string
  created_at: string
  type: string
  affect_balance: boolean
  mcc_padding_amount: string
}

interface Transaction {
  id: string
  card_id: string
  created_at: string
  cleared_at: string | null
  merchant_data: MerchantData
  category: string
  fees: Fees
  is_credit: boolean
  bill_amount: string
  bill_currency: string
  transaction_amount: string
  transaction_currency: string
  conversion_rate: string
  status: string
  decline_reason: any
  wallet: any
  mcc_padding_amount: string
  channel: string
  lifecycle_events: LifecycleEvent[]
}

interface TransactionsResponse {
  success: boolean
  data: {
    items: Transaction[]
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

interface CardData {
  id: string
  cardName: string
  last4: string
}

interface TransactionsModalProps {
  card: CardData | null
  isOpen: boolean
  onClose: () => void
}

export function TransactionsModal({ card, isOpen, onClose }: TransactionsModalProps) {
  const [transactions, setTransactions] = useState<Transaction[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [page, setPage] = useState(1)
  const [pagination, setPagination] = useState<any>(null)

  const fetchTransactions = async (pageNum = 1) => {
    if (!card) return

    setIsLoading(true)
    setError(null)

    try {
      console.log(`Fetching transactions for card ${card.id}, page ${pageNum}`)

      const response = await fetch(`/api/cards/${card.id}/transactions?page=${pageNum}&limit=10`)
      const data: TransactionsResponse = await response.json()

      console.log("Transactions response:", data)

      if (!response.ok) {
        throw new Error(data.error || "Failed to fetch transactions")
      }

      if (data.success && data.data) {
        setTransactions(data.data.items || [])
        setPagination(data.data.meta)
        setPage(pageNum)
      } else {
        setTransactions([])
        setPagination(null)
      }
    } catch (err) {
      console.error("Error fetching transactions:", err)
      setError(err instanceof Error ? err.message : "Failed to fetch transactions")
      setTransactions([])
      setPagination(null)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    if (isOpen && card) {
      fetchTransactions(1)
    }
  }, [isOpen, card])

  const formatCurrency = (amount: string, currencyCode = "344") => {
    const numAmount = Number.parseFloat(amount)
    if (isNaN(numAmount)) return "$0.00"

    // Currency code 344 is HKD, but we'll display as USD for simplicity
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
    }).format(numAmount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    })
  }

  const getStatusColor = (status: string) => {
    switch (status?.toUpperCase()) {
      case "COMPLETED":
      case "CLEARED":
        return "bg-green-500 text-white"
      case "PENDING":
        return "bg-yellow-500 text-white"
      case "DECLINED":
      case "FAILED":
        return "bg-red-500 text-white"
      case "PROCESSING":
        return "bg-blue-500 text-white"
      default:
        return "bg-gray-500 text-white"
    }
  }

  const getStatusIcon = (status: string) => {
    switch (status?.toUpperCase()) {
      case "COMPLETED":
      case "CLEARED":
        return <CheckCircle className="w-4 h-4" />
      case "PENDING":
      case "PROCESSING":
        return <Clock className="w-4 h-4" />
      case "DECLINED":
      case "FAILED":
        return <XCircle className="w-4 h-4" />
      default:
        return <AlertCircle className="w-4 h-4" />
    }
  }

  const getCategoryIcon = (category: string) => {
    switch (category?.toLowerCase()) {
      case "food":
      case "restaurant":
        return "🍽️"
      case "shopping":
      case "retail":
        return "🛍️"
      case "transport":
      case "transportation":
        return "🚗"
      case "entertainment":
        return "🎬"
      case "gas":
      case "fuel":
        return "⛽"
      case "grocery":
        return "🛒"
      case "health":
      case "medical":
        return "🏥"
      default:
        return "💳"
    }
  }

  if (!card) return null

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto bg-white/80 backdrop-blur-2xl border border-white/20 shadow-2xl">
        <div className="absolute inset-0 bg-gradient-to-br from-blue-50/50 via-purple-50/30 to-pink-50/50 rounded-lg" />

        <DialogHeader className="relative z-10">
          <DialogTitle className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl text-white shadow-lg">
                <Receipt className="h-5 w-5" />
              </div>
              <div>
                <span className="text-xl">Transaction History</span>
                <p className="text-sm text-gray-600 font-normal">
                  {card.cardName} (•••• {card.last4})
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2">
              <Button
                onClick={() => fetchTransactions(page)}
                disabled={isLoading}
                variant="ghost"
                size="sm"
                className="hover:bg-gray-100/50"
              >
                <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              </Button>
              <Button onClick={onClose} variant="ghost" size="sm" className="h-8 w-8 p-0 hover:bg-gray-100/50">
                <X className="h-4 w-4" />
              </Button>
            </div>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-6 relative z-10">
          {/* Error Message */}
          {error && (
            <Alert variant="destructive" className="bg-red-50/80 backdrop-blur-xl border-red-200/50">
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}

          {/* Loading State */}
          {isLoading && transactions.length === 0 ? (
            <div className="flex items-center justify-center py-12">
              <div className="text-center">
                <Loader2 className="h-8 w-8 animate-spin text-blue-500 mx-auto mb-3" />
                <p className="text-gray-600">Loading transactions...</p>
              </div>
            </div>
          ) : transactions.length === 0 ? (
            <div className="text-center py-12">
              <div className="p-4 bg-gradient-to-br from-gray-100 to-gray-200 rounded-2xl w-fit mx-auto mb-4">
                <Receipt className="h-12 w-12 text-gray-400" />
              </div>
              <h3 className="text-xl font-semibold text-gray-800 mb-2">No Transactions Found</h3>
              <p className="text-gray-600">This card hasn't been used for any transactions yet.</p>
            </div>
          ) : (
            <>
              {/* Transactions List */}
              <div className="space-y-4">
                {transactions.map((transaction) => (
                  <div
                    key={transaction.id}
                    className="bg-white/60 backdrop-blur-xl rounded-2xl p-6 border border-white/30 shadow-lg hover:shadow-xl transition-all duration-300"
                  >
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-center gap-4">
                        <div className="text-3xl">{getCategoryIcon(transaction.category)}</div>
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <h4 className="font-semibold text-gray-800 text-lg">
                              {transaction.merchant_data.merchant_name}
                            </h4>
                            <Badge className={`${getStatusColor(transaction.status)} text-xs px-2 py-1`}>
                              {getStatusIcon(transaction.status)}
                              <span className="ml-1">{transaction.status}</span>
                            </Badge>
                          </div>
                          <div className="flex items-center gap-4 text-sm text-gray-600">
                            <div className="flex items-center gap-1">
                              <Store className="w-4 h-4" />
                              <span>{transaction.merchant_data.mcc_category}</span>
                            </div>
                            <div className="flex items-center gap-1">
                              <MapPin className="w-4 h-4" />
                              <span>
                                {transaction.merchant_data.merchant_city}, {transaction.merchant_data.merchant_country}
                              </span>
                            </div>
                            <div className="flex items-center gap-1">
                              <Globe className="w-4 h-4" />
                              <span className="uppercase">{transaction.channel}</span>
                            </div>
                          </div>
                        </div>
                      </div>

                      <div className="text-right">
                        <div
                          className={`text-2xl font-bold ${
                            transaction.is_credit ? "text-green-600" : "text-red-600"
                          } flex items-center gap-1`}
                        >
                          {transaction.is_credit ? (
                            <TrendingUp className="w-5 h-5" />
                          ) : (
                            <TrendingDown className="w-5 h-5" />
                          )}
                          {transaction.is_credit ? "+" : "-"}
                          {formatCurrency(transaction.bill_amount, transaction.bill_currency)}
                        </div>
                        <div className="text-sm text-gray-600">
                          <div className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            <span>{formatDate(transaction.created_at)}</span>
                          </div>
                        </div>
                      </div>
                    </div>

                    <Separator className="my-4" />

                    {/* Transaction Details */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div className="bg-gray-50/80 p-3 rounded-lg">
                        <div className="text-gray-600 font-medium mb-1">Transaction ID</div>
                        <div className="font-mono text-xs text-gray-800 break-all">{transaction.id}</div>
                      </div>

                      <div className="bg-gray-50/80 p-3 rounded-lg">
                        <div className="text-gray-600 font-medium mb-1">Amount</div>
                        <div className="font-semibold text-gray-800">
                          {formatCurrency(transaction.transaction_amount, transaction.transaction_currency)}
                        </div>
                      </div>

                      <div className="bg-gray-50/80 p-3 rounded-lg">
                        <div className="text-gray-600 font-medium mb-1">Conversion Rate</div>
                        <div className="font-semibold text-gray-800">
                          {Number.parseFloat(transaction.conversion_rate).toFixed(4)}
                        </div>
                      </div>

                      <div className="bg-gray-50/80 p-3 rounded-lg">
                        <div className="text-gray-600 font-medium mb-1">Category</div>
                        <div className="font-semibold text-gray-800 capitalize">{transaction.category}</div>
                      </div>
                    </div>

                    {/* Fees */}
                    {(Number.parseFloat(transaction.fees.atm_fees) > 0 ||
                      Number.parseFloat(transaction.fees.fx_fees) > 0) && (
                      <div className="mt-4 p-3 bg-yellow-50/80 rounded-lg border border-yellow-200/50">
                        <div className="flex items-center gap-2 mb-2">
                          <DollarSign className="w-4 h-4 text-yellow-600" />
                          <span className="font-medium text-yellow-800">Fees Applied</span>
                        </div>
                        <div className="grid grid-cols-2 gap-4 text-sm">
                          {Number.parseFloat(transaction.fees.atm_fees) > 0 && (
                            <div>
                              <span className="text-yellow-700">ATM Fee: </span>
                              <span className="font-semibold">{formatCurrency(transaction.fees.atm_fees)}</span>
                            </div>
                          )}
                          {Number.parseFloat(transaction.fees.fx_fees) > 0 && (
                            <div>
                              <span className="text-yellow-700">FX Fee: </span>
                              <span className="font-semibold">{formatCurrency(transaction.fees.fx_fees)}</span>
                            </div>
                          )}
                        </div>
                      </div>
                    )}

                    {/* Lifecycle Events */}
                    {transaction.lifecycle_events && transaction.lifecycle_events.length > 0 && (
                      <div className="mt-4">
                        <h5 className="font-medium text-gray-700 mb-2 flex items-center gap-2">
                          <Clock className="w-4 h-4" />
                          Transaction Timeline
                        </h5>
                        <div className="space-y-2">
                          {transaction.lifecycle_events.map((event, index) => (
                            <div key={event.lifecycle_event_id} className="flex items-center gap-3 text-sm">
                              <div className="w-2 h-2 bg-blue-500 rounded-full" />
                              <div className="flex-1">
                                <span className="font-medium capitalize">{event.type}</span>
                                <span className="text-gray-600 ml-2">
                                  {formatCurrency(event.bill_amount, event.bill_currency)}
                                </span>
                                <span className="text-gray-500 ml-2">{formatDate(event.created_at)}</span>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              {/* Pagination */}
              {pagination && pagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-3 pt-6">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => fetchTransactions(page - 1)}
                    disabled={page <= 1 || isLoading}
                    className="bg-white/60 backdrop-blur-xl border-white/30 hover:bg-white/80"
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
                          onClick={() => fetchTransactions(pageNum)}
                          disabled={isLoading}
                          className={
                            page === pageNum
                              ? "bg-gradient-to-r from-green-500 to-emerald-600 text-white shadow-lg"
                              : "bg-white/60 backdrop-blur-xl border-white/30 hover:bg-white/80"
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
                    onClick={() => fetchTransactions(page + 1)}
                    disabled={page >= pagination.totalPages || isLoading}
                    className="bg-white/60 backdrop-blur-xl border-white/30 hover:bg-white/80"
                  >
                    Next
                  </Button>
                </div>
              )}

              {pagination && (
                <div className="text-center text-gray-600 text-sm">
                  Showing {transactions.length} of {pagination.totalItems} transactions
                </div>
              )}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  )
}
