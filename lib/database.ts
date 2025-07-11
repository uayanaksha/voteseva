import Database from "better-sqlite3"
import { hashPassword } from "./auth"

let db: Database.Database | null = null

// Initialize database connection
export function getDatabase() {
  if (!db) {
    try {
      db = new Database("voteseva.db")
      db.pragma("journal_mode = WAL")
      initializeDatabase()
    } catch (error) {
      console.error("Failed to initialize database:", error)
      // Return a mock database for preview environments
      return createMockDatabase()
    }
  }
  return db
}

// Create tables and seed data
function initializeDatabase() {
  if (!db) return

  // Create tables
  db.exec(`
    -- Create VOTER table
    CREATE TABLE IF NOT EXISTS voter (
        epic TEXT PRIMARY KEY,
        fname TEXT NOT NULL,
        mname TEXT,
        lname TEXT NOT NULL,
        phnumber TEXT NOT NULL UNIQUE,
        dob DATE NOT NULL,
        email TEXT,
        hashedpin TEXT NOT NULL,
        createdat DATETIME DEFAULT CURRENT_TIMESTAMP,
        ac_name TEXT NOT NULL,
        ac_number TEXT NOT NULL,
        verification_status TEXT DEFAULT 'pending',
        voter_id_document_url TEXT,
        verified_at DATETIME,
        verified_by TEXT
    );

    -- Create MANIFESTO table
    CREATE TABLE IF NOT EXISTS manifesto (
        manifestoid TEXT PRIMARY KEY,
        name TEXT NOT NULL UNIQUE,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Create ADMIN table
    CREATE TABLE IF NOT EXISTS admin (
        epic TEXT PRIMARY KEY,
        hashedpin TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Create CANDIDATE table
    CREATE TABLE IF NOT EXISTS candidate (
        epic TEXT PRIMARY KEY,
        manifestoid TEXT NOT NULL,
        created_by_admin_id TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (manifestoid) REFERENCES manifesto(manifestoid) ON DELETE CASCADE,
        FOREIGN KEY (created_by_admin_id) REFERENCES admin(epic) ON DELETE CASCADE,
        FOREIGN KEY (epic) REFERENCES voter(epic) ON DELETE CASCADE
    );

    -- Create POLL_EVENT table
    CREATE TABLE IF NOT EXISTS poll_event (
        pollid TEXT PRIMARY KEY,
        candidate_id TEXT NOT NULL,
        ac_name TEXT NOT NULL,
        ac_number TEXT NOT NULL,
        event_name TEXT NOT NULL,
        description TEXT,
        event_date DATE NOT NULL,
        start_time DATETIME NOT NULL,
        end_time DATETIME NOT NULL,
        status TEXT DEFAULT 'scheduled',
        max_candidates INTEGER DEFAULT 10,
        created_by TEXT,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (candidate_id) REFERENCES candidate(epic) ON DELETE CASCADE,
        FOREIGN KEY (created_by) REFERENCES admin(epic) ON DELETE SET NULL
    );

    -- Create CANDIDATE_APPLICATIONS table
    CREATE TABLE IF NOT EXISTS candidate_applications (
        application_id TEXT PRIMARY KEY,
        epic TEXT NOT NULL,
        poll_id TEXT NOT NULL,
        manifestoid TEXT NOT NULL,
        application_status TEXT DEFAULT 'pending',
        applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        reviewed_at DATETIME,
        reviewed_by TEXT,
        rejection_reason TEXT,
        FOREIGN KEY (epic) REFERENCES voter(epic) ON DELETE CASCADE,
        FOREIGN KEY (poll_id) REFERENCES poll_event(pollid) ON DELETE CASCADE,
        FOREIGN KEY (manifestoid) REFERENCES manifesto(manifestoid) ON DELETE CASCADE,
        FOREIGN KEY (reviewed_by) REFERENCES admin(epic) ON DELETE SET NULL
    );

    -- Create VERIFICATION_REQUESTS table
    CREATE TABLE IF NOT EXISTS verification_requests (
        request_id TEXT PRIMARY KEY,
        epic TEXT NOT NULL,
        document_url TEXT NOT NULL,
        request_status TEXT DEFAULT 'pending',
        submitted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        reviewed_at DATETIME,
        reviewed_by TEXT,
        rejection_reason TEXT,
        FOREIGN KEY (epic) REFERENCES voter(epic) ON DELETE CASCADE,
        FOREIGN KEY (reviewed_by) REFERENCES admin(epic) ON DELETE SET NULL
    );

    -- Create VOTERVOTES table
    CREATE TABLE IF NOT EXISTS votervotes (
        epic TEXT NOT NULL,
        voteid TEXT NOT NULL,
        voted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (epic, voteid),
        FOREIGN KEY (epic) REFERENCES voter(epic) ON DELETE CASCADE
    );

    -- Create POLLVOTES table
    CREATE TABLE IF NOT EXISTS pollvotes (
        pollid TEXT NOT NULL,
        voteid TEXT NOT NULL,
        candidate_epic_id TEXT NOT NULL,
        voted_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        PRIMARY KEY (pollid, voteid),
        FOREIGN KEY (pollid) REFERENCES poll_event(pollid) ON DELETE CASCADE,
        FOREIGN KEY (candidate_epic_id) REFERENCES candidate(epic) ON DELETE CASCADE
    );

    -- Create indexes
    CREATE INDEX IF NOT EXISTS idx_voter_phnumber ON voter(phnumber);
    CREATE INDEX IF NOT EXISTS idx_voter_ac ON voter(ac_name, ac_number);
    CREATE INDEX IF NOT EXISTS idx_candidate_manifesto ON candidate(manifestoid);
    CREATE INDEX IF NOT EXISTS idx_poll_event_ac ON poll_event(ac_name, ac_number);
    CREATE INDEX IF NOT EXISTS idx_pollvotes_candidate ON pollvotes(candidate_epic_id);
    CREATE INDEX IF NOT EXISTS idx_votervotes_epic ON votervotes(epic);
    CREATE INDEX IF NOT EXISTS idx_voter_verification ON voter(verification_status);
    CREATE INDEX IF NOT EXISTS idx_poll_event_status ON poll_event(status);
    CREATE INDEX IF NOT EXISTS idx_candidate_applications_status ON candidate_applications(application_status);
    CREATE INDEX IF NOT EXISTS idx_verification_requests_status ON verification_requests(request_status);
  `)

  // Seed initial data
  seedDatabase()
}

async function seedDatabase() {
  if (!db) return

  try {
    // Check if data already exists
    const manifestoCount = db.prepare("SELECT COUNT(*) as count FROM manifesto").get() as { count: number }
    if (manifestoCount.count > 0) return // Already seeded

    // Insert sample manifesto data
    const insertManifesto = db.prepare("INSERT OR IGNORE INTO manifesto (manifestoid, name) VALUES (?, ?)")
    const manifestos = [
      ["mani-1", "Economic Development"],
      ["mani-2", "Education Reform"],
      ["mani-3", "Healthcare Improvement"],
      ["mani-4", "Infrastructure Development"],
      ["mani-5", "Environmental Protection"],
      ["mani-6", "Social Justice"],
      ["mani-7", "Digital India Initiative"],
      ["mani-8", "Rural Development"],
    ]

    manifestos.forEach(([id, name]) => {
      insertManifesto.run(id, name)
    })

    // Insert sample admin data (password: admin123)
    const hashedAdminPin = await hashPassword("121212")
    const insertAdmin = db.prepare("INSERT OR IGNORE INTO admin (epic, hashedpin) VALUES (?, ?)")
    insertAdmin.run("ADM1234567", hashedAdminPin)
    insertAdmin.run("ADM2345678", hashedAdminPin)

    // Insert sample voter data (password: voter123)
    const hashedVoterPin = await hashPassword("121212")
    const insertVoter = db.prepare(`
      INSERT OR IGNORE INTO voter 
      (epic, fname, mname, lname, phnumber, dob, email, hashedpin, ac_name, ac_number, verification_status) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    const voters = [
      [
        "ABC1234567",
        "Rajesh",
        "Kumar",
        "Sharma",
        "9876543210",
        "1990-05-15",
        "rajesh@example.com",
        hashedVoterPin,
        "Delhi Cantonment",
        "001",
        "verified",
      ],
      [
        "ABC2345678",
        "Priya",
        "Devi",
        "Singh",
        "9876543211",
        "1985-08-22",
        "priya@example.com",
        hashedVoterPin,
        "New Delhi",
        "002",
        "verified",
      ],
      [
        "XYZ1234567",
        "Amit",
        "Raj",
        "Patel",
        "9876543212",
        "1992-12-10",
        "amit@example.com",
        hashedVoterPin,
        "South Delhi",
        "003",
        "pending",
      ],
    ]

    voters.forEach(([epic, fname, mname, lname, phone, dob, email, pin, acName, acNumber, status]) => {
      insertVoter.run(epic, fname, mname, lname, phone, dob, email, pin, acName, acNumber, status)
    })

    // Insert sample candidate data
    const insertCandidate = db.prepare(
      "INSERT OR IGNORE INTO candidate (epic, manifestoid, created_by_admin_id) VALUES (?, ?, ?)",
    )
    insertCandidate.run("ABC1234567", "mani-1", "ADM1234567")
    insertCandidate.run("ABC2345678", "mani-2", "ADM1234567")

    // Insert sample poll events
    const insertPoll = db.prepare(`
      INSERT OR IGNORE INTO poll_event 
      (pollid, candidate_id, ac_name, ac_number, event_name, description, event_date, start_time, end_time, status, max_candidates, created_by) 
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)

    const tomorrow = new Date()
    tomorrow.setDate(tomorrow.getDate() + 1)
    const tomorrowStr = tomorrow.toISOString().split("T")[0]

    const startTime = new Date(tomorrow)
    startTime.setHours(9, 0, 0, 0)

    const endTime = new Date(tomorrow)
    endTime.setHours(17, 0, 0, 0)

    insertPoll.run(
      "poll-1",
      "ABC1234567",
      "Delhi Cantonment",
      "001",
      "Local Assembly Election 2024",
      "Annual local assembly election for Delhi Cantonment constituency",
      tomorrowStr,
      startTime.toISOString(),
      endTime.toISOString(),
      "scheduled",
      5,
      "ADM1234567",
    )

    insertPoll.run(
      "poll-2",
      "ABC2345678",
      "New Delhi",
      "002",
      "Municipal Council Election",
      "Municipal council election for New Delhi constituency",
      tomorrowStr,
      startTime.toISOString(),
      endTime.toISOString(),
      "active",
      3,
      "ADM1234567",
    )

    console.log("✅ Database seeded successfully")
  } catch (error) {
    console.error("Error seeding database:", error)
  }
}

// Mock database for environments where better-sqlite3 isn't available
function createMockDatabase() {
  console.warn("🔔 Using mock database - data will not persist")

  return {
    prepare: (sql: string) => ({
      run: (...args: any[]) => ({ changes: 1, lastInsertRowid: 1 }),
      get: (...args: any[]) => null,
      all: (...args: any[]) => [],
    }),
    exec: (sql: string) => {},
    pragma: (pragma: string) => {},
    close: () => {},
  }
}

// Utility functions for common queries
export const dbQueries = {
  // User queries
  findUserByEpic: (epic: string) => {
    const db = getDatabase()
    return db.prepare("SELECT * FROM voter WHERE epic = ?").get(epic)
  },

  findAdminByEpic: (epic: string) => {
    const db = getDatabase()
    return db.prepare("SELECT * FROM admin WHERE epic = ?").get(epic)
  },

  createUser: (userData: any) => {
    const db = getDatabase()
    const stmt = db.prepare(`
      INSERT INTO voter (epic, fname, mname, lname, phnumber, dob, email, hashedpin, ac_name, ac_number, verification_status)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `)
    return stmt.run(
      userData.epic,
      userData.firstName,
      userData.middleName || null,
      userData.lastName,
      userData.phone,
      userData.dob,
      userData.email || null,
      userData.hashedpin,
      userData.acName,
      userData.acNumber,
      "pending",
    )
  },

  // Poll queries
  getActivePolls: (acName: string, acNumber: string) => {
    const db = getDatabase()
    return db
      .prepare(`
      SELECT * FROM poll_event 
      WHERE ac_name = ? AND ac_number = ? AND status IN ('active', 'scheduled')
      ORDER BY event_date ASC
    `)
      .all(acName, acNumber)
  },

  getAllPolls: () => {
    const db = getDatabase()
    return db.prepare("SELECT * FROM poll_event ORDER BY created_at DESC").all()
  },

  // Manifesto queries
  getAllManifestos: () => {
    const db = getDatabase()
    return db.prepare("SELECT * FROM manifesto ORDER BY name").all()
  },

  // Candidate queries
  getCandidatesForPoll: (pollId: string) => {
    const db = getDatabase()
    return db
      .prepare(`
      SELECT ca.epic, v.fname, v.lname, m.name as manifesto_name
      FROM candidate_applications ca
      JOIN voter v ON ca.epic = v.epic
      JOIN manifesto m ON ca.manifestoid = m.manifestoid
      WHERE ca.poll_id = ? AND ca.application_status = 'approved'
    `)
      .all(pollId)
  },

  :quotes``// Verification queries
  getPendingVerificationRequests: () => {
    const db = getDatabase()
    return db
      .prepare(`
      SELECT vr.*, v.fname, v.lname, v.ac_name, v.ac_number
      FROM verification_requests vr
      JOIN voter v ON vr.epic = v.epic
      WHERE vr.request_status = 'pending'
      ORDER BY vr.submitted_at ASC
    `)
      .all()
  },

  // Application queries
  getPendingCandidateApplications: () => {
    const db = getDatabase()
    return db
      .prepare(`
      SELECT ca.*, v.fname, v.lname, v.ac_name, v.ac_number, 
             pe.event_name, pe.ac_name as poll_ac_name, pe.ac_number as poll_ac_number,
             m.name as manifesto_name
      FROM candidate_applications ca
      JOIN voter v ON ca.epic = v.epic
      JOIN poll_event pe ON ca.poll_id = pe.pollid
      JOIN manifesto m ON ca.manifestoid = m.manifestoid
      WHERE ca.application_status = 'pending'
      ORDER BY ca.applied_at ASC
    `)
      .all()
  },

  // Get all results
  getResults: () => {
      const db = getDatabase()
      return db.prepare(`
            SELECT * from 

                        `).all()
  },

  // Voting history for a user
  getVotingHistory: (epic: string) => {
    const db = getDatabase()
    return db.prepare(`
      SELECT vv.voted_at, pe.event_name, pe.description, pe.event_date, pe.start_time, pe.end_time, pe.ac_name, pe.ac_number,
             c.epic as candidate_epic, v.fname as candidate_fname, v.lname as candidate_lname, m.name as manifesto_name
      FROM votervotes vv
      JOIN pollvotes pv ON vv.voteid = pv.voteid
      JOIN poll_event pe ON pv.pollid = pe.pollid
      JOIN candidate c ON pv.candidate_epic_id = c.epic
      JOIN voter v ON c.epic = v.epic
      JOIN manifesto m ON c.manifestoid = m.manifestoid
      WHERE vv.epic = ?
      ORDER BY vv.voted_at DESC
    `).all(epic)
  },
}
