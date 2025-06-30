-- Insert sample manifesto data
INSERT INTO manifesto (name) VALUES 
    ('Economic Development'),
    ('Education Reform'),
    ('Healthcare Improvement'),
    ('Infrastructure Development'),
    ('Environmental Protection'),
    ('Social Justice'),
    ('Digital India Initiative'),
    ('Rural Development')
ON CONFLICT (name) DO NOTHING;

-- Insert sample admin data (password: admin123 - hashed)
INSERT INTO admin (epic, hashedpin) VALUES 
    ('ADM1234567', '$2b$10$rQZ8kHWf5r.Oc6Y5FtCdKOX8YvS4N2M1L3P9Q7R6T8U4V0W2X5Y9Z'),
    ('ADM2345678', '$2b$10$rQZ8kHWf5r.Oc6Y5FtCdKOX8YvS4N2M1L3P9Q7R6T8U4V0W2X5Y9Z')
ON CONFLICT (epic) DO NOTHING;

-- Insert sample voter data
INSERT INTO voter (epic, fname, mname, lname, phnumber, dob, email, hashedpin, ac_name, ac_number) VALUES 
    ('ABC1234567', 'Rajesh', 'Kumar', 'Sharma', '9876543210', '1990-05-15', 'rajesh@example.com', '$2b$10$rQZ8kHWf5r.Oc6Y5FtCdKOX8YvS4N2M1L3P9Q7R6T8U4V0W2X5Y9Z', 'Delhi Cantonment', '001'),
    ('ABC2345678', 'Priya', 'Devi', 'Singh', '9876543211', '1985-08-22', 'priya@example.com', '$2b$10$rQZ8kHWf5r.Oc6Y5FtCdKOX8YvS4N2M1L3P9Q7R6T8U4V0W2X5Y9Z', 'New Delhi', '002'),
    ('XYZ1234567', 'Amit', 'Raj', 'Patel', '9876543212', '1992-12-10', 'amit@example.com', '$2b$10$rQZ8kHWf5r.Oc6Y5FtCdKOX8YvS4N2M1L3P9Q7R6T8U4V0W2X5Y9Z', 'South Delhi', '003')
ON CONFLICT (epic) DO NOTHING;

-- Insert sample candidate data
INSERT INTO candidate (epic, manifestoid, created_by_admin_id) 
SELECT 
    v.epic, 
    m.manifestoid, 
    'ADM1234567'
FROM voter v
CROSS JOIN manifesto m
WHERE v.epic IN ('ABC1234567', 'ABC2345678')
AND m.name IN ('Economic Development', 'Education Reform')
ON CONFLICT (epic) DO NOTHING;
