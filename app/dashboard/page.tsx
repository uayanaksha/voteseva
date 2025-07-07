"use client"

import { useState, useEffect } from "react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Calendar, Clock, MapPin, Users, VoteIcon } from "lucide-react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { getActivePolls, getCandidatesForPoll, submitVote, getAllPolls, updatePollStatus, createPoll } from "../actions/dashboard"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { useToast } from "@/components/ui/use-toast"

interface User {
  epic: string
  name: string
  role: "voter" | "admin"
  verificationStatus?: string
}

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

interface Candidate {
  epic: string
  voter: { fname: string; lname: string }
  manifesto: { name: string }
}

export default function Dashboard() {
  const [user, setUser] = useState<User | null>(null)
  const [polls, setPolls] = useState<Poll[]>([])
  const [selectedPoll, setSelectedPoll] = useState<Poll | null>(null)
  const [candidates, setCandidates] = useState<Candidate[]>([])
  const [loading, setLoading] = useState(true)
  const [voting, setVoting] = useState(false)
  const [showCreatePoll, setShowCreatePoll] = useState(false)
  const [creating, setCreating] = useState(false)
  const { toast } = useToast()
  const [pollForm, setPollForm] = useState({
    eventName: "",
    description: "",
    acName: "",
    acNumber: "",
    eventDate: "",
    startTime: "",
    endTime: "",
    maxCandidates: 5,
  })

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      window.location.href = "/"
      return
    }

    const parsedUser = JSON.parse(userData)
    setUser(parsedUser)
    loadPolls(parsedUser)
  }, [])

  const loadPolls = async (userData: User) => {
    setLoading(true)
    try {
      let result
      if (userData.role === "admin") {
        result = await getAllPolls()
      } else {
        result = await getActivePolls(userData.epic)
      }

      if (result.error) {
        console.error("Error loading polls:", result.error)
      } else {
        setPolls(Array.isArray(result.polls) ? result.polls as Poll[] : [])
      }
    } catch (error) {
      console.error("Error loading polls:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleViewCandidates = async (poll: Poll) => {
    setSelectedPoll(poll)
    try {
      const result = await getCandidatesForPoll(poll.pollid)
      if (result.error) {
        console.error("Error loading candidates:", result.error)
      } else {
        setCandidates(result.candidates)
      }
    } catch (error) {
      console.error("Error loading candidates:", error)
    }
  }

  const handleVote = async (candidateEpic: string) => {
    if (!user || !selectedPoll) return

    setVoting(true)
    try {
      const result = await submitVote(selectedPoll.pollid, candidateEpic, user.epic)
      if (result.success) {
        alert("Vote submitted successfully!")
        setSelectedPoll(null)
        setCandidates([])
      } else {
        alert(result.error || "Failed to submit vote")
      }
    } catch (error) {
      console.error("Error submitting vote:", error)
      alert("Failed to submit vote")
    } finally {
      setVoting(false)
    }
  }

  const handlePollStatusChange = async (pollId: string, newStatus: string) => {
    if (!user) return;
    try {
      const result = await updatePollStatus(pollId, newStatus)
      if (result.success) {
        loadPolls(user)
        alert(`Poll status updated to ${newStatus}`)
      } else {
        alert(result.error || "Failed to update poll status")
      }
    } catch (error) {
      console.error("Error updating poll status:", error)
      alert("Failed to update poll status")
    }
  }

  const handleCreatePoll = async () => {
    if (!user) return;
    setCreating(true)
    try {
      const result = await createPoll({
        ...pollForm,
        createdBy: user.epic,
      })
      if (result.success) {
        toast({ title: "Poll created successfully!" })
        setShowCreatePoll(false)
        setPollForm({ eventName: "", description: "", acName: "", acNumber: "", eventDate: "", startTime: "", endTime: "", maxCandidates: 5 })
        loadPolls(user)
      } else {
        toast({ title: "Failed to create poll", description: result.error, variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Failed to create poll", description: "Unexpected error", variant: "destructive" })
    } finally {
      setCreating(false)
    }
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active":
        return "bg-green-100 text-green-800"
      case "scheduled":
        return "bg-blue-100 text-blue-800"
      case "completed":
        return "bg-gray-100 text-gray-800"
      default:
        return "bg-gray-100 text-gray-800"
    }
  }

  if (!user) {
    return <div>Loading...</div>
  }

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-2xl font-bold text-gray-800">
              {user.role === "admin" ? "Polling Events Management" : "Active Polling Events"}
            </h2>
            <p className="text-gray-600">
              {user.role === "admin"
                ? "Manage and monitor all polling events"
                : "Vote in active polls for your constituency"}
            </p>
          </div>
          {user.role === "admin" && (
            <Button className="bg-gradient-to-r from-orange-500 to-green-600 text-white" onClick={() => setShowCreatePoll(true)}>
              + Create Poll Event
            </Button>
          )}
        </div>

        {/* Verification Status Alert for Voters */}
        {user.role === "voter" && user.verificationStatus !== "verified" && (
          <Card className="border-yellow-200 bg-yellow-50">
            <CardContent className="pt-6">
              <div className="flex items-center space-x-2">
                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                <p className="text-yellow-800">
                  <strong>Verification Required:</strong> You need to verify your identity to participate in voting.
                  <a href="/dashboard/verification" className="ml-2 text-yellow-600 underline">
                    Complete verification →
                  </a>
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Polls List */}
        {loading ? (
          <div className="text-center py-8">
            <p className="text-gray-600">Loading polling events...</p>
          </div>
        ) : polls.length === 0 ? (
          <Card>
            <CardContent className="text-center py-8">
              <p className="text-gray-600">
                {user.role === "admin"
                  ? "No polling events found. Create a new event to get started."
                  : "No active polling events in your constituency."}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {polls.map((poll) => (
              <Card key={poll.pollid} className="bg-white/80 backdrop-blur-sm hover:shadow-lg transition-shadow">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{poll.event_name}</CardTitle>
                    <Badge className={getStatusColor(poll.status)}>{poll.status}</Badge>
                  </div>
                  <CardDescription>{poll.description}</CardDescription>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-2 gap-4 text-sm">
                    <div className="flex items-center space-x-2">
                      <MapPin className="h-4 w-4 text-gray-500" />
                      <span>
                        {poll.ac_name} ({poll.ac_number})
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Calendar className="h-4 w-4 text-gray-500" />
                      <span>{new Date(poll.event_date).toLocaleDateString()}</span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Clock className="h-4 w-4 text-gray-500" />
                      <span>
                        {new Date(poll.start_time).toLocaleTimeString()} -{" "}
                        {new Date(poll.end_time).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="flex items-center space-x-2">
                      <Users className="h-4 w-4 text-gray-500" />
                      <span>Max {poll.max_candidates} candidates</span>
                    </div>
                  </div>

                  <div className="flex space-x-2">
                    {user.role === "voter" ? (
                      <>
                        <Button
                          onClick={() => handleViewCandidates(poll)}
                          variant="outline"
                          size="sm"
                          disabled={poll.status !== "active" || user.verificationStatus !== "verified"}
                        >
                          <VoteIcon className="h-4 w-4 mr-2" />
                          {poll.status === "active" ? "Vote Now" : "View Details"}
                        </Button>
                      </>
                    ) : (
                      <div className="flex space-x-2">
                        {poll.status === "scheduled" && (
                          <Button
                            onClick={() => handlePollStatusChange(poll.pollid, "active")}
                            size="sm"
                            className="bg-green-600 hover:bg-green-700"
                          >
                            Start Poll
                          </Button>
                        )}
                        {poll.status === "active" && (
                          <Button
                            onClick={() => handlePollStatusChange(poll.pollid, "completed")}
                            size="sm"
                            variant="destructive"
                          >
                            Stop Poll
                          </Button>
                        )}
                        <Button onClick={() => handleViewCandidates(poll)} variant="outline" size="sm">
                          View Candidates
                        </Button>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Voting Modal */}
        {selectedPoll && (
          <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
            <Card className="w-full max-w-2xl max-h-[80vh] overflow-y-auto">
              <CardHeader>
                <CardTitle>Vote in {selectedPoll.event_name}</CardTitle>
                <CardDescription>Select your preferred candidate. Your vote is anonymous and secure.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {candidates.length === 0 ? (
                  <p className="text-center text-gray-600 py-8">No candidates found for this poll.</p>
                ) : (
                  <div className="space-y-3">
                    {candidates.map((candidate) => (
                      <div
                        key={candidate.epic}
                        className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                      >
                        <div>
                          <h4 className="font-medium">
                            {candidate.voter.fname} {candidate.voter.lname}
                          </h4>
                          <p className="text-sm text-gray-600">
                            {candidate.manifesto.name} • EPIC: {candidate.epic}
                          </p>
                        </div>
                        {user.role === "voter" && selectedPoll.status === "active" && (
                          <Button
                            onClick={() => handleVote(candidate.epic)}
                            disabled={voting}
                            className="bg-gradient-to-r from-orange-500 to-green-600 hover:from-orange-600 hover:to-green-700"
                          >
                            {voting ? "Voting..." : "Vote"}
                          </Button>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex justify-end space-x-2 pt-4 border-t">
                  <Button
                    onClick={() => {
                      setSelectedPoll(null)
                      setCandidates([])
                    }}
                    variant="outline"
                  >
                    Close
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {showCreatePoll && (
          <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
            <Card className="w-full max-w-lg bg-white/90 backdrop-blur-md">
              <CardHeader>
                <CardTitle>Create New Polling Event</CardTitle>
                <CardDescription>Fill in the details to schedule a new polling event.</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label>Event Name</Label>
                    <Input value={pollForm.eventName} onChange={e => setPollForm(f => ({ ...f, eventName: e.target.value }))} />
                  </div>
                  <div>
                    <Label>AC Name</Label>
                    <Input value={pollForm.acName} onChange={e => setPollForm(f => ({ ...f, acName: e.target.value }))} />
                  </div>
                  <div>
                    <Label>AC Number</Label>
                    <Input value={pollForm.acNumber} onChange={e => setPollForm(f => ({ ...f, acNumber: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Event Date</Label>
                    <Input type="date" value={pollForm.eventDate} onChange={e => setPollForm(f => ({ ...f, eventDate: e.target.value }))} />
                  </div>
                  <div>
                    <Label>Start Time</Label>
                    <Input type="time" value={pollForm.startTime} onChange={e => setPollForm(f => ({ ...f, startTime: e.target.value }))} />
                  </div>
                  <div>
                    <Label>End Time</Label>
                    <Input type="time" value={pollForm.endTime} onChange={e => setPollForm(f => ({ ...f, endTime: e.target.value }))} />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Description</Label>
                    <Input value={pollForm.description} onChange={e => setPollForm(f => ({ ...f, description: e.target.value }))} />
                  </div>
                  <div className="md:col-span-2">
                    <Label>Max Candidates</Label>
                    <Input type="number" min={1} max={50} value={pollForm.maxCandidates} onChange={e => setPollForm(f => ({ ...f, maxCandidates: Number(e.target.value) }))} />
                  </div>
                </div>
                <div className="flex justify-end space-x-2 pt-4 border-t">
                  <Button variant="outline" onClick={() => setShowCreatePoll(false)} disabled={creating}>Cancel</Button>
                  <Button className="bg-gradient-to-r from-orange-500 to-green-600 text-white" onClick={handleCreatePoll} disabled={creating}>
                    {creating ? "Creating..." : "Create Poll"}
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
