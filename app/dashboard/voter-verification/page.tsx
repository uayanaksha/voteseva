"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { LucideUser, Calendar, MapPin, FileText, ExternalLink } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { getPendingVerificationRequests, reviewVerificationRequest } from "../../actions/dashboard"

interface User {
  epic: string
  name: string
  role: "voter" | "admin"
  verificationStatus?: string
}

interface VerificationRequest {
  request_id: string
  epic: string
  document_url: string
  submitted_at: string
  voter: { fname: string; lname: string; ac_name: string; ac_number: string }
}

export default function VoterVerificationPage() {
  const [user, setUser] = useState<User | null>(null)
  const [requests, setRequests] = useState<VerificationRequest[]>([])
  const [loading, setLoading] = useState(true)
  const [reviewing, setReviewing] = useState<string | null>(null)
  const [rejectionReason, setRejectionReason] = useState("")
  const [showRejectionModal, setShowRejectionModal] = useState<string | null>(null)
  const [viewingDocument, setViewingDocument] = useState<string | null>(null)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      window.location.href = "/"
      return
    }

    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== "admin") {
      window.location.href = "/dashboard"
      return
    }

    setUser(parsedUser)
    loadRequests()
  }, [])

  const loadRequests = async () => {
    setLoading(true)
    try {
      const result = await getPendingVerificationRequests()
      if (result.error) {
        console.error("Error loading requests:", result.error)
      } else {
        setRequests(result.requests)
      }
    } catch (error) {
      console.error("Error loading requests:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (requestId: string) => {
    if (!user) return

    setReviewing(requestId)
    try {
      const result = await reviewVerificationRequest(requestId, "approved", user.epic)
      if (result.success) {
        alert("Verification approved successfully!")
        loadRequests()
      } else {
        alert(result.error || "Failed to approve verification")
      }
    } catch (error) {
      console.error("Error approving verification:", error)
      alert("Failed to approve verification")
    } finally {
      setReviewing(null)
    }
  }

  const handleReject = async (requestId: string) => {
    if (!user || !rejectionReason.trim()) {
      alert("Please provide a reason for rejection")
      return
    }

    setReviewing(requestId)
    try {
      const result = await reviewVerificationRequest(requestId, "rejected", user.epic, rejectionReason)
      if (result.success) {
        alert("Verification rejected successfully!")
        setShowRejectionModal(null)
        setRejectionReason("")
        loadRequests()
      } else {
        alert(result.error || "Failed to reject verification")
      }
    } catch (error) {
      console.error("Error rejecting verification:", error)
      alert("Failed to reject verification")
    } finally {
      setReviewing(null)
    }
  }

  if (!user) {
    return <div>Loading...</div>
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Voter Verification</h2>
          <p className="text-gray-600">Review and approve voter identity verification requests.</p>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <p className="text-gray-600">Loading verification requests...</p>
          </div>
        ) : requests.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-600">No pending verification requests found.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {requests.map((request) => (
              <Card key={request.request_id} className="bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {request.voter.fname} {request.voter.lname}
                    </CardTitle>
                    <Badge className="bg-yellow-100 text-yellow-800">Pending Review</Badge>
                  </div>
                  <CardDescription>Identity verification request</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <LucideUser className="h-4 w-4 text-gray-500" />
                      <span>EPIC: {request.epic}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span>
                        {request.voter.ac_name} ({request.voter.ac_number})
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span>Submitted: {new Date(request.submitted_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-2">
                        <FileText className="h-4 w-4 text-gray-500" />
                        <span className="font-medium">Voter ID Document</span>
                      </div>
                      <Button onClick={() => setViewingDocument(request.document_url)} variant="outline" size="sm">
                        <ExternalLink className="h-4 w-4 mr-2" />
                        View Document
                      </Button>
                    </div>
                  </div>

                  <div className="flex space-x-2 pt-4 border-t">
                    <Button
                      onClick={() => handleApprove(request.request_id)}
                      disabled={reviewing === request.request_id}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {reviewing === request.request_id ? "Approving..." : "Approve"}
                    </Button>
                    <Button
                      onClick={() => setShowRejectionModal(request.request_id)}
                      disabled={reviewing === request.request_id}
                      variant="destructive"
                    >
                      Reject
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Document Viewer Modal */}
        {viewingDocument && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-4xl max-h-[90vh] overflow-hidden">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Voter ID Document</CardTitle>
                  <Button onClick={() => setViewingDocument(null)} variant="outline" size="sm">
                    Close
                  </Button>
                </div>
              </CardHeader>
              <CardContent className="p-0">
                <div className="h-[70vh] bg-gray-100 flex items-center justify-center">
                  <div className="text-center space-y-4">
                    <FileText className="h-16 w-16 text-gray-400 mx-auto" />
                    <p className="text-gray-600">Document Preview</p>
                    <p className="text-sm text-gray-500">
                      In a production environment, this would display the uploaded PDF document
                    </p>
                    <Button
                      onClick={() => window.open(viewingDocument, "_blank")}
                      className="bg-gradient-to-r from-orange-500 to-green-600 hover:from-orange-600 hover:to-green-700"
                    >
                      <ExternalLink className="h-4 w-4 mr-2" />
                      Open in New Tab
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* Rejection Modal */}
        {showRejectionModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Reject Verification</CardTitle>
                <CardDescription>Please provide a reason for rejecting this verification request.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <label htmlFor="rejection-reason" className="text-sm font-medium">
                    Rejection Reason
                  </label>
                  <Textarea
                    id="rejection-reason"
                    placeholder="Enter the reason for rejection..."
                    value={rejectionReason}
                    onChange={(e) => setRejectionReason(e.target.value)}
                    rows={4}
                  />
                </div>

                <div className="flex justify-end space-x-2">
                  <Button
                    onClick={() => {
                      setShowRejectionModal(null)
                      setRejectionReason("")
                    }}
                    variant="outline"
                  >
                    Cancel
                  </Button>
                  <Button
                    onClick={() => handleReject(showRejectionModal)}
                    disabled={!rejectionReason.trim() || reviewing === showRejectionModal}
                    variant="destructive"
                  >
                    {reviewing === showRejectionModal ? "Rejecting..." : "Reject Request"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </DashboardLayout>
  )
}
