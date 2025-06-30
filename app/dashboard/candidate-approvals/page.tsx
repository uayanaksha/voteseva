"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { LucideUser, Calendar, MapPin, FileText } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { getPendingCandidateApplications, reviewCandidateApplication } from "../../actions/dashboard"

interface User {
  epic: string
  name: string
  role: "voter" | "admin"
  verificationStatus?: string
}

interface Application {
  application_id: string
  epic: string
  poll_id: string
  applied_at: string
  voter: { fname: string; lname: string; ac_name: string; ac_number: string }
  poll_event: { event_name: string; ac_name: string; ac_number: string }
  manifesto: { name: string }
}

export default function CandidateApprovalsPage() {
  const [user, setUser] = useState<User | null>(null)
  const [applications, setApplications] = useState<Application[]>([])
  const [loading, setLoading] = useState(true)
  const [reviewing, setReviewing] = useState<string | null>(null)
  const [rejectionReason, setRejectionReason] = useState("")
  const [showRejectionModal, setShowRejectionModal] = useState<string | null>(null)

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
    loadApplications()
  }, [])

  const loadApplications = async () => {
    setLoading(true)
    try {
      const result = await getPendingCandidateApplications()
      if (result.error) {
        console.error("Error loading applications:", result.error)
      } else {
        setApplications(result.applications)
      }
    } catch (error) {
      console.error("Error loading applications:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleApprove = async (applicationId: string) => {
    if (!user) return

    setReviewing(applicationId)
    try {
      const result = await reviewCandidateApplication(applicationId, "approved", user.epic)
      if (result.success) {
        alert("Application approved successfully!")
        loadApplications()
      } else {
        alert(result.error || "Failed to approve application")
      }
    } catch (error) {
      console.error("Error approving application:", error)
      alert("Failed to approve application")
    } finally {
      setReviewing(null)
    }
  }

  const handleReject = async (applicationId: string) => {
    if (!user || !rejectionReason.trim()) {
      alert("Please provide a reason for rejection")
      return
    }

    setReviewing(applicationId)
    try {
      const result = await reviewCandidateApplication(applicationId, "rejected", user.epic, rejectionReason)
      if (result.success) {
        alert("Application rejected successfully!")
        setShowRejectionModal(null)
        setRejectionReason("")
        loadApplications()
      } else {
        alert(result.error || "Failed to reject application")
      }
    } catch (error) {
      console.error("Error rejecting application:", error)
      alert("Failed to reject application")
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
          <h2 className="text-2xl font-bold text-gray-800">Candidate Applications</h2>
          <p className="text-gray-600">Review and approve candidate applications for polling events.</p>
        </div>

        {loading ? (
          <div className="text-center py-8">
            <p className="text-gray-600">Loading applications...</p>
          </div>
        ) : applications.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-600">No pending candidate applications found.</p>
            </CardContent>
          </Card>
        ) : (
          <div className="space-y-4">
            {applications.map((application) => (
              <Card key={application.application_id} className="bg-white/80 backdrop-blur-sm">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">
                      {application.voter.fname} {application.voter.lname}
                    </CardTitle>
                    <Badge className="bg-yellow-100 text-yellow-800">Pending Review</Badge>
                  </div>
                  <CardDescription>Application for {application.poll_event.event_name}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <LucideUser className="h-4 w-4 text-gray-500" />
                      <span>EPIC: {application.epic}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span>
                        {application.voter.ac_name} ({application.voter.ac_number})
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span>Applied: {new Date(application.applied_at).toLocaleDateString()}</span>
                    </div>
                  </div>

                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <FileText className="h-4 w-4 text-gray-500" />
                      <span className="font-medium">Manifesto</span>
                    </div>
                    <p className="text-sm text-gray-700">{application.manifesto.name}</p>
                  </div>

                  <div className="p-3 bg-blue-50 rounded-lg">
                    <div className="flex items-center space-x-2 mb-2">
                      <Calendar className="h-4 w-4 text-blue-500" />
                      <span className="font-medium">Polling Event</span>
                    </div>
                    <p className="text-sm text-gray-700">
                      {application.poll_event.event_name} - {application.poll_event.ac_name} (
                      {application.poll_event.ac_number})
                    </p>
                  </div>

                  <div className="flex space-x-2 pt-4 border-t">
                    <Button
                      onClick={() => handleApprove(application.application_id)}
                      disabled={reviewing === application.application_id}
                      className="bg-green-600 hover:bg-green-700"
                    >
                      {reviewing === application.application_id ? "Approving..." : "Approve"}
                    </Button>
                    <Button
                      onClick={() => setShowRejectionModal(application.application_id)}
                      disabled={reviewing === application.application_id}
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

        {/* Rejection Modal */}
        {showRejectionModal && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-md">
              <CardHeader>
                <CardTitle>Reject Application</CardTitle>
                <CardDescription>Please provide a reason for rejecting this candidate application.</CardDescription>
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
                    {reviewing === showRejectionModal ? "Rejecting..." : "Reject Application"}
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
