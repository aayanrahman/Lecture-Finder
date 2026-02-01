-- Lecture Radar - Row Level Security Policies

-- Enable RLS on all tables
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE targets ENABLE ROW LEVEL SECURITY;
ALTER TABLE checkins ENABLE ROW LEVEL SECURITY;
ALTER TABLE hidden_meetings ENABLE ROW LEVEL SECURITY;
ALTER TABLE badges ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_subjects ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_buildings ENABLE ROW LEVEL SECURITY;
ALTER TABLE ingestion_log ENABLE ROW LEVEL SECURITY;

-- ============================================
-- COURSES: Public read, service role write
-- ============================================
CREATE POLICY "Courses are publicly readable"
    ON courses FOR SELECT
    TO authenticated, anon
    USING (true);

CREATE POLICY "Only service role can modify courses"
    ON courses FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- MEETINGS: Public read, service role write
-- ============================================
CREATE POLICY "Meetings are publicly readable"
    ON meetings FOR SELECT
    TO authenticated, anon
    USING (true);

CREATE POLICY "Only service role can modify meetings"
    ON meetings FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- USERS: Users can read/update own profile
-- ============================================
CREATE POLICY "Users can view own profile"
    ON users FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can update own profile"
    ON users FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can insert own profile"
    ON users FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Public can view basic user info for leaderboard"
    ON users FOR SELECT
    TO anon
    USING (true);

-- ============================================
-- TARGETS: Users manage own targets
-- ============================================
CREATE POLICY "Users can view own targets"
    ON targets FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own targets"
    ON targets FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can update own targets"
    ON targets FOR UPDATE
    TO authenticated
    USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- ============================================
-- CHECKINS: Users manage own check-ins
-- ============================================
CREATE POLICY "Users can view own checkins"
    ON checkins FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can create own checkins"
    ON checkins FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

-- ============================================
-- HIDDEN MEETINGS: Users manage own hidden
-- ============================================
CREATE POLICY "Users can view own hidden meetings"
    ON hidden_meetings FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Users can hide meetings"
    ON hidden_meetings FOR INSERT
    TO authenticated
    WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can unhide meetings"
    ON hidden_meetings FOR DELETE
    TO authenticated
    USING (auth.uid() = user_id);

-- ============================================
-- BADGES: Users view own badges
-- ============================================
CREATE POLICY "Users can view own badges"
    ON badges FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Service role manages badges"
    ON badges FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- USER_SUBJECTS: Users view own, service writes
-- ============================================
CREATE POLICY "Users can view own subjects"
    ON user_subjects FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Service role manages user_subjects"
    ON user_subjects FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- USER_BUILDINGS: Users view own, service writes
-- ============================================
CREATE POLICY "Users can view own buildings"
    ON user_buildings FOR SELECT
    TO authenticated
    USING (auth.uid() = user_id);

CREATE POLICY "Service role manages user_buildings"
    ON user_buildings FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);

-- ============================================
-- INGESTION_LOG: Service role only
-- ============================================
CREATE POLICY "Only service role can access ingestion_log"
    ON ingestion_log FOR ALL
    TO service_role
    USING (true)
    WITH CHECK (true);
