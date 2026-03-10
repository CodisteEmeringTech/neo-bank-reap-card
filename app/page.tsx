"use client"

import { useState } from "react"
import { CreateCardForm } from "@/components/create-card-form"
import { CardsList } from "@/components/cards-list"
import { ProductCatalog } from "@/components/product-catalog"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { ArrowLeft, Sparkles, CreditCard, ShoppingBag } from "lucide-react"

export default function HomePage() {
  return <CardManagementApp />
}

function CardManagementApp() {
  const [currentView, setCurrentView] = useState<"cards" | "create">("cards")

  const handleCreateCard = () => {
    setCurrentView("create")
  }

  const handleBackToCards = () => {
    setCurrentView("cards")
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-900 via-slate-900 to-black relative overflow-hidden">
      {/* Dark Background Elements */}
      <div className="absolute inset-0">
        <div className="absolute top-0 left-0 w-96 h-96 bg-gradient-to-br from-blue-600/20 to-purple-800/20 rounded-full blur-3xl" />
        <div className="absolute top-1/2 right-0 w-96 h-96 bg-gradient-to-br from-purple-600/20 to-pink-800/20 rounded-full blur-3xl" />
        <div className="absolute bottom-0 left-1/2 w-96 h-96 bg-gradient-to-br from-teal-600/20 to-cyan-800/20 rounded-full blur-3xl" />
      </div>

      {/* Frosted Glass Overlay */}
      <div className="absolute inset-0 bg-black/20 backdrop-blur-3xl" />

      <div className="relative z-10 py-8">
        <div className="container mx-auto px-4">
          <div className="mb-8 text-center">
            <div className="flex items-center justify-center gap-3 mb-4">
              <div className="p-3 bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl text-white shadow-2xl backdrop-blur-xl border border-white/10">
                <CreditCard className="h-8 w-8" />
              </div>
              <h1 className="text-4xl font-bold bg-gradient-to-r from-white via-blue-200 to-purple-200 bg-clip-text text-transparent">
                Neo-Bank Card
              </h1>
              <Sparkles className="h-8 w-8 text-purple-400" />
            </div>
            <p className="text-gray-300 text-lg">Manage your cards and make secure transactions</p>
          </div>

          <div className="max-w-7xl mx-auto">
            {currentView === "cards" ? (
              <Tabs defaultValue="cards" className="space-y-6">
                <TabsList className="grid w-full grid-cols-2 bg-black/20 backdrop-blur-xl border-white/10 shadow-2xl">
                  <TabsTrigger
                    value="cards"
                    className="flex items-center gap-2 text-white/80 data-[state=active]:text-white data-[state=active]:bg-white/10"
                  >
                    <CreditCard className="h-4 w-4" />
                    My Cards
                  </TabsTrigger>
                  <TabsTrigger
                    value="shop"
                    className="flex items-center gap-2 text-white/80 data-[state=active]:text-white data-[state=active]:bg-white/10"
                  >
                    <ShoppingBag className="h-4 w-4" />
                    Shop
                  </TabsTrigger>
                </TabsList>

                <TabsContent value="cards">
                  <CardsList onCreateCard={handleCreateCard} />
                </TabsContent>

                <TabsContent value="shop">
                  <ProductCatalog />
                </TabsContent>
              </Tabs>
            ) : (
              <div className="space-y-6">
                <div className="flex items-center gap-4">
                  <Button
                    variant="outline"
                    onClick={handleBackToCards}
                    className="flex items-center gap-2 bg-black/20 backdrop-blur-xl border-white/10 hover:bg-black/30 shadow-lg text-white/90 hover:text-white"
                  >
                    <ArrowLeft className="h-4 w-4" />
                    Back to Cards
                  </Button>
                  <div>
                    <h2 className="text-2xl font-bold text-white">Create New Card</h2>
                    <p className="text-gray-300">Fill out the form below to create your new card</p>
                  </div>
                </div>

                <Card className="bg-black/20 backdrop-blur-xl border-white/10 shadow-2xl">
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2 text-white">
                      <div className="p-2 bg-gradient-to-br from-green-600 to-teal-700 rounded-lg text-white">
                        <CreditCard className="h-5 w-5" />
                      </div>
                      Card Information
                    </CardTitle>
                    <CardDescription className="text-gray-300">
                      Complete all required fields to create your new card
                    </CardDescription>
                  </CardHeader>
                  <CardContent>
                    <CreateCardForm onSuccess={handleBackToCards} />
                  </CardContent>
                </Card>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}
