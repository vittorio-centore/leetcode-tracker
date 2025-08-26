-- Enable necessary extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pg_cron";

-- Users table
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  email TEXT UNIQUE NOT NULL,
  timezone TEXT DEFAULT 'UTC',
  preferred_reminder_hour INTEGER DEFAULT 9,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Problems table (public LeetCode problems)
CREATE TABLE problems (
  id TEXT PRIMARY KEY, -- LeetCode problem ID (e.g., "560")
  title TEXT NOT NULL,
  url TEXT NOT NULL,
  difficulty TEXT CHECK (difficulty IN ('Easy', 'Medium', 'Hard')),
  tags TEXT[] DEFAULT '{}',
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- User problems (user's relationship with problems)
CREATE TABLE user_problems (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  problem_id TEXT REFERENCES problems(id) ON DELETE CASCADE,
  status TEXT CHECK (status IN ('todo', 'solved', 'review')) DEFAULT 'todo',
  last_solved_at TIMESTAMP WITH TIME ZONE,
  interval_days INTEGER DEFAULT 1,
  ease_factor DECIMAL(3,2) DEFAULT 2.3,
  next_review_at TIMESTAMP WITH TIME ZONE,
  notes TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  UNIQUE(user_id, problem_id)
);

-- Events table for analytics
CREATE TABLE events (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  problem_id TEXT REFERENCES problems(id) ON DELETE CASCADE,
  event_type TEXT CHECK (event_type IN ('solve', 'review', 'skip')),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Indexes for performance
CREATE INDEX idx_user_problems_user_id ON user_problems(user_id);
CREATE INDEX idx_user_problems_next_review ON user_problems(next_review_at);
CREATE INDEX idx_user_problems_status ON user_problems(status);
CREATE INDEX idx_events_user_id ON events(user_id);
CREATE INDEX idx_events_created_at ON events(created_at);

-- Row Level Security
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_problems ENABLE ROW LEVEL SECURITY;
ALTER TABLE events ENABLE ROW LEVEL SECURITY;

-- RLS Policies
CREATE POLICY "Users can view own profile" ON users
  FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON users
  FOR UPDATE USING (auth.uid() = id);

CREATE POLICY "Problems are public" ON problems
  FOR SELECT USING (true);

CREATE POLICY "User problems are private" ON user_problems
  FOR ALL USING (auth.uid() = user_id);

CREATE POLICY "Events are private" ON events
  FOR ALL USING (auth.uid() = user_id);

-- Functions
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ language 'plpgsql';

-- Triggers
CREATE TRIGGER update_users_updated_at BEFORE UPDATE ON users
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_user_problems_updated_at BEFORE UPDATE ON user_problems
  FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Spaced repetition function
CREATE OR REPLACE FUNCTION calculate_next_review(
  p_interval_days INTEGER,
  p_ease_factor DECIMAL,
  p_difficulty_rating INTEGER -- 1=Again, 2=Hard, 3=Good, 4=Easy
)
RETURNS TABLE(new_interval INTEGER, new_ease DECIMAL) AS $$
BEGIN
  CASE p_difficulty_rating
    WHEN 1 THEN -- Again
      RETURN QUERY SELECT 1, GREATEST(1.3, p_ease_factor - 0.2);
    WHEN 2 THEN -- Hard
      RETURN QUERY SELECT CEIL(p_interval_days * 1.2), p_ease_factor;
    WHEN 3 THEN -- Good
      RETURN QUERY SELECT CEIL(p_interval_days * p_ease_factor), p_ease_factor;
    WHEN 4 THEN -- Easy
      RETURN QUERY SELECT CEIL(p_interval_days * (p_ease_factor + 0.15)), p_ease_factor + 0.05;
    ELSE
      RETURN QUERY SELECT p_interval_days, p_ease_factor;
  END CASE;
END;
$$ LANGUAGE plpgsql; 