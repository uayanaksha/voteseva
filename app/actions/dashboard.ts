"use server"

import { dbQueries, getDatabase } from "@/lib/database"

export async function getActivePolls(userEpic: string) {
  try {
    // Get user's AC details
    const userData = dbQueries.findUserByEpic(userEpic)

    if (!userData) {
      return { polls: [], error: "User not found" }
    }

    // Get active polls for user's constituency
    const polls = dbQueries.getActivePolls(userData.ac_name, userData.ac_number)

    return { polls: polls || [], error: null }
  } catch (error) {
    console.error("Error fetching polls:", error)
    return { polls: [], error: "Failed to fetch polls" }
  }
}

export async function getCandidatesForPoll(pollId: string) {
  try {
    const candidates = dbQueries.getCandidatesForPoll(pollId)

    // Transform data to match expected format
    const formattedCandidates = candidates.map((candidate: any) => ({
      epic: candidate.epic,
      voter: { fname: candidate.fname, lname: candidate.lname },
      manifesto: { name: candidate.manifesto_name },
    }))

    return { candidates: formattedCandidates, error: null }
  } catch (error) {
    console.error("Error fetching candidates:", error)
    return { candidates: [], error: "Failed to fetch candidates" }
  }
}

export async function submitVote(pollId: string, candidateEpic: string, voterEpic: string) {
  try {
    const db = getDatabase()

    // Check if user has already voted in this poll
    const existingVote = db
      .prepare(`
      SELECT vv.voteid FROM votervotes vv
      JOIN pollvotes pv ON vv.voteid = pv.voteid
      WHERE vv.epic = ? AND pv.pollid = ?
    `)
      .get(voterEpic, pollId)

    if (existingVote) {
      return { success: false, error: "You have already voted in this poll" }
    }

    // Generate vote ID
    const voteId = crypto.randomUUID()

    // Insert vote records
    const insertPollVote = db.prepare("INSERT INTO pollvotes (pollid, voteid, candidate_epic_id) VALUES (?, ?, ?)")
    const insertVoterVote = db.prepare("INSERT INTO votervotes (epic, voteid) VALUES (?, ?)")

    insertPollVote.run(pollId, voteId, candidateEpic)
    insertVoterVote.run(voterEpic, voteId)

    return { success: true }
  } catch (error) {
    console.error("Error submitting vote:", error)
    return { success: false, error: "Failed to submit vote" }
  }
}

export async function submitVerificationRequest(epic: string, documentUrl: string) {
  try {
    const db = getDatabase()
    const requestId = crypto.randomUUID()

    const stmt = db.prepare("INSERT INTO verification_requests (request_id, epic, document_url) VALUES (?, ?, ?)")
    stmt.run(requestId, epic, documentUrl)

    return { success: true }
  } catch (error) {
    console.error("Error submitting verification:", error)
    return { success: false, error: "Failed to submit verification request" }
  }
}

export async function applyForCandidacy(epic: string, pollId: string, manifestoId: string) {
  try {
    const db = getDatabase()
    const applicationId = crypto.randomUUID()

    const stmt = db.prepare(
      "INSERT INTO candidate_applications (application_id, epic, poll_id, manifestoid) VALUES (?, ?, ?, ?)",
    )
    stmt.run(applicationId, epic, pollId, manifestoId)

    return { success: true }
  } catch (error) {
    console.error("Error applying for candidacy:", error)
    return { success: false, error: "Failed to submit application" }
  }
}

// Admin functions
export async function getAllPolls() {
  try {
    const polls = dbQueries.getAllPolls()
    return { polls: polls || [], error: null }
  } catch (error) {
    console.error("Error fetching all polls:", error)
    return { polls: [], error: "Failed to fetch polls" }
  }
}

export async function createPoll(pollData: {
  eventName: string
  description: string
  acName: string
  acNumber: string
  eventDate: string
  startTime: string
  endTime: string
  maxCandidates: number
  createdBy: string
}) {
  try {
    const db = getDatabase()
    const pollId = crypto.randomUUID()

    const stmt = db.prepare(`
      INSERT INTO poll_event 
      (pollid, candidate_id, ac_name, ac_number, event_name, description, event_date, start_time, end_time, max_candidates, created_by, status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    // For now, use a placeholder candidate_id - in a real app you'd handle this differently
    stmt.run(
      pollId,
      "placeholder",
      pollData.acName,
      pollData.acNumber,
      pollData.eventName,
      pollData.description,
      pollData.eventDate,
      pollData.startTime,
      pollData.endTime,
      pollData.maxCandidates,
      pollData.createdBy,
      "scheduled",
    )

    return { success: true }
  } catch (error) {
    console.error("Error creating poll:", error)
    return { success: false, error: "Failed to create poll" }
  }
}

export async function updatePollStatus(pollId: string, status: string) {
  try {
    const db = getDatabase()
    const stmt = db.prepare("UPDATE poll_event SET status = ? WHERE pollid = ?")
    stmt.run(status, pollId)

    return { success: true }
  } catch (error) {
    console.error("Error updating poll status:", error)
    return { success: false, error: "Failed to update poll status" }
  }
}

export async function getPendingCandidateApplications() {
  try {
    const applications = dbQueries.getPendingCandidateApplications()

    // Transform data to match expected format
    const formattedApplications = applications.map((app: any) => ({
      application_id: app.application_id,
      epic: app.epic,
      poll_id: app.poll_id,
      applied_at: app.applied_at,
      voter: { fname: app.fname, lname: app.lname, ac_name: app.ac_name, ac_number: app.ac_number },
      poll_event: { event_name: app.event_name, ac_name: app.poll_ac_name, ac_number: app.poll_ac_number },
      manifesto: { name: app.manifesto_name },
    }))

    return { applications: formattedApplications, error: null }
  } catch (error) {
    console.error("Error fetching applications:", error)
    return { applications: [], error: "Failed to fetch applications" }
  }
}

export async function reviewCandidateApplication(
  applicationId: string,
  status: "approved" | "rejected",
  reviewedBy: string,
  rejectionReason?: string,
) {
  try {
    const db = getDatabase()
    const stmt = db.prepare(`
      UPDATE candidate_applications 
      SET application_status = ?, reviewed_at = datetime('now'), reviewed_by = ?, rejection_reason = ?
      WHERE application_id = ?
    `)
    stmt.run(status, reviewedBy, rejectionReason || null, applicationId)

    return { success: true }
  } catch (error) {
    console.error("Error reviewing application:", error)
    return { success: false, error: "Failed to review application" }
  }
}

export async function getPendingVerificationRequests() {
  try {
    const requests = dbQueries.getPendingVerificationRequests()

    // Transform data to match expected format
    const formattedRequests = requests.map((req: any) => ({
      request_id: req.request_id,
      epic: req.epic,
      document_url: req.document_url,
      submitted_at: req.submitted_at,
      voter: { fname: req.fname, lname: req.lname, ac_name: req.ac_name, ac_number: req.ac_number },
    }))

    return { requests: formattedRequests, error: null }
  } catch (error) {
    console.error("Error fetching verification requests:", error)
    return { requests: [], error: "Failed to fetch requests" }
  }
}

export async function reviewVerificationRequest(
  requestId: string,
  status: "approved" | "rejected",
  reviewedBy: string,
  rejectionReason?: string,
) {
  try {
    const db = getDatabase()

    // Update verification request
    const updateRequest = db.prepare(`
      UPDATE verification_requests 
      SET request_status = ?, reviewed_at = datetime('now'), reviewed_by = ?, rejection_reason = ?
      WHERE request_id = ?
    `)
    updateRequest.run(status, reviewedBy, rejectionReason || null, requestId)

    // If approved, update voter verification status
    if (status === "approved") {
      const getEpic = db.prepare("SELECT epic FROM verification_requests WHERE request_id = ?")
      const request = getEpic.get(requestId) as { epic: string }

      if (request) {
        const updateVoter = db.prepare(`
          UPDATE voter 
          SET verification_status = 'verified', verified_at = datetime('now'), verified_by = ?
          WHERE epic = ?
        `)
        updateVoter.run(reviewedBy, request.epic)
      }
    }

    return { success: true }
  } catch (error) {
    console.error("Error reviewing verification:", error)
    return { success: false, error: "Failed to review verification" }
  }
}

export async function getVotingHistory(epic: string) {
  try {
    const history = dbQueries.getVotingHistory(epic)
    return { history, error: null }
  } catch (error) {
    console.error("Error fetching voting history:", error)
    return { history: [], error: "Failed to fetch voting history" }
  }
}

export async function getResults(){
    try {

    }
}
