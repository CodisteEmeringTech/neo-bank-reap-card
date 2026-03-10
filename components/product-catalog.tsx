"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Alert, AlertDescription } from "@/components/ui/alert"
import {
  ShoppingBag,
  Star,
  Truck,
  Shield,
  CreditCard,
  Loader2,
  CheckCircle,
  XCircle,
  Smartphone,
  Headphones,
  Watch,
  Laptop,
  Camera,
  Gamepad2,
} from "lucide-react"
import { TransactionModal } from "./transaction-modal"

interface Product {
  id: string
  name: string
  description: string
  price: number
  originalPrice?: number
  image: string
  category: string
  rating: number
  reviews: number
  inStock: boolean
  features: string[]
  icon: any
}

const products: Product[] = [
  {
    id: "iphone-15-pro",
    name: "iPhone 15 Pro",
    description: "The most advanced iPhone with titanium design and A17 Pro chip",
    price: 999.0,
    originalPrice: 1099.0,
    image: "/placeholder.svg?height=300&width=300",
    category: "Smartphones",
    rating: 4.8,
    reviews: 2847,
    inStock: true,
    features: ["A17 Pro Chip", "Titanium Design", "48MP Camera", "USB-C"],
    icon: Smartphone,
  },
  {
    id: "macbook-pro-m3",
    name: "MacBook Pro M3",
    description: "Supercharged for pros with M3 chip and stunning Liquid Retina XDR display",
    price: 1599.0,
    originalPrice: 1799.0,
    image: "/placeholder.svg?height=300&width=300",
    category: "Laptops",
    rating: 4.9,
    reviews: 1523,
    inStock: true,
    features: ["M3 Chip", "14-inch Display", "18-hour Battery", "16GB RAM"],
    icon: Laptop,
  },
  {
    id: "airpods-pro-2",
    name: "AirPods Pro (2nd Gen)",
    description: "Active Noise Cancellation with Adaptive Transparency",
    price: 249.0,
    image: "/placeholder.svg?height=300&width=300",
    category: "Audio",
    rating: 4.7,
    reviews: 5632,
    inStock: true,
    features: ["Active Noise Cancellation", "Spatial Audio", "6-hour Battery", "MagSafe Case"],
    icon: Headphones,
  },
  {
    id: "apple-watch-ultra-2",
    name: "Apple Watch Ultra 2",
    description: "The most rugged and capable Apple Watch for extreme adventures",
    price: 799.0,
    image: "/placeholder.svg?height=300&width=300",
    category: "Wearables",
    rating: 4.6,
    reviews: 892,
    inStock: true,
    features: ["49mm Titanium Case", "GPS + Cellular", "36-hour Battery", "Water Resistant"],
    icon: Watch,
  },
  {
    id: "sony-a7r-v",
    name: "Sony α7R V Camera",
    description: "61MP full-frame mirrorless camera with advanced AI processing",
    price: 3899.0,
    image: "/placeholder.svg?height=300&width=300",
    category: "Cameras",
    rating: 4.8,
    reviews: 234,
    inStock: true,
    features: ["61MP Sensor", "8K Video", "AI Processing", "5-axis Stabilization"],
    icon: Camera,
  },
  {
    id: "ps5-console",
    name: "PlayStation 5",
    description: "Experience lightning-fast loading with an ultra-high speed SSD",
    price: 499.0,
    originalPrice: 599.0,
    image: "/placeholder.svg?height=300&width=300",
    category: "Gaming",
    rating: 4.5,
    reviews: 8934,
    inStock: false,
    features: ["Ultra-high Speed SSD", "Ray Tracing", "3D Audio", "DualSense Controller"],
    icon: Gamepad2,
  },
]

interface CardData {
  id: string
  cardName: string
  last4: string
  availableCredit: string
  status: string
}

export function ProductCatalog() {
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null)
  const [isTransactionModalOpen, setIsTransactionModalOpen] = useState(false)
  const [cards, setCards] = useState<CardData[]>([])
  const [isLoadingCards, setIsLoadingCards] = useState(false)

  // Fetch user's cards for transaction
  const fetchCards = async () => {
    setIsLoadingCards(true)
    try {
      const response = await fetch("/api/cards/list?page=1&limit=50")
      const data = await response.json()

      if (data.success && data.data) {
        const cardsData = Array.isArray(data.data) ? data.data : data.data.items || []
        // Filter only active cards for transactions
        const activeCards = cardsData.filter((card: CardData) => card.status.toUpperCase() === "ACTIVE")
        setCards(activeCards)
      }
    } catch (error) {
      console.error("Error fetching cards:", error)
    } finally {
      setIsLoadingCards(false)
    }
  }

  useEffect(() => {
    fetchCards()
  }, [])

  const handleBuyNow = (product: Product) => {
    if (!product.inStock) return
    setSelectedProduct(product)
    setIsTransactionModalOpen(true)
  }

  const handleTransactionComplete = () => {
    setIsTransactionModalOpen(false)
    setSelectedProduct(null)
    // Refresh cards to update balances
    fetchCards()
  }

  const formatPrice = (price: number) => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
    }).format(price)
  }

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < Math.floor(rating)
            ? "text-yellow-400 fill-current"
            : i < rating
              ? "text-yellow-400 fill-current opacity-50"
              : "text-gray-300"
        }`}
      />
    ))
  }

  return (
    <div className="space-y-8">
      <div className="text-center">
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="p-3 bg-gradient-to-br from-purple-500 to-pink-600 rounded-2xl text-white shadow-lg">
            <ShoppingBag className="h-8 w-8" />
          </div>
          <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-600 via-pink-600 to-red-600 bg-clip-text text-transparent">
            Premium Store
          </h2>
        </div>
        <p className="text-gray-600 text-lg">Discover amazing products and pay securely with your cards</p>
      </div>

      {/* Cards Status */}
      {isLoadingCards ? (
        <Alert className="bg-blue-50/80 backdrop-blur-xl border-blue-200/50">
          <Loader2 className="h-4 w-4 animate-spin" />
          <AlertDescription>Loading your cards for secure checkout...</AlertDescription>
        </Alert>
      ) : cards.length === 0 ? (
        <Alert className="bg-amber-50/80 backdrop-blur-xl border-amber-200/50">
          <CreditCard className="h-4 w-4" />
          <AlertDescription>
            No active cards found. Please create and activate a card to make purchases.
          </AlertDescription>
        </Alert>
      ) : (
        <Alert className="bg-green-50/80 backdrop-blur-xl border-green-200/50">
          <CheckCircle className="h-4 w-4" />
          <AlertDescription>
            {cards.length} active card{cards.length > 1 ? "s" : ""} available for secure checkout
          </AlertDescription>
        </Alert>
      )}

      {/* Product Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
        {products.map((product) => {
          const IconComponent = product.icon
          return (
            <Card
              key={product.id}
              className="group bg-white/60 backdrop-blur-xl border-white/30 shadow-lg hover:shadow-2xl transition-all duration-300 overflow-hidden"
            >
              <div className="relative">
                <img
                  src={product.image || "/placeholder.svg"}
                  alt={product.name}
                  className="w-full h-64 object-cover group-hover:scale-105 transition-transform duration-300"
                />

                {/* Category Badge */}
                <div className="absolute top-4 left-4">
                  <Badge className="bg-white/90 text-gray-800 backdrop-blur-sm">
                    <IconComponent className="w-3 h-3 mr-1" />
                    {product.category}
                  </Badge>
                </div>

                {/* Stock Status */}
                <div className="absolute top-4 right-4">
                  {product.inStock ? (
                    <Badge className="bg-green-500/90 text-white backdrop-blur-sm">
                      <CheckCircle className="w-3 h-3 mr-1" />
                      In Stock
                    </Badge>
                  ) : (
                    <Badge className="bg-red-500/90 text-white backdrop-blur-sm">
                      <XCircle className="w-3 h-3 mr-1" />
                      Out of Stock
                    </Badge>
                  )}
                </div>

                {/* Discount Badge */}
                {product.originalPrice && (
                  <div className="absolute bottom-4 left-4">
                    <Badge className="bg-red-500 text-white">
                      Save {formatPrice(product.originalPrice - product.price)}
                    </Badge>
                  </div>
                )}
              </div>

              <CardHeader className="pb-3">
                <CardTitle className="text-xl font-bold text-gray-800 group-hover:text-purple-600 transition-colors">
                  {product.name}
                </CardTitle>
                <p className="text-gray-600 text-sm line-clamp-2">{product.description}</p>

                {/* Rating */}
                <div className="flex items-center gap-2 mt-2">
                  <div className="flex items-center">{renderStars(product.rating)}</div>
                  <span className="text-sm text-gray-600">
                    {product.rating} ({product.reviews.toLocaleString()} reviews)
                  </span>
                </div>
              </CardHeader>

              <CardContent className="space-y-4">
                {/* Features */}
                <div className="space-y-2">
                  <h4 className="text-sm font-semibold text-gray-700">Key Features:</h4>
                  <div className="flex flex-wrap gap-1">
                    {product.features.slice(0, 3).map((feature, index) => (
                      <Badge key={index} variant="outline" className="text-xs bg-gray-50/80">
                        {feature}
                      </Badge>
                    ))}
                    {product.features.length > 3 && (
                      <Badge variant="outline" className="text-xs bg-gray-50/80">
                        +{product.features.length - 3} more
                      </Badge>
                    )}
                  </div>
                </div>

                {/* Price and Buy Button */}
                <div className="flex items-center justify-between pt-4 border-t border-gray-200/50">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-2xl font-bold text-gray-800">{formatPrice(product.price)}</span>
                      {product.originalPrice && (
                        <span className="text-lg text-gray-500 line-through">{formatPrice(product.originalPrice)}</span>
                      )}
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <Truck className="w-4 h-4" />
                      <span>Free shipping</span>
                      <Shield className="w-4 h-4 ml-2" />
                      <span>Secure payment</span>
                    </div>
                  </div>

                  <Button
                    onClick={() => handleBuyNow(product)}
                    disabled={!product.inStock || cards.length === 0}
                    className={`${
                      product.inStock && cards.length > 0
                        ? "bg-gradient-to-r from-purple-500 to-pink-600 hover:from-purple-600 hover:to-pink-700 text-white shadow-lg hover:shadow-xl"
                        : "bg-gray-300 text-gray-500 cursor-not-allowed"
                    } transition-all duration-300`}
                  >
                    <ShoppingBag className="w-4 h-4 mr-2" />
                    {!product.inStock ? "Out of Stock" : cards.length === 0 ? "No Cards" : "Buy Now"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Transaction Modal */}
      <TransactionModal
        product={selectedProduct}
        cards={cards}
        isOpen={isTransactionModalOpen}
        onClose={() => setIsTransactionModalOpen(false)}
        onTransactionComplete={handleTransactionComplete}
      />
    </div>
  )
}
