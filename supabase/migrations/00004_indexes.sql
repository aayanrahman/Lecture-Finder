-- Lecture Radar - Performance Indexes

-- ============================================
-- MEETINGS INDEXES
-- ============================================

-- Index for schedule-based queries (happening now, starting soon)
CREATE INDEX idx_meetings_schedule
    ON meetings (term_code, start_date, end_date, day_pattern, time_start, time_end);

-- Index for time-based queries
CREATE INDEX idx_meetings_times
    ON meetings (time_start, time_end);

-- Index for filtering by component
CREATE INDEX idx_meetings_component
    ON meetings (component);

-- Index for course lookups
CREATE INDEX idx_meetings_course
    ON meetings (course_id);

-- Index for building-based queries
CREATE INDEX idx_meetings_building
    ON meetings (building) WHERE building IS NOT NULL;

-- ============================================
-- COURSES INDEXES
-- ============================================

-- Index for subject filtering
CREATE INDEX idx_courses_subject
    ON courses (subject);

-- Index for term lookups
CREATE INDEX idx_courses_term
    ON courses (term_code);

-- Full text search on course titles
CREATE INDEX idx_courses_title_fts
    ON courses USING GIN (to_tsvector('english', title));

-- ============================================
-- CHECKINS INDEXES
-- ============================================

-- Index for user's check-in history
CREATE INDEX idx_checkins_user_date
    ON checkins (user_id, checked_in_at DESC);

-- Index for preventing duplicates
CREATE INDEX idx_checkins_user_meeting_date
    ON checkins (user_id, meeting_id, (checked_in_at::DATE));

-- ============================================
-- TARGETS INDEXES
-- ============================================

-- Index for current week lookup
CREATE INDEX idx_targets_user_week
    ON targets (user_id, week_start DESC);

-- ============================================
-- HIDDEN MEETINGS INDEXES
-- ============================================

-- Index for filtering hidden meetings
CREATE INDEX idx_hidden_user_meeting
    ON hidden_meetings (user_id, meeting_id);

-- ============================================
-- USER TRACKING INDEXES
-- ============================================

CREATE INDEX idx_user_subjects_lookup
    ON user_subjects (user_id, subject);

CREATE INDEX idx_user_buildings_lookup
    ON user_buildings (user_id, building);

-- ============================================
-- BADGES INDEXES
-- ============================================

CREATE INDEX idx_badges_user
    ON badges (user_id, badge_type);
