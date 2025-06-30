"use client"

import type React from "react"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Upload, FileText, CheckCircle, Clock, XCircle } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { submitVerificationRequest } from "../../actions/dashboard"

interface User {
  epic: string
  name: string
  role: "voter" | "admin"
  verificationStatus?: string
}

export default function VerificationPage() {
  const [user, setUser] = useState<User | null>(null)
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [uploading, setUploading] = useState(false)
  const [uploadProgress, setUploadProgress] = useState(0)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      window.location.href = "/"
      return
    }

    const parsedUser = JSON.parse(userData)
    setUser(parsedUser)
  }, [])

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      // Validate file type
      if (file.type !== "application/pdf") {
        alert("Please select a PDF file")
        return
      }

      // Validate file size (max 5MB)
      if (file.size > 5 * 1024 * 1024) {
        alert("File size must be less than 5MB")
        return
      }

      setSelectedFile(file)
    }
  }

  const handleUpload = async () => {
    if (!selectedFile || !user) return

    setUploading(true)
    setUploadProgress(0)

    try {
      // Simulate file upload progress
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => {
          if (prev >= 90) {
            clearInterval(progressInterval)
            return 90
          }
          return prev + 10
        })
      }, 200)

      // Convert file to base64 for demo purposes
      // In production, you would upload to a proper file storage service
      const reader = new FileReader()
      reader.onload = async () => {
        const base64 = reader.result as string

        // Submit verification request
        const result = await submitVerificationRequest(user.epic, base64)

        clearInterval(progressInterval)
        setUploadProgress(100)

        if (result.success) {
          alert("Verification request submitted successfully! You will be notified once reviewed.")
          setSelectedFile(null)
          // Update user verification status to pending
          const updatedUser = { ...user, verificationStatus: "pending" }
          setUser(updatedUser)
          localStorage.setItem("user", JSON.stringify(updatedUser))
        } else {
          alert(result.error || "Failed to submit verification request")
        }
      }

      reader.readAsDataURL(selectedFile)
    } catch (error) {
      console.error("Upload error:", error)
      alert("Failed to upload document")
    } finally {
      setUploading(false)
      setUploadProgress(0)
    }
  }

  const getStatusIcon = (status?: string) => {
    switch (status) {
      case "verified":
        return <CheckCircle className="h-6 w-6 text-green-600" />
      case "pending":
        return <Clock className="h-6 w-6 text-yellow-600" />
      case "rejected":
        return <XCircle className="h-6 w-6 text-red-600" />
      default:
        return <FileText className="h-6 w-6 text-gray-400" />
    }
  }

  const getStatusMessage = (status?: string) => {
    switch (status) {
      case "verified":
        return {
          title: "Verification Complete",
          message: "Your identity has been verified. You can now participate in voting.",
          color: "text-green-800 bg-green-50 border-green-200",
        }
      case "pending":
        return {
          title: "Verification Pending",
          message: "Your verification request is being reviewed by our administrators.",
          color: "text-yellow-800 bg-yellow-50 border-yellow-200",
        }
      case "rejected":
        return {
          title: "Verification Rejected",
          message: "Your verification request was rejected. Please upload a clear, valid voter ID document.",
          color: "text-red-800 bg-red-50 border-red-200",
        }
      default:
        return {
          title: "Verification Required",
          message: "Please upload your voter ID card to verify your identity.",
          color: "text-blue-800 bg-blue-50 border-blue-200",
        }
    }
  }

  if (!user) {
    return <div>Loading...</div>
  }

  const statusInfo = getStatusMessage(user.verificationStatus)

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Identity Verification</h2>
          <p className="text-gray-600">Upload your voter ID card to verify your identity and participate in voting.</p>
        </div>

        {/* Status Card */}
        <Card className={`border ${statusInfo.color}`}>
          <CardContent className="pt-6">
            <div className="flex items-center space-x-4">
              {getStatusIcon(user.verificationStatus)}
              <div>
                <h3 className="font-semibold">{statusInfo.title}</h3>
                <p className="text-sm">{statusInfo.message}</p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Upload Form */}
        {user.verificationStatus !== "verified" && (
          <Card>
            <CardHeader>
              <CardTitle>Upload Voter ID Document</CardTitle>
              <CardDescription>
                Please upload a clear PDF copy of your voter ID card. The document should be readable and contain all
                necessary information.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="document">Voter ID Document (PDF only)</Label>
                <Input
                  id="document"
                  type="file"
                  accept=".pdf"
                  onChange={handleFileSelect}
                  disabled={uploading}
                  className="h-12"
                />
                <p className="text-xs text-gray-500">Maximum file size: 5MB. Only PDF files are accepted.</p>
              </div>

              {selectedFile && (
                <div className="p-4 bg-gray-50 rounded-lg">
                  <div className="flex items-center space-x-3">
                    <FileText className="h-8 w-8 text-red-600" />
                    <div>
                      <p className="font-medium">{selectedFile.name}</p>
                      <p className="text-sm text-gray-600">{(selectedFile.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                  </div>
                </div>
              )}

              {uploading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-sm">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-gradient-to-r from-orange-500 to-green-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    ></div>
                  </div>
                </div>
              )}

              <Button
                onClick={handleUpload}
                disabled={!selectedFile || uploading}
                className="w-full h-12 bg-gradient-to-r from-orange-500 to-green-600 hover:from-orange-600 hover:to-green-700"
              >
                <Upload className="h-4 w-4 mr-2" />
                {uploading ? "Uploading..." : "Submit for Verification"}
              </Button>

              <div className="text-sm text-gray-600 space-y-2">
                <p>
                  <strong>Requirements:</strong>
                </p>
                <ul className="list-disc list-inside space-y-1 ml-4">
                  <li>Document must be a clear, readable PDF</li>
                  <li>All text and details should be visible</li>
                  <li>EPIC number should match your registered number</li>
                  <li>Document should not be expired</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Instructions */}
        <Card>
          <CardHeader>
            <CardTitle>Verification Process</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-medium">
                  1
                </div>
                <div>
                  <h4 className="font-medium">Upload Document</h4>
                  <p className="text-sm text-gray-600">Upload a clear PDF copy of your voter ID card</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-medium">
                  2
                </div>
                <div>
                  <h4 className="font-medium">Admin Review</h4>
                  <p className="text-sm text-gray-600">
                    Our administrators will review your document within 24-48 hours
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-medium">
                  3
                </div>
                <div>
                  <h4 className="font-medium">Verification Complete</h4>
                  <p className="text-sm text-gray-600">Once approved, you can participate in all voting activities</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
