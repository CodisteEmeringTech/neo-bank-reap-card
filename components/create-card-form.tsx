"use client"

import type React from "react"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { Loader2, CreditCard, User, MapPin, Phone, CheckCircle } from "lucide-react"

interface CreateCardData {
  cardType: "Virtual" | "Physical"
  spendLimit: number
  customerType: "Business" | "Consumer"
  kyc: {
    firstName: string
    lastName: string
    dob: string
    residentialAddress: {
      line1: string
      line2: string
      line3: string
      line4: string
      line5: string
      country: string
      postalCode: string
      city: string
    }
    idDocumentType: "Passport" | "Health" | "NationalID" | "TaxIDNumber" | "SocialService" | "DriversLicense"
    idDocumentNumber: string
    signature: string
    expiresAt: string
  }
  expiryDate: string
  preferredCardName: string
  secondaryCardName: string
  meta: {
    otpPhoneNumber: {
      dialCode: number
      phoneNumber: string
    }
    id: string
    email: string
  }
  cardDesign: string
  topUpWallet: {
    currency: "USDC" | "USD" | "HKD"
  }
}

interface CreateCardFormProps {
  onSuccess?: () => void
}

export function CreateCardForm({ onSuccess }: CreateCardFormProps) {
  const [isLoading, setIsLoading] = useState(false)
  const [result, setResult] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)

  const [formData, setFormData] = useState<CreateCardData>({
    cardType: "Virtual",
    spendLimit: 5000,
    customerType: "Consumer",
    kyc: {
      firstName: "John",
      lastName: "Doe",
      dob: "1990-08-08",
      residentialAddress: {
        line1: "123 Main Street",
        line2: "Apartment 4B",
        line3: "Building C",
        line4: "Floor 15",
        line5: "Unit 1502",
        country: "HKG",
        postalCode: "000000",
        city: "Hong Kong",
      },
      idDocumentType: "Passport",
      idDocumentNumber: "A12345678",
      signature: "John Doe Digital Signature",
      expiresAt: "2030-12-31T23:59:59",
    },
    expiryDate: "2027-08-08",
    preferredCardName: "John Doe",
    secondaryCardName: "J. Doe",
    meta: {
      otpPhoneNumber: {
        dialCode: 852,
        phoneNumber: "98765432",
      },
      id: "user-12345-abcde",
      email: "john.doe@example.com",
    },
    cardDesign: "3fa85f64-5717-4562-b3fc-2c963f66afa6",
    topUpWallet: {
      currency: "USDC",
    },
  })

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsLoading(true)
    setError(null)
    setResult(null)

    // Client-side validation for Consumer type
    if (formData.customerType === "Consumer") {
      if (formData.kyc.firstName.length > 20) {
        setError("First name must be 20 characters or less")
        setIsLoading(false)
        return
      }
      if (formData.kyc.lastName.length > 20) {
        setError("Last name must be 20 characters or less")
        setIsLoading(false)
        return
      }
      if (formData.kyc.idDocumentNumber.length > 255) {
        setError("ID document number must be 255 characters or less")
        setIsLoading(false)
        return
      }
    }

    // Validate that either signature or expiresAt is provided
    const hasSignature = formData.kyc.signature && formData.kyc.signature.trim() !== ""
    const hasExpiresAt = formData.kyc.expiresAt && formData.kyc.expiresAt.trim() !== ""

    if (!hasSignature && !hasExpiresAt) {
      setError("Either signature or document expiry date must be provided")
      setIsLoading(false)
      return
    }

    try {
      console.log("Submitting card creation request...")

      const response = await fetch("/api/cards/create", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(formData),
      })

      console.log("Response status:", response.status)
      console.log("Response headers:", Object.fromEntries(response.headers.entries()))

      // Check if response is HTML (Next.js error page)
      const contentType = response.headers.get("content-type")
      if (contentType && contentType.includes("text/html")) {
        console.error("Received HTML response instead of JSON")
        throw new Error("Server returned an error page. Please check the API configuration.")
      }

      let data
      try {
        data = await response.json()
        console.log("Response data:", data)
      } catch (parseError) {
        console.error("Failed to parse response JSON:", parseError)
        throw new Error("Invalid response from server")
      }

      if (!response.ok) {
        throw new Error(data.error || `HTTP ${response.status}: ${data.details || "Unknown error"}`)
      }

      setResult(data)

      // Call onSuccess callback after a short delay to show success message
      if (onSuccess) {
        setTimeout(() => {
          onSuccess()
        }, 2000)
      }
    } catch (err) {
      console.error("Card creation error:", err)
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsLoading(false)
    }
  }

  const updateFormData = (path: string, value: any) => {
    setFormData((prev) => {
      const keys = path.split(".")
      const newData = { ...prev }
      let current: any = newData

      for (let i = 0; i < keys.length - 1; i++) {
        current[keys[i]] = { ...current[keys[i]] }
        current = current[keys[i]]
      }

      current[keys[keys.length - 1]] = value
      return newData
    })
  }

  const getIdDocumentOptions = () => {
    if (formData.customerType === "Consumer") {
      return [
        { value: "Passport", label: "Passport" },
        { value: "Health", label: "Health ID" },
        { value: "NationalID", label: "National ID" },
        { value: "TaxIDNumber", label: "Tax ID Number" },
        { value: "SocialService", label: "Social Service" },
        { value: "DriversLicense", label: "Drivers License" },
      ]
    } else {
      return [
        { value: "Passport", label: "Passport" },
        { value: "NationalID", label: "National ID" },
        { value: "DriversLicense", label: "Drivers License" },
      ]
    }
  }

  // If card was created successfully, show success message
  if (result) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="h-16 w-16 text-green-400 mx-auto mb-4" />
        <h3 className="text-xl font-semibold text-white mb-2">Card Created Successfully!</h3>
        <p className="text-gray-300 mb-4">Your new card has been created and is ready to use.</p>
        <div className="bg-black/20 backdrop-blur-xl border border-white/10 p-4 rounded-lg text-left max-w-md mx-auto">
          <pre className="text-sm overflow-auto text-gray-300">{JSON.stringify(result.data, null, 2)}</pre>
        </div>
        <p className="text-sm text-gray-400 mt-4">Redirecting you back to your cards...</p>
      </div>
    )
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Card Basic Information */}
      <Card className="bg-black/20 backdrop-blur-xl border-white/10 shadow-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <CreditCard className="h-5 w-5" />
            Card Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="cardType" className="text-white/90">
                Card Type
              </Label>
              <Select value={formData.cardType} onValueChange={(value) => updateFormData("cardType", value)}>
                <SelectTrigger className="bg-black/20 backdrop-blur-xl border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-black/90 backdrop-blur-xl border-white/10 text-white">
                  <SelectItem value="Virtual">Virtual</SelectItem>
                  <SelectItem value="Physical">Physical</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="customerType" className="text-white/90">
                Customer Type
              </Label>
              <Select value={formData.customerType} onValueChange={(value) => updateFormData("customerType", value)}>
                <SelectTrigger className="bg-black/20 backdrop-blur-xl border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-black/90 backdrop-blur-xl border-white/10 text-white">
                  <SelectItem value="Business">Business</SelectItem>
                  <SelectItem value="Consumer">Consumer</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="spendLimit" className="text-white/90">
                Spend Limit
              </Label>
              <Input
                type="number"
                value={formData.spendLimit}
                onChange={(e) => updateFormData("spendLimit", Number(e.target.value))}
                placeholder="1000"
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
              />
            </div>

            <div>
              <Label htmlFor="currency" className="text-white/90">
                Currency
              </Label>
              <Select
                value={formData.topUpWallet.currency}
                onValueChange={(value) => updateFormData("topUpWallet.currency", value)}
              >
                <SelectTrigger className="bg-black/20 backdrop-blur-xl border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-black/90 backdrop-blur-xl border-white/10 text-white">
                  <SelectItem value="USDC">USDC</SelectItem>
                  <SelectItem value="USD">USD</SelectItem>
                  <SelectItem value="HKD">HKD</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="preferredCardName" className="text-white/90">
                Preferred Card Name
              </Label>
              <Input
                value={formData.preferredCardName}
                onChange={(e) => updateFormData("preferredCardName", e.target.value)}
                placeholder="John Doe"
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
              />
            </div>

            {/* Only show secondary card name for Physical cards */}
            {formData.cardType === "Physical" && (
              <div>
                <Label htmlFor="secondaryCardName" className="text-white/90">
                  Secondary Card Name
                  <span className="text-xs text-gray-400"> (Physical cards only)</span>
                </Label>
                <Input
                  value={formData.secondaryCardName}
                  onChange={(e) => updateFormData("secondaryCardName", e.target.value)}
                  placeholder="J. Doe"
                  className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
                />
              </div>
            )}

            <div>
              <Label htmlFor="expiryDate" className="text-white/90">
                Expiry Date
              </Label>
              <Input
                type="date"
                value={formData.expiryDate}
                onChange={(e) => updateFormData("expiryDate", e.target.value)}
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white"
              />
            </div>
          </div>

          {/* Show info about secondary card name */}
          {formData.cardType === "Virtual" && (
            <Alert className="bg-blue-900/20 backdrop-blur-xl border-blue-400/20 text-blue-100">
              <AlertDescription>
                <strong>Note:</strong> Secondary card names are not supported for virtual cards.
              </AlertDescription>
            </Alert>
          )}
        </CardContent>
      </Card>

      {/* KYC Information */}
      <Card className="bg-black/20 backdrop-blur-xl border-white/10 shadow-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <User className="h-5 w-5" />
            KYC Information
            {formData.customerType === "Consumer" && <span className="text-sm text-gray-400">(Consumer Schema)</span>}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="firstName" className="text-white/90">
                First Name {formData.customerType === "Consumer" && <span className="text-red-400">*</span>}
                {formData.customerType === "Consumer" && <span className="text-xs text-gray-400"> (max 20 chars)</span>}
              </Label>
              <Input
                value={formData.kyc.firstName}
                onChange={(e) => updateFormData("kyc.firstName", e.target.value)}
                placeholder="John"
                required
                maxLength={formData.customerType === "Consumer" ? 20 : undefined}
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
              />
              {formData.customerType === "Consumer" && (
                <div className="text-xs text-gray-400 mt-1">{formData.kyc.firstName.length}/20 characters</div>
              )}
            </div>

            <div>
              <Label htmlFor="lastName" className="text-white/90">
                Last Name {formData.customerType === "Consumer" && <span className="text-red-400">*</span>}
                {formData.customerType === "Consumer" && <span className="text-xs text-gray-400"> (max 20 chars)</span>}
              </Label>
              <Input
                value={formData.kyc.lastName}
                onChange={(e) => updateFormData("kyc.lastName", e.target.value)}
                placeholder="Doe"
                required
                maxLength={formData.customerType === "Consumer" ? 20 : undefined}
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
              />
              {formData.customerType === "Consumer" && (
                <div className="text-xs text-gray-400 mt-1">{formData.kyc.lastName.length}/20 characters</div>
              )}
            </div>

            <div>
              <Label htmlFor="dob" className="text-white/90">
                Date of Birth {formData.customerType === "Consumer" && <span className="text-red-400">*</span>}
                {formData.customerType === "Consumer" && <span className="text-xs text-gray-400"> (YYYY-MM-DD)</span>}
              </Label>
              <Input
                type="date"
                value={formData.kyc.dob}
                onChange={(e) => updateFormData("kyc.dob", e.target.value)}
                required
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white"
              />
            </div>

            <div>
              <Label htmlFor="idDocumentType" className="text-white/90">
                ID Document Type {formData.customerType === "Consumer" && <span className="text-red-400">*</span>}
              </Label>
              <Select
                value={formData.kyc.idDocumentType}
                onValueChange={(value) => updateFormData("kyc.idDocumentType", value)}
              >
                <SelectTrigger className="bg-black/20 backdrop-blur-xl border-white/10 text-white">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent className="bg-black/90 backdrop-blur-xl border-white/10 text-white">
                  {getIdDocumentOptions().map((option) => (
                    <SelectItem key={option.value} value={option.value}>
                      {option.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="idDocumentNumber" className="text-white/90">
                ID Document Number {formData.customerType === "Consumer" && <span className="text-red-400">*</span>}
                {formData.customerType === "Consumer" && (
                  <span className="text-xs text-gray-400"> (max 255 chars)</span>
                )}
              </Label>
              <Input
                value={formData.kyc.idDocumentNumber}
                onChange={(e) => updateFormData("kyc.idDocumentNumber", e.target.value)}
                placeholder="A12345678"
                required
                maxLength={formData.customerType === "Consumer" ? 255 : undefined}
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
              />
              {formData.customerType === "Consumer" && (
                <div className="text-xs text-gray-400 mt-1">{formData.kyc.idDocumentNumber.length}/255 characters</div>
              )}
            </div>

            <div>
              <Label htmlFor="expiresAt" className="text-white/90">
                Document Expires At
                <span className="text-xs text-gray-400"> (required if no signature)</span>
              </Label>
              <Input
                type="datetime-local"
                value={formData.kyc.expiresAt}
                onChange={(e) => updateFormData("kyc.expiresAt", e.target.value)}
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white"
              />
            </div>
          </div>

          <div>
            <Label htmlFor="signature" className="text-white/90">
              Signature
              <span className="text-xs text-gray-400"> (required if no expiry date - for payload integrity)</span>
            </Label>
            <Textarea
              value={formData.kyc.signature}
              onChange={(e) => updateFormData("kyc.signature", e.target.value)}
              placeholder="Digital signature or signature description"
              rows={3}
              className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
            />
          </div>

          <Alert className="bg-blue-900/20 backdrop-blur-xl border-blue-400/20 text-blue-100">
            <AlertDescription>
              <strong>Note:</strong> Either a signature or document expiry date must be provided for KYC verification.
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Address Information */}
      <Card className="bg-black/20 backdrop-blur-xl border-white/10 shadow-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <MapPin className="h-5 w-5" />
            Residential Address {formData.customerType === "Consumer" && <span className="text-red-400">*</span>}
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor="line1" className="text-white/90">
                Address Line 1
              </Label>
              <Input
                value={formData.kyc.residentialAddress.line1}
                onChange={(e) => updateFormData("kyc.residentialAddress.line1", e.target.value)}
                placeholder="123 Main Street"
                required
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
              />
            </div>

            <div>
              <Label htmlFor="line2" className="text-white/90">
                Address Line 2
              </Label>
              <Input
                value={formData.kyc.residentialAddress.line2}
                onChange={(e) => updateFormData("kyc.residentialAddress.line2", e.target.value)}
                placeholder="Apartment 4B"
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <Label htmlFor="city" className="text-white/90">
                  City
                </Label>
                <Input
                  value={formData.kyc.residentialAddress.city}
                  onChange={(e) => updateFormData("kyc.residentialAddress.city", e.target.value)}
                  placeholder="Hong Kong"
                  required
                  className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
                />
              </div>

              <div>
                <Label htmlFor="postalCode" className="text-white/90">
                  Postal Code
                </Label>
                <Input
                  value={formData.kyc.residentialAddress.postalCode}
                  onChange={(e) => updateFormData("kyc.residentialAddress.postalCode", e.target.value)}
                  placeholder="000000"
                  required
                  className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
                />
              </div>

              <div>
                <Label htmlFor="country" className="text-white/90">
                  Country
                </Label>
                <Select
                  value={formData.kyc.residentialAddress.country}
                  onValueChange={(value) => updateFormData("kyc.residentialAddress.country", value)}
                >
                  <SelectTrigger className="bg-black/20 backdrop-blur-xl border-white/10 text-white">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-black/90 backdrop-blur-xl border-white/10 text-white">
                    <SelectItem value="HKG">Hong Kong</SelectItem>
                    <SelectItem value="USA">United States</SelectItem>
                    <SelectItem value="SGP">Singapore</SelectItem>
                    <SelectItem value="GBR">United Kingdom</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Contact Information */}
      <Card className="bg-black/20 backdrop-blur-xl border-white/10 shadow-2xl">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-white">
            <Phone className="h-5 w-5" />
            Contact Information
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="email" className="text-white/90">
                Email
              </Label>
              <Input
                type="email"
                value={formData.meta.email}
                onChange={(e) => updateFormData("meta.email", e.target.value)}
                placeholder="john.doe@example.com"
                required
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
              />
            </div>

            <div>
              <Label htmlFor="metaId" className="text-white/90">
                Meta ID
              </Label>
              <Input
                value={formData.meta.id}
                onChange={(e) => updateFormData("meta.id", e.target.value)}
                placeholder="unique-user-id"
                required
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
              />
            </div>

            <div>
              <Label htmlFor="dialCode" className="text-white/90">
                Dial Code
              </Label>
              <Input
                type="number"
                value={formData.meta.otpPhoneNumber.dialCode}
                onChange={(e) => updateFormData("meta.otpPhoneNumber.dialCode", Number(e.target.value))}
                placeholder="852"
                required
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
              />
            </div>

            <div>
              <Label htmlFor="phoneNumber" className="text-white/90">
                Phone Number
              </Label>
              <Input
                value={formData.meta.otpPhoneNumber.phoneNumber}
                onChange={(e) => updateFormData("meta.otpPhoneNumber.phoneNumber", e.target.value)}
                placeholder="12345678"
                required
                className="bg-black/20 backdrop-blur-xl border-white/10 text-white placeholder:text-gray-400"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {error && (
        <Alert variant="destructive" className="bg-red-900/20 backdrop-blur-xl border-red-400/20 text-red-100">
          <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      <Button
        type="submit"
        disabled={isLoading}
        className="w-full bg-gradient-to-r from-blue-600 to-purple-700 hover:from-blue-700 hover:to-purple-800 text-white shadow-lg hover:shadow-xl transition-all duration-300"
      >
        {isLoading ? (
          <>
            <Loader2 className="mr-2 h-4 w-4 animate-spin" />
            Creating Card...
          </>
        ) : (
          "Create Card"
        )}
      </Button>
    </form>
  )
}
