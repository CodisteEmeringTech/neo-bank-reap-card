"use client"

import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Eye, Settings, Wifi } from "lucide-react"

interface CardData {
  id: string
  cardName: string
  secondaryCardName: string
  last4: string
  cardType: string
  availableCredit: string
  status: string
  physicalCardStatus: string
  meta: {
    id: string
    email: string
    otpPhoneNumber: {
      dialCode: number
      phoneNumber: string
    }
  }
}

interface CardDisplayProps {
  card: CardData
  onViewDetails: (card: CardData) => void
  onManageCard: (card: CardData) => void
}

const cardGradients = [
  {
    gradient: "bg-gradient-to-br from-purple-600 via-purple-700 to-indigo-800",
    accent: "from-purple-500/30 to-indigo-700/30",
    glow: "shadow-purple-500/25",
    textColor: "text-white",
  },
  {
    gradient: "bg-gradient-to-br from-pink-600 via-red-600 to-orange-700",
    accent: "from-pink-500/30 to-orange-700/30",
    glow: "shadow-pink-500/25",
    textColor: "text-white",
  },
  {
    gradient: "bg-gradient-to-br from-blue-600 via-blue-700 to-cyan-800",
    accent: "from-blue-500/30 to-cyan-700/30",
    glow: "shadow-blue-500/25",
    textColor: "text-white",
  },
  {
    gradient: "bg-gradient-to-br from-emerald-600 via-teal-700 to-cyan-800",
    accent: "from-emerald-500/30 to-cyan-700/30",
    glow: "shadow-emerald-500/25",
    textColor: "text-white",
  },
  {
    gradient: "bg-gradient-to-br from-violet-600 via-purple-700 to-fuchsia-800",
    accent: "from-violet-500/30 to-fuchsia-700/30",
    glow: "shadow-violet-500/25",
    textColor: "text-white",
  },
  {
    gradient: "bg-gradient-to-br from-rose-600 via-pink-700 to-purple-800",
    accent: "from-rose-500/30 to-purple-700/30",
    glow: "shadow-rose-500/25",
    textColor: "text-white",
  },
  {
    gradient: "bg-gradient-to-br from-amber-600 via-orange-700 to-red-800",
    accent: "from-amber-500/30 to-red-700/30",
    glow: "shadow-amber-500/25",
    textColor: "text-white",
  },
  {
    gradient: "bg-gradient-to-br from-teal-600 via-green-700 to-emerald-800",
    accent: "from-teal-500/30 to-emerald-700/30",
    glow: "shadow-teal-500/25",
    textColor: "text-white",
  },
]

const getCardTheme = (cardId: string) => {
  const index = cardId.split("").reduce((acc, char) => acc + char.charCodeAt(0), 0) % cardGradients.length
  return cardGradients[index]
}

const formatCurrency = (amount: string | number) => {
  const numAmount = typeof amount === "string" ? Number.parseFloat(amount) : amount
  if (isNaN(numAmount)) return "$0.00"
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    minimumFractionDigits: 2,
  }).format(numAmount)
}

const getStatusColor = (status: string) => {
  switch (status?.toUpperCase()) {
    case "ACTIVE":
      return "bg-green-500 text-white"
    case "INACTIVE":
    case "FROZEN":
      return "bg-blue-500 text-white"
    case "BLOCKED":
      return "bg-red-500 text-white"
    case "PENDING":
      return "bg-yellow-500 text-white"
    case "SUSPENDED":
      return "bg-orange-500 text-white"
    default:
      return "bg-gray-500 text-white"
  }
}

export function CardDisplay({ card, onViewDetails, onManageCard }: CardDisplayProps) {
  const cardTheme = getCardTheme(card.id)

  return (
    <div className="group relative w-full max-w-[340px] mx-auto">
      {/* Main Card */}
      <div
        className={`
          relative w-full aspect-[1.586/1] rounded-2xl p-6 ${cardTheme.textColor}
          ${cardTheme.gradient}
          shadow-2xl ${cardTheme.glow}
          transform transition-all duration-500 hover:scale-105 hover:shadow-3xl
          overflow-hidden cursor-pointer
        `}
        onClick={() => onViewDetails(card)}
      >
        {/* Glass Morphism Overlay */}
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 via-white/5 to-transparent rounded-2xl backdrop-blur-sm" />

        {/* Decorative Elements */}
        <div className="absolute top-4 right-4 w-12 h-12 rounded-full bg-white/10 blur-xl" />
        <div className="absolute bottom-4 left-4 w-8 h-8 rounded-full bg-white/15 blur-lg" />

        {/* Content Layer */}
        <div className="relative z-10 h-full flex flex-col">
          {/* Top Section - Badges */}
          <div className="flex justify-between items-start mb-6">
            <div className="flex items-center gap-2">
              {/* Contactless Icon */}
              <div className="text-white/90">
                <Wifi className="w-5 h-5 rotate-90" />
              </div>

              {/* Card Type Badge */}
              <Badge className="bg-white/20 text-white text-xs px-3 py-1 font-medium backdrop-blur-sm border border-white/30">
                {card.cardType.toUpperCase()}
              </Badge>
            </div>

            {/* Status Badge */}
            <Badge className={`${getStatusColor(card.status)} text-xs px-3 py-1 font-medium shadow-lg`}>
              {card.status.toUpperCase()}
            </Badge>
          </div>

          {/* Middle Section - Card Number */}
          <div className="flex-1 flex items-center justify-center">
            <div className="text-center">
              {/* Card Number Dots */}
              <div className="flex items-center justify-center gap-2 mb-2">
                <div className="flex gap-1">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="w-2 h-2 bg-white/60 rounded-full" />
                  ))}
                </div>
                <div className="flex gap-1">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="w-2 h-2 bg-white/60 rounded-full" />
                  ))}
                </div>
                <div className="flex gap-1">
                  {[...Array(4)].map((_, i) => (
                    <div key={i} className="w-2 h-2 bg-white/60 rounded-full" />
                  ))}
                </div>
                <div className="text-2xl font-bold tracking-wider text-white drop-shadow-lg">{card.last4}</div>
              </div>
            </div>
          </div>

          {/* Bottom Section - Labels and Info */}
          <div className="flex justify-between items-end">
            <div className="text-left">
              <div className="text-xs text-white/70 font-medium tracking-wide uppercase mb-1">CARDHOLDER</div>
              <div className="text-sm font-bold text-white drop-shadow-md truncate max-w-[120px]">
                {card.cardName.toUpperCase()}
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-white/70 font-medium tracking-wide uppercase mb-1">BALANCE</div>
              <div className="text-lg font-bold text-white drop-shadow-md">{formatCurrency(card.availableCredit)}</div>
            </div>
          </div>
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/40 backdrop-blur-sm rounded-2xl opacity-0 group-hover:opacity-100 transition-all duration-300 flex items-center justify-center space-x-3 z-30">
          <Button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              console.log("Details button clicked for card:", card.id)
              onViewDetails(card)
            }}
            className="bg-white/20 hover:bg-white/30 text-white border-white/30 backdrop-blur-md shadow-lg hover:shadow-xl transition-all duration-300 font-semibold relative z-40"
            size="sm"
          >
            <Eye className="w-4 h-4 mr-2" />
            Details
          </Button>
          <Button
            onClick={(e) => {
              e.preventDefault()
              e.stopPropagation()
              console.log("Manage button clicked for card:", card.id)
              onManageCard(card)
            }}
            className="bg-white/20 hover:bg-white/30 text-white border-white/30 backdrop-blur-md shadow-lg hover:shadow-xl transition-all duration-300 font-semibold relative z-40"
            size="sm"
            variant="outline"
          >
            <Settings className="w-4 h-4 mr-2" />
            Manage
          </Button>
        </div>
      </div>

      {/* Card Info Below */}
      <div className="mt-4 text-center">
        <div className="bg-black/20 backdrop-blur-xl rounded-xl px-4 py-2 border border-white/10 shadow-lg">
          <span className="text-sm font-medium text-white/90 capitalize">{card.cardType} Card</span>
          {card.physicalCardStatus !== "NOT_PHYSICAL_CARD" && (
            <span className="ml-2 text-xs text-white/70">
              • {card.physicalCardStatus.replace(/_/g, " ").toLowerCase()}
            </span>
          )}
        </div>
      </div>
    </div>
  )
}
