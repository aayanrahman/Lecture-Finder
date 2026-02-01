-- Lecture Radar - Initial Schema
-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- ============================================
-- COURSES TABLE
-- ============================================
CREATE TABLE courses (
    course_id TEXT PRIMARY KEY,
    term_code TEXT NOT NULL,
    subject TEXT NOT NULL,
    catalog_number TEXT NOT NULL,
    title TEXT NOT NULL,
    description TEXT,
    faculty TEXT,
    raw JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(term_code, subject, catalog_number)
);

-- ============================================
-- MEETINGS TABLE
-- ============================================
CREATE TABLE meetings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    term_code TEXT NOT NULL,
    course_id TEXT NOT NULL REFERENCES courses(course_id) ON DELETE CASCADE,
    component TEXT NOT NULL,
    section TEXT,
    start_date DATE NOT NULL,
    end_date DATE NOT NULL,
    day_pattern TEXT NOT NULL,
    week_pattern TEXT DEFAULT 'WEEKLY',
    time_start TIME NOT NULL,
    time_end TIME NOT NULL,
    location_name TEXT,
    location_raw TEXT,
    building TEXT,
    room TEXT,
    capacity INTEGER DEFAULT 0,
    enrolled INTEGER DEFAULT 0,
    instructor TEXT,
    raw JSONB,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    CONSTRAINT valid_time CHECK (time_end > time_start),
    CONSTRAINT valid_dates CHECK (end_date >= start_date)
);

-- ============================================
-- USERS TABLE
-- ============================================
CREATE TABLE users (
    user_id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    handle TEXT UNIQUE,
    email TEXT,
    avatar_url TEXT,
    total_xp INTEGER DEFAULT 0,
    current_streak INTEGER DEFAULT 0,
    longest_streak INTEGER DEFAULT 0,
    last_checkin_date DATE,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- TARGETS TABLE (Weekly Goals)
-- ============================================
CREATE TABLE targets (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    week_start DATE NOT NULL,
    goal_lectures INTEGER DEFAULT 3,
    goal_new_subjects INTEGER DEFAULT 1,
    goal_buildings INTEGER DEFAULT 2,
    completed_lectures INTEGER DEFAULT 0,
    completed_new_subjects INTEGER DEFAULT 0,
    completed_buildings INTEGER DEFAULT 0,
    created_at TIMESTAMPTZ DEFAULT NOW(),
    updated_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id, week_start)
);

-- ============================================
-- CHECKINS TABLE
-- ============================================
CREATE TABLE checkins (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    meeting_id UUID NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
    checked_in_at TIMESTAMPTZ DEFAULT NOW(),
    xp_awarded INTEGER NOT NULL DEFAULT 0,
    xp_breakdown JSONB,
    location_lat REAL,
    location_lng REAL,
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id, meeting_id, (checked_in_at::DATE))
);

-- ============================================
-- HIDDEN MEETINGS TABLE
-- ============================================
CREATE TABLE hidden_meetings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    meeting_id UUID NOT NULL REFERENCES meetings(id) ON DELETE CASCADE,
    reason TEXT,
    created_at TIMESTAMPTZ DEFAULT NOW(),

    UNIQUE(user_id, meeting_id)
);

-- ============================================
-- BADGES TABLE
-- ============================================
CREATE TABLE badges (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    badge_type TEXT NOT NULL,
    earned_at TIMESTAMPTZ DEFAULT NOW(),
    metadata JSONB,

    UNIQUE(user_id, badge_type)
);

-- ============================================
-- USER SUBJECTS TABLE
-- ============================================
CREATE TABLE user_subjects (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    subject TEXT NOT NULL,
    first_visited_at TIMESTAMPTZ DEFAULT NOW(),
    visit_count INTEGER DEFAULT 1,

    UNIQUE(user_id, subject)
);

-- ============================================
-- USER BUILDINGS TABLE
-- ============================================
CREATE TABLE user_buildings (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    user_id UUID NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
    building TEXT NOT NULL,
    first_visited_at TIMESTAMPTZ DEFAULT NOW(),
    visit_count INTEGER DEFAULT 1,

    UNIQUE(user_id, building)
);

-- ============================================
-- INGESTION LOG TABLE
-- ============================================
CREATE TABLE ingestion_log (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    term_code TEXT NOT NULL,
    started_at TIMESTAMPTZ DEFAULT NOW(),
    completed_at TIMESTAMPTZ,
    courses_processed INTEGER DEFAULT 0,
    meetings_processed INTEGER DEFAULT 0,
    status TEXT DEFAULT 'running',
    error_message TEXT,
    metadata JSONB
);
