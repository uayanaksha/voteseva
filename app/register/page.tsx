"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Vote, ArrowLeft, Calendar, Phone, Mail, User, Shield } from "lucide-react"
import Link from "next/link"
import { useSearchParams } from "next/navigation"
import { registerUser } from "../actions/auth"

// Validation functions (same as before)
const validateName = (name: string, fieldName: string): { isValid: boolean; error?: string } => {
  if (!name.trim()) {
    return { isValid: false, error: `${fieldName} is required` }
  }
  if (name.trim().length < 2) {
    return { isValid: false, error: `${fieldName} must be at least 2 characters` }
  }
  if (!/^[a-zA-Z\s]+$/.test(name)) {
    return { isValid: false, error: `${fieldName} must contain only letters and spaces` }
  }
  return { isValid: true }
}

const validatePhone = (phone: string): { isValid: boolean; error?: string } => {
  if (!phone) {
    return { isValid: false, error: "Phone number is required" }
  }
  if (phone.length !== 10) {
    return { isValid: false, error: "Phone number must be exactly 10 digits" }
  }
  if (!/^[6-9][0-9]{9}$/.test(phone)) {
    return { isValid: false, error: "Please enter a valid Indian mobile number" }
  }
  return { isValid: true }
}

const validateEmail = (email: string): { isValid: boolean; error?: string } => {
  if (!email) {
    return { isValid: true } // Email is optional
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  if (!emailPattern.test(email)) {
    return { isValid: false, error: "Please enter a valid email address" }
  }
  return { isValid: true }
}

const validateDOB = (dob: string): { isValid: boolean; error?: string } => {
  if (!dob) {
    return { isValid: false, error: "Date of birth is required" }
  }

  const birthDate = new Date(dob)
  const today = new Date()
  const age = today.getFullYear() - birthDate.getFullYear()

  if (age < 18) {
    return { isValid: false, error: "You must be at least 18 years old to register" }
  }

  if (age > 120) {
    return { isValid: false, error: "Please enter a valid date of birth" }
  }

  return { isValid: true }
}

const validateMpin = (mpin: string): { isValid: boolean; error?: string } => {
  if (!mpin) {
    return { isValid: false, error: "MPIN is required" }
  }
  if (mpin.length !== 6) {
    return { isValid: false, error: "MPIN must be exactly 6 digits" }
  }
  if (!/^[0-9]{6}$/.test(mpin)) {
    return { isValid: false, error: "MPIN must contain only digits" }
  }
  return { isValid: true }
}

// Sample constituency data - replace with actual data from your database
const constituencies = [
  { name: "Delhi Cantonment", number: "001" },
  { name: "New Delhi", number: "002" },
  { name: "South Delhi", number: "003" },
  { name: "East Delhi", number: "004" },
  { name: "West Delhi", number: "005" },
  { name: "North Delhi", number: "006" },
  { name: "Central Delhi", number: "007" },
]

export default function RegisterPage() {
  const searchParams = useSearchParams()
  const epicFromUrl = searchParams.get("epic") || ""

  const [formData, setFormData] = useState({
    epic: epicFromUrl,
    firstName: "",
    middleName: "",
    lastName: "",
    phone: "",
    dob: "",
    email: "",
    mpin: "",
    confirmMpin: "",
    acName: "",
    acNumber: "",
  })

  const [errors, setErrors] = useState({
    epic: "",
    firstName: "",
    middleName: "",
    lastName: "",
    phone: "",
    dob: "",
    email: "",
    mpin: "",
    confirmMpin: "",
    acName: "",
  })

  const [isLoading, setIsLoading] = useState(false)
  const [registrationError, setRegistrationError] = useState("")

  useEffect(() => {
    if (epicFromUrl) {
      setFormData((prev) => ({ ...prev, epic: epicFromUrl }))
    }
  }, [epicFromUrl])

  const handleInputChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }))

    // Clear error when user starts typing
    if (errors[field as keyof typeof errors]) {
      setErrors((prev) => ({ ...prev, [field]: "" }))
    }

    // Auto-populate AC number when AC name is selected
    if (field === "acName") {
      const selectedConstituency = constituencies.find((c) => c.name === value)
      if (selectedConstituency) {
        setFormData((prev) => ({ ...prev, acNumber: selectedConstituency.number }))
      }
    }
  }

  const validateForm = (): boolean => {
    const newErrors = {
      epic: "",
      firstName: "",
      middleName: "",
      lastName: "",
      phone: "",
      dob: "",
      email: "",
      mpin: "",
      confirmMpin: "",
      acName: "",
    }

    // Validate EPIC
    if (!formData.epic) {
      newErrors.epic = "EPIC number is required"
    }

    // Validate all fields
    const firstNameValidation = validateName(formData.firstName, "First name")
    if (!firstNameValidation.isValid) newErrors.firstName = firstNameValidation.error || ""

    const lastNameValidation = validateName(formData.lastName, "Last name")
    if (!lastNameValidation.isValid) newErrors.lastName = lastNameValidation.error || ""

    const phoneValidation = validatePhone(formData.phone)
    if (!phoneValidation.isValid) newErrors.phone = phoneValidation.error || ""

    const dobValidation = validateDOB(formData.dob)
    if (!dobValidation.isValid) newErrors.dob = dobValidation.error || ""

    const emailValidation = validateEmail(formData.email)
    if (!emailValidation.isValid) newErrors.email = emailValidation.error || ""

    const mpinValidation = validateMpin(formData.mpin)
    if (!mpinValidation.isValid) newErrors.mpin = mpinValidation.error || ""

    // Validate confirm MPIN
    if (formData.mpin !== formData.confirmMpin) {
      newErrors.confirmMpin = "MPIN confirmation does not match"
    }

    // Validate constituency
    if (!formData.acName) {
      newErrors.acName = "Please select your constituency"
    }

    setErrors(newErrors)
    return Object.values(newErrors).every((error) => error === "")
  }

  const handleSubmit = async () => {
    if (!validateForm()) return

    setIsLoading(true)
    setRegistrationError("")

    try {
      const result = await registerUser({
        epic: formData.epic,
        firstName: formData.firstName,
        middleName: formData.middleName,
        lastName: formData.lastName,
        phone: formData.phone,
        dob: formData.dob,
        email: formData.email,
        mpin: formData.mpin,
        acName: formData.acName,
        acNumber: formData.acNumber,
      })

      if (result.success) {
        alert("Registration successful! You can now login.")
        window.location.href = "/"
      } else {
        setRegistrationError(result.error || "Registration failed")
      }
    } catch (error) {
      console.error("Registration error:", error)
      setRegistrationError("Registration failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50">
      {/* Header with Indian flag colors */}
      <div className="w-full h-2 bg-gradient-to-r from-orange-500 via-white to-green-600"></div>

      <div className="container mx-auto px-4 py-8">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <Link href="/" className="flex items-center space-x-2 text-gray-600 hover:text-gray-800">
            <ArrowLeft className="h-5 w-5" />
            <span>Back to Login</span>
          </Link>

          <div className="flex items-center space-x-3">
            <div className="p-2 bg-gradient-to-r from-orange-500 to-green-600 rounded-full">
              <Vote className="h-6 w-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold bg-gradient-to-r from-orange-600 via-gray-800 to-green-600 bg-clip-text text-transparent">
              Voteseva
            </h1>
          </div>
        </div>

        {/* Registration Form */}
        <div className="max-w-2xl mx-auto">
          <Card className="shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
            <CardHeader className="text-center pb-6">
              <CardTitle className="text-3xl font-bold text-gray-800">New User Registration</CardTitle>
              <CardDescription className="text-gray-600">
                Complete your registration to access voting services
              </CardDescription>
            </CardHeader>

            <CardContent className="space-y-6">
              {registrationError && (
                <div className="p-4 bg-red-50 border border-red-200 rounded-lg">
                  <p className="text-sm text-red-800 flex items-center space-x-1">
                    <span>⚠️</span>
                    <span>{registrationError}</span>
                  </p>
                </div>
              )}

              {/* EPIC Number (read-only if from URL) */}
              <div className="space-y-2">
                <Label htmlFor="epic" className="text-sm font-medium text-gray-700">
                  EPIC Number *
                </Label>
                <Input
                  id="epic"
                  type="text"
                  value={formData.epic}
                  onChange={(e) => handleInputChange("epic", e.target.value.toUpperCase())}
                  disabled={!!epicFromUrl}
                  className={`h-12 text-lg border-2 focus:border-orange-500 ${
                    epicFromUrl ? "bg-gray-50" : ""
                  } ${errors.epic ? "border-red-500" : "border-gray-200"}`}
                  maxLength={10}
                />
                {errors.epic && (
                  <p className="text-xs text-red-600 flex items-center space-x-1">
                    <span>⚠️</span>
                    <span>{errors.epic}</span>
                  </p>
                )}
              </div>

              {/* Name Fields */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="firstName" className="text-sm font-medium text-gray-700 flex items-center space-x-1">
                    <User className="h-4 w-4" />
                    <span>First Name *</span>
                  </Label>
                  <Input
                    id="firstName"
                    type="text"
                    placeholder="Enter first name"
                    value={formData.firstName}
                    onChange={(e) => handleInputChange("firstName", e.target.value)}
                    className={`h-12 border-2 focus:border-orange-500 ${
                      errors.firstName ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  {errors.firstName && (
                    <p className="text-xs text-red-600 flex items-center space-x-1">
                      <span>⚠️</span>
                      <span>{errors.firstName}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label htmlFor="middleName" className="text-sm font-medium text-gray-700">
                    Middle Name
                  </Label>
                  <Input
                    id="middleName"
                    type="text"
                    placeholder="Enter middle name"
                    value={formData.middleName}
                    onChange={(e) => handleInputChange("middleName", e.target.value)}
                    className="h-12 border-2 border-gray-200 focus:border-orange-500"
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="lastName" className="text-sm font-medium text-gray-700 flex items-center space-x-1">
                    <User className="h-4 w-4" />
                    <span>Last Name *</span>
                  </Label>
                  <Input
                    id="lastName"
                    type="text"
                    placeholder="Enter last name"
                    value={formData.lastName}
                    onChange={(e) => handleInputChange("lastName", e.target.value)}
                    className={`h-12 border-2 focus:border-orange-500 ${
                      errors.lastName ? "border-red-500" : "border-gray-200"
                    }`}
                  />
                  {errors.lastName && (
                    <p className="text-xs text-red-600 flex items-center space-x-1">
                      <span>⚠️</span>
                      <span>{errors.lastName}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Phone Number */}
              <div className="space-y-2">
                <Label htmlFor="phone" className="text-sm font-medium text-gray-700 flex items-center space-x-1">
                  <Phone className="h-4 w-4" />
                  <span>Phone Number *</span>
                </Label>
                <Input
                  id="phone"
                  type="tel"
                  placeholder="Enter 10-digit mobile number"
                  value={formData.phone}
                  onChange={(e) => {
                    const value = e.target.value.replace(/\D/g, "").slice(0, 10)
                    handleInputChange("phone", value)
                  }}
                  className={`h-12 border-2 focus:border-orange-500 ${
                    errors.phone ? "border-red-500" : "border-gray-200"
                  }`}
                  maxLength={10}
                />
                {errors.phone && (
                  <p className="text-xs text-red-600 flex items-center space-x-1">
                    <span>⚠️</span>
                    <span>{errors.phone}</span>
                  </p>
                )}
              </div>

              {/* Date of Birth */}
              <div className="space-y-2">
                <Label htmlFor="dob" className="text-sm font-medium text-gray-700 flex items-center space-x-1">
                  <Calendar className="h-4 w-4" />
                  <span>Date of Birth *</span>
                </Label>
                <Input
                  id="dob"
                  type="date"
                  value={formData.dob}
                  onChange={(e) => handleInputChange("dob", e.target.value)}
                  className={`h-12 border-2 focus:border-orange-500 ${
                    errors.dob ? "border-red-500" : "border-gray-200"
                  }`}
                  max={new Date(new Date().setFullYear(new Date().getFullYear() - 18)).toISOString().split("T")[0]}
                />
                {errors.dob && (
                  <p className="text-xs text-red-600 flex items-center space-x-1">
                    <span>⚠️</span>
                    <span>{errors.dob}</span>
                  </p>
                )}
              </div>

              {/* Email (Optional) */}
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium text-gray-700 flex items-center space-x-1">
                  <Mail className="h-4 w-4" />
                  <span>Email Address (Optional)</span>
                </Label>
                <Input
                  id="email"
                  type="email"
                  placeholder="Enter email address"
                  value={formData.email}
                  onChange={(e) => handleInputChange("email", e.target.value)}
                  className={`h-12 border-2 focus:border-orange-500 ${
                    errors.email ? "border-red-500" : "border-gray-200"
                  }`}
                />
                {errors.email && (
                  <p className="text-xs text-red-600 flex items-center space-x-1">
                    <span>⚠️</span>
                    <span>{errors.email}</span>
                  </p>
                )}
              </div>

              {/* Constituency Selection */}
              <div className="space-y-2">
                <Label htmlFor="constituency" className="text-sm font-medium text-gray-700">
                  Assembly Constituency *
                </Label>
                <Select value={formData.acName} onValueChange={(value) => handleInputChange("acName", value)}>
                  <SelectTrigger
                    className={`h-12 border-2 focus:border-orange-500 ${
                      errors.acName ? "border-red-500" : "border-gray-200"
                    }`}
                  >
                    <SelectValue placeholder="Select your constituency" />
                  </SelectTrigger>
                  <SelectContent>
                    {constituencies.map((constituency) => (
                      <SelectItem key={constituency.number} value={constituency.name}>
                        {constituency.name} ({constituency.number})
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {errors.acName && (
                  <p className="text-xs text-red-600 flex items-center space-x-1">
                    <span>⚠️</span>
                    <span>{errors.acName}</span>
                  </p>
                )}
              </div>

              {/* MPIN Fields */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="mpin" className="text-sm font-medium text-gray-700 flex items-center space-x-1">
                    <Shield className="h-4 w-4" />
                    <span>MPIN (6-digit) *</span>
                  </Label>
                  <Input
                    id="mpin"
                    type="password"
                    placeholder="Create 6-digit MPIN"
                    value={formData.mpin}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 6)
                      handleInputChange("mpin", value)
                    }}
                    className={`h-12 border-2 focus:border-orange-500 text-center tracking-widest ${
                      errors.mpin ? "border-red-500" : "border-gray-200"
                    }`}
                    maxLength={6}
                  />
                  {errors.mpin && (
                    <p className="text-xs text-red-600 flex items-center space-x-1">
                      <span>⚠️</span>
                      <span>{errors.mpin}</span>
                    </p>
                  )}
                </div>

                <div className="space-y-2">
                  <Label
                    htmlFor="confirmMpin"
                    className="text-sm font-medium text-gray-700 flex items-center space-x-1"
                  >
                    <Shield className="h-4 w-4" />
                    <span>Confirm MPIN *</span>
                  </Label>
                  <Input
                    id="confirmMpin"
                    type="password"
                    placeholder="Confirm 6-digit MPIN"
                    value={formData.confirmMpin}
                    onChange={(e) => {
                      const value = e.target.value.replace(/\D/g, "").slice(0, 6)
                      handleInputChange("confirmMpin", value)
                    }}
                    className={`h-12 border-2 focus:border-orange-500 text-center tracking-widest ${
                      errors.confirmMpin ? "border-red-500" : "border-gray-200"
                    }`}
                    maxLength={6}
                  />
                  {errors.confirmMpin && (
                    <p className="text-xs text-red-600 flex items-center space-x-1">
                      <span>⚠️</span>
                      <span>{errors.confirmMpin}</span>
                    </p>
                  )}
                </div>
              </div>

              {/* Submit Button */}
              <Button
                onClick={handleSubmit}
                disabled={isLoading}
                className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-orange-500 to-green-600 hover:from-orange-600 hover:to-green-700 text-white border-0 disabled:opacity-50"
              >
                {isLoading ? "Creating Account..." : "Complete Registration"}
              </Button>

              <div className="text-center pt-4 border-t border-gray-200">
                <p className="text-xs text-gray-500">
                  By registering, you agree to the terms and conditions of the Election Commission of India
                </p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>

      {/* Footer with Indian flag colors */}
      <div className="w-full h-2 bg-gradient-to-r from-orange-500 via-white to-green-600"></div>
    </div>
  )
}
