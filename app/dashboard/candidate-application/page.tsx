"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Calendar, MapPin } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { getActivePolls, applyForCandidacy } from "../../actions/dashboard"

interface Poll {
  pollid: string
  event_name: string
  description: string
  ac_name: string
  ac_number: string
  event_date: string
  start_time: string
  end_time: string
  status: string
  max_candidates: number
}

interface Manifesto {
  manifestoid: string
  name: string
}

// Mock manifestos for now - in a real app these would come from the database
const mockManifestos: Manifesto[] = [
  { manifestoid: "mani-1", name: "Economic Development" },
  { manifestoid: "mani-2", name: "Education Reform" },
  { manifestoid: "mani-3", name: "Healthcare Improvement" },
  { manifestoid: "mani-4", name: "Infrastructure Development" },
  { manifestoid: "mani-5", name: "Environmental Protection" },
  { manifestoid: "mani-6", name: "Social Justice" },
  { manifestoid: "mani-7", name: "Digital India Initiative" },
  { manifestoid: "mani-8", name: "Rural Development" },
]

export default function CandidateApplicationPage() {
  const [user, setUser] = useState<any | null>(null)
  const [polls, setPolls] = useState<Poll[]>([])
  const [manifestos, setManifestos] = useState<Manifesto[]>(mockManifestos)
  const [selectedPoll, setSelectedPoll] = useState("")
  const [selectedManifesto, setSelectedManifesto] = useState("")
  const [loading, setLoading] = useState(true)
  const [applying, setApplying] = useState(false)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      window.location.href = "/"
      return
    }

    const parsedUser = JSON.parse(userData)
    setUser(parsedUser)
    loadData(parsedUser)
  }, [])

  const loadData = async (userData: any) => {
    setLoading(true)
    try {
      // Load polls for user's constituency
      const pollsResult = await getActivePolls(userData.epic)
      if (!pollsResult.error) {
        // Filter for scheduled polls (upcoming events)
        const upcomingPolls = pollsResult.polls.filter((poll) => poll.status === "scheduled")
        setPolls(upcomingPolls)
      }
    } catch (error) {
      console.error("Error loading data:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleApply = async () => {
    if (!user || !selectedPoll || !selectedManifesto) {
      alert("Please select both a polling event and manifesto")
      return
    }

    if (user.verificationStatus !== "verified") {
      alert("You must be verified to apply as a candidate")
      return
    }

    setApplying(true)
    try {
      const result = await applyForCandidacy(user.epic, selectedPoll, selectedManifesto)
      if (result.success) {
        alert("Application submitted successfully! You will be notified once reviewed.")
        setSelectedPoll("")
        setSelectedManifesto("")
      } else {
        alert(result.error || "Failed to submit application")
      }
    } catch (error) {
      console.error("Error submitting application:", error)
      alert("Failed to submit application")
    } finally {
      setApplying(false)
    }
  }

  if (!user) {
    return <div>Loading...</div>
  }

  const selectedPollData = polls.find((p) => p.pollid === selectedPoll)

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">Candidate Application</h2>
          <p className="text-gray-600">Apply to become a candidate in upcoming polling events for your constituency.</p>
        </div>

        {/* Verification Status Alert */}
        {user.verificationStatus !== "verified" && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <p className="text-yellow-800">
                  <strong>Verification Required:</strong> You must complete identity verification before applying as a
                  candidate.
                  <a href="/dashboard/verification" className="ml-2 text-yellow-600 underline">
                    Complete verification →
                  </a>
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {loading ? (
          <div className="text-center py-8">
            <p className="text-gray-600">Loading application form...</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Application Form */}
            <Card>
              <CardHeader>
                <CardTitle>Submit Application</CardTitle>
                <CardDescription>
                  Select a polling event and your political manifesto to apply as a candidate.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Polling Event</label>
                  <Select value={selectedPoll} onValueChange={setSelectedPoll}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Choose an upcoming polling event" />
                    </SelectTrigger>
                    <SelectContent>
                      {polls.length === 0 ? (
                        <SelectItem value="none" disabled>
                          No upcoming polls in your constituency
                        </SelectItem>
                      ) : (
                        polls.map((poll) => (
                          <SelectItem key={poll.pollid} value={poll.pollid}>
                            {poll.event_name} - {new Date(poll.event_date).toLocaleDateString()}
                          </SelectItem>
                        ))
                      )}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <label className="text-sm font-medium">Select Manifesto</label>
                  <Select value={selectedManifesto} onValueChange={setSelectedManifesto}>
                    <SelectTrigger className="h-12">
                      <SelectValue placeholder="Choose your political manifesto" />
                    </SelectTrigger>
                    <SelectContent>
                      {manifestos.map((manifesto) => (
                        <SelectItem key={manifesto.manifestoid} value={manifesto.manifestoid}>
                          {manifesto.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <Button
                  onClick={handleApply}
                  disabled={!selectedPoll || !selectedManifesto || applying || user.verificationStatus !== "verified"}
                  className="w-full h-12 bg-gradient-to-r from-orange-500 to-green-600 hover:from-orange-600 hover:to-green-700"
                >
                  {applying ? "Submitting Application..." : "Submit Application"}
                </Button>

                <div className="text-sm text-gray-600 space-y-2">
                  <p>
                    <strong>Requirements:</strong>
                  </p>
                  <ul className="list-disc list-inside space-y-1 ml-4">
                    <li>Must be a verified voter</li>
                    <li>Must be registered in the same constituency as the polling event</li>
                    <li>Can only apply for one manifesto per polling event</li>
                    <li>Application subject to admin approval</li>
                  </ul>
                </div>
              </CardContent>
            </Card>

            {/* Selected Poll Details */}
            {selectedPollData && (
              <Card>
                <CardHeader>
                  <CardTitle>Selected Polling Event</CardTitle>
                  <CardDescription>Details of the event you're applying for</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div>
                    <h3 className="font-semibold text-lg">{selectedPollData.event_name}</h3>
                    <p className="text-gray-600">{selectedPollData.description}</p>
                  </div>

                  <div className="grid grid-cols-1 gap-3 text-sm">
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span>
                        {selectedPollData.ac_name} ({selectedPollData.ac_number})
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span>{new Date(selectedPollData.event_date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <span>Max {selectedPollData.max_candidates} candidates</span>
                    </div>
                  </div>

                  <div className="p-3 bg-blue-50 rounded-lg">
                    <p className="text-sm text-blue-800">
                      <strong>Voting Period:</strong>
                      <br />
                      {new Date(selectedPollData.start_time).toLocaleString()} to{" "}
                      {new Date(selectedPollData.end_time).toLocaleString()}
                    </p>
                  </div>

                  <Badge className="bg-blue-100 text-blue-800">{selectedPollData.status}</Badge>
                </CardContent>
              </Card>
            )}
          </div>
        )}

        {/* Application Process */}
        <Card>
          <CardHeader>
            <CardTitle>Application Process</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-medium">
                  1
                </div>
                <div>
                  <h4 className="font-medium">Submit Application</h4>
                  <p className="text-sm text-gray-600">
                    Choose a polling event and manifesto, then submit your application
                  </p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-orange-100 text-orange-600 rounded-full flex items-center justify-center text-sm font-medium">
                  2
                </div>
                <div>
                  <h4 className="font-medium">Admin Review</h4>
                  <p className="text-sm text-gray-600">Administrators will review your application and eligibility</p>
                </div>
              </div>
              <div className="flex items-start space-x-3">
                <div className="w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-medium">
                  3
                </div>
                <div>
                  <h4 className="font-medium">Approval & Campaign</h4>
                  <p className="text-sm text-gray-600">
                    Once approved, you'll be listed as a candidate for the polling event
                  </p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
}
