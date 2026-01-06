-- EduNotes Database Schema for Supabase

-- Users table
CREATE TABLE IF NOT EXISTS users (
  id TEXT PRIMARY KEY,
  email TEXT UNIQUE NOT NULL,
  phone TEXT,
  full_name TEXT,
  password_hash TEXT, -- Nullable since Supabase handles auth
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student', 'admin')),
  purchased_content_ids JSONB DEFAULT '[]'::jsonb,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Content table
CREATE TABLE IF NOT EXISTS content (
  id TEXT PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT,
  grade INTEGER NOT NULL CHECK (grade IN (9, 10)),
  subject TEXT NOT NULL CHECK (subject IN ('Mathematics', 'Science', 'English', 'Hindi', 'Marathi', 'Konkani', 'Urdu', 'Social Science')),
  section TEXT CHECK (section IN ('Textbook', 'Supplementary', 'Grammar', 'History', 'Geography')),
  chapter TEXT,
  content_type TEXT NOT NULL DEFAULT 'notes' CHECK (content_type IN ('notes', 'answer_key', 'bundle')),
  price DECIMAL(10,2) NOT NULL,
  file_url TEXT NOT NULL,
  thumbnail_url TEXT,
  is_published BOOLEAN DEFAULT true,
  purchase_count INTEGER DEFAULT 0,
  uploaded_by TEXT REFERENCES users(id),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Transactions table
CREATE TABLE IF NOT EXISTS transactions (
  id TEXT PRIMARY KEY,
  user_id TEXT REFERENCES users(id) NOT NULL,
  content_id TEXT REFERENCES content(id) NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  status TEXT NOT NULL DEFAULT 'pending' CHECK (status IN ('pending', 'completed', 'failed', 'refunded')),
  payment_method TEXT,
  transaction_date TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);
CREATE INDEX IF NOT EXISTS idx_content_subject_grade ON content(subject, grade);
CREATE INDEX IF NOT EXISTS idx_content_uploaded_by ON content(uploaded_by);
CREATE INDEX IF NOT EXISTS idx_transactions_user_id ON transactions(user_id);
CREATE INDEX IF NOT EXISTS idx_transactions_content_id ON transactions(content_id);

-- Enable Row Level Security (RLS)
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE content ENABLE ROW LEVEL SECURITY;
ALTER TABLE transactions ENABLE ROW LEVEL SECURITY;

-- RLS Policies (adjust as needed for your security requirements)
-- For now, allowing authenticated users to read their own data
-- You'll need to configure these based on your app's requirements

-- Users can read their own data
CREATE POLICY "Users can view own data" ON users
  FOR SELECT USING (auth.uid()::text = id);

-- Admins can do everything
CREATE POLICY "Admins can manage all users" ON users
  FOR ALL USING (
    EXISTS (
      SELECT 1 FROM users
      WHERE id = auth.uid()::text AND role = 'admin'
    )
  );

-- Similar policies for content and transactions...
-- (You'll need to define these based on your business logic)
