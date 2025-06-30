-- Add verification status to voter table
ALTER TABLE voter ADD COLUMN IF NOT EXISTS verification_status VARCHAR(20) DEFAULT 'pending';
ALTER TABLE voter ADD COLUMN IF NOT EXISTS voter_id_document_url TEXT;
ALTER TABLE voter ADD COLUMN IF NOT EXISTS verified_at TIMESTAMP WITH TIME ZONE;
ALTER TABLE voter ADD COLUMN IF NOT EXISTS verified_by VARCHAR(10);

-- Add foreign key constraint for verified_by
ALTER TABLE voter ADD CONSTRAINT fk_verified_by 
FOREIGN KEY (verified_by) REFERENCES admin(epic) ON DELETE SET NULL;

-- Update poll_event table structure
ALTER TABLE poll_event ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'scheduled';
ALTER TABLE poll_event ADD COLUMN IF NOT EXISTS description TEXT;
ALTER TABLE poll_event ADD COLUMN IF NOT EXISTS max_candidates INTEGER DEFAULT 10;

-- Create candidate applications table
CREATE TABLE IF NOT EXISTS candidate_applications (
    application_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    epic VARCHAR(10) NOT NULL,
    poll_id UUID NOT NULL,
    manifestoid UUID NOT NULL,
    application_status VARCHAR(20) DEFAULT 'pending',
    applied_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    reviewed_by VARCHAR(10),
    rejection_reason TEXT,
    FOREIGN KEY (epic) REFERENCES voter(epic) ON DELETE CASCADE,
    FOREIGN KEY (poll_id) REFERENCES poll_event(pollid) ON DELETE CASCADE,
    FOREIGN KEY (manifestoid) REFERENCES manifesto(manifestoid) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_by) REFERENCES admin(epic) ON DELETE SET NULL,
    UNIQUE(epic, poll_id)
);

-- Create verification requests table
CREATE TABLE IF NOT EXISTS verification_requests (
    request_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    epic VARCHAR(10) NOT NULL,
    document_url TEXT NOT NULL,
    request_status VARCHAR(20) DEFAULT 'pending',
    submitted_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
    reviewed_at TIMESTAMP WITH TIME ZONE,
    reviewed_by VARCHAR(10),
    rejection_reason TEXT,
    FOREIGN KEY (epic) REFERENCES voter(epic) ON DELETE CASCADE,
    FOREIGN KEY (reviewed_by) REFERENCES admin(epic) ON DELETE SET NULL
);

-- Add indexes
CREATE INDEX IF NOT EXISTS idx_voter_verification ON voter(verification_status);
CREATE INDEX IF NOT EXISTS idx_poll_event_status ON poll_event(status);
CREATE INDEX IF NOT EXISTS idx_candidate_applications_status ON candidate_applications(application_status);
CREATE INDEX IF NOT EXISTS idx_verification_requests_status ON verification_requests(request_status);

-- Update poll_event to include more fields
ALTER TABLE poll_event ADD COLUMN IF NOT EXISTS created_by VARCHAR(10);
ALTER TABLE poll_event ADD CONSTRAINT fk_poll_created_by 
FOREIGN KEY (created_by) REFERENCES admin(epic) ON DELETE SET NULL;
