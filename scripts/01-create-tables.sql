-- Create VOTER table
CREATE TABLE IF NOT EXISTS voter (
    epic VARCHAR(10) PRIMARY KEY,
    fname VARCHAR(100) NOT NULL,
    mname VARCHAR(100),
    lname VARCHAR(100) NOT NULL,
    phnumber VARCHAR(10) NOT NULL UNIQUE,
    dob DATE NOT NULL,
    email VARCHAR(255),
    hashedpin VARCHAR(255) NOT NULL,
    createdat TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    ac_name VARCHAR(255) NOT NULL,
    ac_number VARCHAR(10) NOT NULL,
    CONSTRAINT epic_format CHECK (epic ~ '^[A-Z]{3}[0-9]{7}$'),
    CONSTRAINT phone_format CHECK (phnumber ~ '^[6-9][0-9]{9}$'),
    CONSTRAINT age_check CHECK (EXTRACT(YEAR FROM AGE(dob)) >= 18)
);

-- Create MANIFESTO table
CREATE TABLE IF NOT EXISTS manifesto (
    manifestoid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name VARCHAR(255) NOT NULL UNIQUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create ADMIN table
CREATE TABLE IF NOT EXISTS admin (
    epic VARCHAR(10) PRIMARY KEY,
    hashedpin VARCHAR(255) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT admin_epic_format CHECK (epic ~ '^[A-Z]{3}[0-9]{7}$')
);

-- Create CANDIDATE table
CREATE TABLE IF NOT EXISTS candidate (
    epic VARCHAR(10) PRIMARY KEY,
    manifestoid UUID NOT NULL,
    created_by_admin_id VARCHAR(10) NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    CONSTRAINT candidate_epic_format CHECK (epic ~ '^[A-Z]{3}[0-9]{7}$'),
    FOREIGN KEY (manifestoid) REFERENCES manifesto(manifestoid) ON DELETE CASCADE,
    FOREIGN KEY (created_by_admin_id) REFERENCES admin(epic) ON DELETE CASCADE,
    FOREIGN KEY (epic) REFERENCES voter(epic) ON DELETE CASCADE
);

-- Create EVENT table (renamed from EVENT to avoid SQL keyword conflicts)
CREATE TABLE IF NOT EXISTS poll_event (
    pollid UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    candidate_id VARCHAR(10) NOT NULL,
    ac_name VARCHAR(255) NOT NULL,
    ac_number VARCHAR(10) NOT NULL,
    event_name VARCHAR(255) NOT NULL,
    event_date DATE NOT NULL,
    start_time TIMESTAMP WITH TIME ZONE NOT NULL,
    end_time TIMESTAMP WITH TIME ZONE NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    FOREIGN KEY (candidate_id) REFERENCES candidate(epic) ON DELETE CASCADE
);

-- Create VOTERVOTES table
CREATE TABLE IF NOT EXISTS votervotes (
    epic VARCHAR(10) NOT NULL,
    voteid UUID NOT NULL,
    voted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (epic, voteid),
    FOREIGN KEY (epic) REFERENCES voter(epic) ON DELETE CASCADE
);

-- Create POLLVOTES table
CREATE TABLE IF NOT EXISTS pollvotes (
    pollid UUID NOT NULL,
    voteid UUID NOT NULL,
    candidate_epic_id VARCHAR(10) NOT NULL,
    voted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    PRIMARY KEY (pollid, voteid),
    FOREIGN KEY (pollid) REFERENCES poll_event(pollid) ON DELETE CASCADE,
    FOREIGN KEY (candidate_epic_id) REFERENCES candidate(epic) ON DELETE CASCADE
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_voter_phnumber ON voter(phnumber);
CREATE INDEX IF NOT EXISTS idx_voter_ac ON voter(ac_name, ac_number);
CREATE INDEX IF NOT EXISTS idx_candidate_manifesto ON candidate(manifestoid);
CREATE INDEX IF NOT EXISTS idx_poll_event_ac ON poll_event(ac_name, ac_number);
CREATE INDEX IF NOT EXISTS idx_pollvotes_candidate ON pollvotes(candidate_epic_id);
CREATE INDEX IF NOT EXISTS idx_votervotes_epic ON votervotes(epic);
