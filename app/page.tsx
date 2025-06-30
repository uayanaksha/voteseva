"use client"

import { useState } from "react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Vote, Shield, Users, CheckCircle } from "lucide-react"
import { checkUserExists, loginUser } from "./actions/auth"

// EPIC number validation: 3 capital letters followed by 7 digits
const validateEpicNumber = (epic: string): { isValid: boolean; error?: string } => {
  if (!epic) {
    return { isValid: false, error: "EPIC number is required" }
  }

  if (epic.length !== 10) {
    return { isValid: false, error: "EPIC number must be exactly 10 characters" }
  }

  const epicPattern = /^[A-Z]{3}[0-9]{7}$/
  if (!epicPattern.test(epic)) {
    return { isValid: false, error: "EPIC number must be 3 capital letters followed by 7 digits (e.g., ABC1234567)" }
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

  const mpinPattern = /^[0-9]{6}$/
  if (!mpinPattern.test(mpin)) {
    return { isValid: false, error: "MPIN must contain only 6 digits" }
  }

  return { isValid: true }
}

export default function VotesevaLanding() {
  const [epicNumber, setEpicNumber] = useState("")
  const [isLoading, setIsLoading] = useState(false)
  const [mpin, setMpin] = useState("")
  const [mpinError, setMpinError] = useState("")
  const [showMpinInput, setShowMpinInput] = useState(false)
  const [loginError, setLoginError] = useState("")

  const [epicError, setEpicError] = useState("")
  const [isEpicValid, setIsEpicValid] = useState(false)

  const handleGetStarted = async () => {
    const validation = validateEpicNumber(epicNumber)

    if (!validation.isValid) {
      setEpicError(validation.error || "Invalid EPIC number")
      return
    }

    setEpicError("")
    setIsLoading(true)

    try {
      const result = await checkUserExists(epicNumber)

      if (result.error) {
        setEpicError(result.error)
        return
      }

      if (result.exists) {
        setShowMpinInput(true)
      } else {
        // Redirect to registration page with EPIC number
        window.location.href = `/register?epic=${encodeURIComponent(epicNumber)}`
      }
    } catch (error) {
      console.error("Error checking user:", error)
      setEpicError("Unable to verify EPIC number. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleLogin = async () => {
    const mpinValidation = validateMpin(mpin)

    if (!mpinValidation.isValid) {
      setMpinError(mpinValidation.error || "Invalid MPIN")
      return
    }

    setMpinError("")
    setLoginError("")
    setIsLoading(true)

    try {
      const result = await loginUser(epicNumber, mpin)

      if (result.success) {
        // Store user session (you might want to use proper session management)
        localStorage.setItem("user", JSON.stringify(result.user))
        // Redirect to dashboard
        window.location.href = "/dashboard"
      } else {
        setLoginError(result.error || "Login failed")
      }
    } catch (error) {
      console.error("Login error:", error)
      setLoginError("Login failed. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const resetForm = () => {
    setShowMpinInput(false)
    setMpin("")
    setMpinError("")
    setEpicError("")
    setLoginError("")
    setIsEpicValid(false)
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-orange-50 via-white to-green-50">
      {/* Header with Indian flag colors */}
      <div className="w-full h-2 bg-gradient-to-r from-orange-500 via-white to-green-600"></div>

      <div className="container mx-auto px-4 py-8">
        <div className="grid lg:grid-cols-2 gap-12 items-center min-h-[calc(100vh-4rem)]">
          {/* Left Section */}
          <div className="space-y-8">
            <div className="space-y-6">
              <div className="flex items-center space-x-3">
                <div className="p-3 bg-gradient-to-r from-orange-500 to-green-600 rounded-full">
                  <Vote className="h-8 w-8 text-white" />
                </div>
                <h1 className="text-5xl lg:text-6xl font-bold bg-gradient-to-r from-orange-600 via-gray-800 to-green-600 bg-clip-text text-transparent">
                  Voteseva
                </h1>
              </div>

              <p className="text-xl lg:text-2xl text-gray-700 leading-relaxed">
                Empowering Democracy Through Digital Innovation
              </p>

              <p className="text-lg text-gray-600 max-w-lg">
                Secure, transparent, and accessible voting platform designed for the digital age. Your voice matters,
                and we make it heard.
              </p>
            </div>

            {/* Features */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="flex items-center space-x-3 p-4 bg-white/60 rounded-lg border border-orange-100">
                <Shield className="h-6 w-6 text-orange-600" />
                <div>
                  <h3 className="font-semibold text-gray-800">Secure</h3>
                  <p className="text-sm text-gray-600">End-to-end encryption</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-4 bg-white/60 rounded-lg border border-green-100">
                <Users className="h-6 w-6 text-green-600" />
                <div>
                  <h3 className="font-semibold text-gray-800">Accessible</h3>
                  <p className="text-sm text-gray-600">Easy to use interface</p>
                </div>
              </div>

              <div className="flex items-center space-x-3 p-4 bg-white/60 rounded-lg border border-orange-100">
                <CheckCircle className="h-6 w-6 text-orange-600" />
                <div>
                  <h3 className="font-semibold text-gray-800">Verified</h3>
                  <p className="text-sm text-gray-600">Database validation</p>
                </div>
              </div>
            </div>
          </div>

          {/* Right Section */}
          <div className="flex justify-center lg:justify-end">
            <Card className="w-full max-w-md shadow-2xl border-0 bg-white/80 backdrop-blur-sm">
              <CardHeader className="text-center pb-6">
                <CardTitle className="text-2xl font-bold text-gray-800">
                  {showMpinInput ? "Welcome Back" : "Get Started"}
                </CardTitle>
                <CardDescription className="text-gray-600">
                  {showMpinInput ? "Enter your MPIN to continue" : "Enter your EPIC number to begin"}
                </CardDescription>
              </CardHeader>

              <CardContent className="space-y-6">
                {!showMpinInput && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="epic" className="text-sm font-medium text-gray-700">
                        EPIC Number
                      </Label>
                      <Input
                        id="epic"
                        type="text"
                        placeholder="ABC1234567"
                        value={epicNumber}
                        onChange={(e) => {
                          const value = e.target.value.toUpperCase()
                          setEpicNumber(value)

                          // Real-time validation
                          if (value) {
                            const validation = validateEpicNumber(value)
                            setEpicError(validation.error || "")
                            setIsEpicValid(validation.isValid)
                          } else {
                            setEpicError("")
                            setIsEpicValid(false)
                          }
                        }}
                        className={`h-12 text-lg border-2 focus:border-orange-500 ${
                          epicError
                            ? "border-red-500 focus:border-red-500"
                            : isEpicValid
                              ? "border-green-500"
                              : "border-gray-200"
                        }`}
                        maxLength={10}
                      />
                      {epicError && (
                        <p className="text-xs text-red-600 flex items-center space-x-1">
                          <span>⚠️</span>
                          <span>{epicError}</span>
                        </p>
                      )}
                      {!epicError && epicNumber && isEpicValid && (
                        <p className="text-xs text-green-600 flex items-center space-x-1">
                          <span>✅</span>
                          <span>Valid EPIC number format</span>
                        </p>
                      )}
                      <p className="text-xs text-gray-500">Format: 3 capital letters + 7 digits (e.g., ABC1234567)</p>
                    </div>

                    <Button
                      onClick={handleGetStarted}
                      disabled={!epicNumber.trim() || !isEpicValid || isLoading}
                      className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-orange-500 to-green-600 hover:from-orange-600 hover:to-green-700 text-white border-0 disabled:opacity-50"
                    >
                      {isLoading ? "Verifying..." : "Get Started"}
                    </Button>
                  </>
                )}

                {showMpinInput && (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="epic-display" className="text-sm font-medium text-gray-700">
                        EPIC Number
                      </Label>
                      <Input
                        id="epic-display"
                        type="text"
                        value={epicNumber}
                        disabled
                        className="h-12 text-lg bg-gray-50"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label htmlFor="mpin" className="text-sm font-medium text-gray-700">
                        MPIN (6-digit)
                      </Label>
                      <Input
                        id="mpin"
                        type="password"
                        placeholder="Enter your 6-digit MPIN"
                        value={mpin}
                        onChange={(e) => {
                          const value = e.target.value.replace(/\D/g, "").slice(0, 6)
                          setMpin(value)
                          if (mpinError) {
                            setMpinError("")
                          }
                          if (loginError) {
                            setLoginError("")
                          }
                        }}
                        className={`h-12 text-lg border-2 focus:border-orange-500 text-center tracking-widest ${
                          mpinError || loginError ? "border-red-500 focus:border-red-500" : "border-gray-200"
                        }`}
                        maxLength={6}
                      />
                      {mpinError && (
                        <p className="text-xs text-red-600 flex items-center space-x-1">
                          <span>⚠️</span>
                          <span>{mpinError}</span>
                        </p>
                      )}
                      {loginError && (
                        <p className="text-xs text-red-600 flex items-center space-x-1">
                          <span>⚠️</span>
                          <span>{loginError}</span>
                        </p>
                      )}
                      <p className="text-xs text-gray-500">Enter your 6-digit Mobile PIN</p>
                    </div>

                    <div className="space-y-3">
                      <Button
                        onClick={handleLogin}
                        disabled={!mpin.trim() || mpin.length !== 6 || isLoading}
                        className="w-full h-12 text-lg font-semibold bg-gradient-to-r from-orange-500 to-green-600 hover:from-orange-600 hover:to-green-700 text-white border-0"
                      >
                        {isLoading ? "Logging in..." : "Login"}
                      </Button>

                      <Button
                        onClick={resetForm}
                        variant="outline"
                        className="w-full h-12 text-lg font-semibold border-2 border-gray-300 hover:bg-gray-50 bg-transparent"
                      >
                        Back
                      </Button>
                    </div>
                  </>
                )}

                <div className="text-center pt-4 border-t border-gray-200">
                  <p className="text-xs text-gray-500">Secured by Government of India • Election Commission Approved</p>
                </div>
              </CardContent>
            </Card>
          </div>
        </div>
      </div>

      {/* Footer with Indian flag colors */}
      <div className="w-full h-2 bg-gradient-to-r from-orange-500 via-white to-green-600"></div>
    </div>
  )
}
