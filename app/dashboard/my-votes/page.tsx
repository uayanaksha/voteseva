"use client"

import { useEffect, useState } from "react"
import { DashboardLayout } from "@/components/dashboard-layout"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { getVotingHistory } from "../../actions/dashboard"

interface HistoryItem {
  voted_at: string
  event_name: string
  description: string
  event_date: string
  start_time: string
  end_time: string
  ac_name: string
  ac_number: string
  candidate_epic: string
  candidate_fname: string
  candidate_lname: string
  manifesto_name: string
}

export default function MyVotesPage() {
  const [user, setUser] = useState<any | null>(null)
  const [history, setHistory] = useState<HistoryItem[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const userData = localStorage.getItem("user")
    if (!userData) {
      window.location.href = "/"
      return
    }
    const parsedUser = JSON.parse(userData)
    if (parsedUser.role !== "voter") {
      window.location.href = "/dashboard"
      return
    }
    setUser(parsedUser)
    loadHistory(parsedUser.epic)
  }, [])

  const loadHistory = async (epic: string) => {
    setLoading(true)
    try {
      const result = await getVotingHistory(epic)
      if (!result.error) {
        setHistory(result.history as HistoryItem[])
      }
    } finally {
      setLoading(false)
    }
  }

  if (!user) return <div>Loading...</div>

  return (
    <DashboardLayout user={user}>
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold text-gray-800">My Voting History</h2>
          <p className="text-gray-600">See all the polling events you have participated in.</p>
        </div>
        <Card>
          <CardHeader>
            <CardTitle>Voting History</CardTitle>
            <CardDescription>Your past votes are listed below. Each entry is anonymous and secure.</CardDescription>
          </CardHeader>
          <CardContent>
            {loading ? (
              <div className="text-center py-8 text-gray-500">Loading...</div>
            ) : history.length === 0 ? (
              <div className="text-center py-8 text-gray-500">No voting history found.</div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Event</TableHead>
                    <TableHead>Date</TableHead>
                    <TableHead>Candidate</TableHead>
                    <TableHead>Manifesto</TableHead>
                    <TableHead>Voted At</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {history.map((item, idx) => (
                    <TableRow key={idx}>
                      <TableCell>
                        <div className="font-semibold">{item.event_name}</div>
                        <div className="text-xs text-gray-500">{item.ac_name} ({item.ac_number})</div>
                      </TableCell>
                      <TableCell>{new Date(item.event_date).toLocaleDateString()}</TableCell>
                      <TableCell>
                        {item.candidate_fname} {item.candidate_lname}
                        <div className="text-xs text-gray-500">EPIC: {item.candidate_epic}</div>
                      </TableCell>
                      <TableCell>{item.manifesto_name}</TableCell>
                      <TableCell>{new Date(item.voted_at).toLocaleString()}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  )
} 
