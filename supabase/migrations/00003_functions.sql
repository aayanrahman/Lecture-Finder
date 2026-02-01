-- Lecture Radar - Database Functions

-- ============================================
-- Function: Get current week's Monday
-- ============================================
CREATE OR REPLACE FUNCTION get_week_start(d DATE DEFAULT CURRENT_DATE)
RETURNS DATE AS $$
BEGIN
    RETURN d - EXTRACT(ISODOW FROM d)::INTEGER + 1;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================
-- Function: Check if day pattern matches current day
-- ============================================
CREATE OR REPLACE FUNCTION day_pattern_matches(
    pattern TEXT,
    check_dow INTEGER  -- 1=Mon, 2=Tue, 3=Wed, 4=Thu, 5=Fri
)
RETURNS BOOLEAN AS $$
BEGIN
    RETURN CASE pattern
        WHEN 'M' THEN check_dow = 1
        WHEN 'T' THEN check_dow = 2
        WHEN 'W' THEN check_dow = 3
        WHEN 'Th' THEN check_dow = 4
        WHEN 'R' THEN check_dow = 4  -- R is also Thursday
        WHEN 'F' THEN check_dow = 5
        WHEN 'MW' THEN check_dow IN (1, 3)
        WHEN 'MWF' THEN check_dow IN (1, 3, 5)
        WHEN 'TTh' THEN check_dow IN (2, 4)
        WHEN 'TR' THEN check_dow IN (2, 4)
        WHEN 'MTWThF' THEN check_dow IN (1, 2, 3, 4, 5)
        WHEN 'MTWRF' THEN check_dow IN (1, 2, 3, 4, 5)
        ELSE FALSE
    END;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================
-- Function: Calculate seat likelihood score
-- ============================================
CREATE OR REPLACE FUNCTION seat_likelihood(
    capacity INTEGER,
    enrolled INTEGER
)
RETURNS REAL AS $$
DECLARE
    available INTEGER;
BEGIN
    IF capacity IS NULL OR capacity = 0 THEN
        RETURN 0.5; -- Unknown
    END IF;

    available := GREATEST(0, capacity - COALESCE(enrolled, 0));
    RETURN LEAST(1.0, available::REAL / capacity::REAL);
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- ============================================
-- Function: Calculate XP for a check-in
-- ============================================
CREATE OR REPLACE FUNCTION calculate_checkin_xp(
    p_user_id UUID,
    p_meeting_id UUID
)
RETURNS JSONB AS $$
DECLARE
    v_base_xp INTEGER := 25;
    v_new_subject_xp INTEGER := 0;
    v_new_building_xp INTEGER := 0;
    v_streak_xp INTEGER := 0;
    v_total_xp INTEGER;
    v_subject TEXT;
    v_building TEXT;
    v_user_streak INTEGER;
    v_subject_exists BOOLEAN;
    v_building_exists BOOLEAN;
BEGIN
    -- Get meeting details
    SELECT c.subject, m.building
    INTO v_subject, v_building
    FROM meetings m
    JOIN courses c ON m.course_id = c.course_id
    WHERE m.id = p_meeting_id;

    -- Check if subject is new this week
    SELECT EXISTS(
        SELECT 1 FROM user_subjects us
        JOIN checkins ch ON ch.user_id = us.user_id
        WHERE us.user_id = p_user_id
          AND us.subject = v_subject
          AND ch.checked_in_at >= date_trunc('week', CURRENT_TIMESTAMP)
    ) INTO v_subject_exists;

    IF NOT v_subject_exists AND v_subject IS NOT NULL THEN
        v_new_subject_xp := 15;
    END IF;

    -- Check if building is new this week
    SELECT EXISTS(
        SELECT 1 FROM user_buildings ub
        JOIN checkins ch ON ch.user_id = ub.user_id
        WHERE ub.user_id = p_user_id
          AND ub.building = v_building
          AND ch.checked_in_at >= date_trunc('week', CURRENT_TIMESTAMP)
    ) INTO v_building_exists;

    IF NOT v_building_exists AND v_building IS NOT NULL THEN
        v_new_building_xp := 10;
    END IF;

    -- Calculate streak bonus
    SELECT current_streak INTO v_user_streak
    FROM users WHERE user_id = p_user_id;

    v_streak_xp := LEAST(7, COALESCE(v_user_streak, 0)) * 5;

    v_total_xp := v_base_xp + v_new_subject_xp + v_new_building_xp + v_streak_xp;

    RETURN jsonb_build_object(
        'base', v_base_xp,
        'new_subject', v_new_subject_xp,
        'new_building', v_new_building_xp,
        'streak', v_streak_xp,
        'total', v_total_xp,
        'subject', v_subject,
        'building', v_building,
        'is_new_subject', NOT v_subject_exists,
        'is_new_building', NOT v_building_exists
    );
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- Function: Process check-in (transaction)
-- ============================================
CREATE OR REPLACE FUNCTION process_checkin(
    p_user_id UUID,
    p_meeting_id UUID,
    p_lat REAL DEFAULT NULL,
    p_lng REAL DEFAULT NULL
)
RETURNS JSONB AS $$
DECLARE
    v_xp_data JSONB;
    v_checkin_id UUID;
    v_current_date DATE := CURRENT_DATE;
    v_last_checkin DATE;
    v_new_streak INTEGER;
BEGIN
    -- Calculate XP
    v_xp_data := calculate_checkin_xp(p_user_id, p_meeting_id);

    -- Insert check-in
    INSERT INTO checkins (user_id, meeting_id, xp_awarded, xp_breakdown, location_lat, location_lng)
    VALUES (p_user_id, p_meeting_id, (v_xp_data->>'total')::INTEGER, v_xp_data, p_lat, p_lng)
    RETURNING id INTO v_checkin_id;

    -- Update user XP and streak
    SELECT last_checkin_date INTO v_last_checkin
    FROM users WHERE user_id = p_user_id;

    IF v_last_checkin IS NULL OR v_last_checkin < v_current_date - 1 THEN
        v_new_streak := 1;
    ELSIF v_last_checkin = v_current_date - 1 THEN
        SELECT current_streak + 1 INTO v_new_streak
        FROM users WHERE user_id = p_user_id;
    ELSE
        -- Same day, keep streak
        SELECT current_streak INTO v_new_streak
        FROM users WHERE user_id = p_user_id;
    END IF;

    UPDATE users
    SET
        total_xp = total_xp + (v_xp_data->>'total')::INTEGER,
        current_streak = v_new_streak,
        longest_streak = GREATEST(longest_streak, v_new_streak),
        last_checkin_date = v_current_date,
        updated_at = NOW()
    WHERE user_id = p_user_id;

    -- Track subject
    INSERT INTO user_subjects (user_id, subject)
    VALUES (p_user_id, v_xp_data->>'subject')
    ON CONFLICT (user_id, subject) DO UPDATE
    SET visit_count = user_subjects.visit_count + 1;

    -- Track building (if not null)
    IF (v_xp_data->>'building') IS NOT NULL THEN
        INSERT INTO user_buildings (user_id, building)
        VALUES (p_user_id, v_xp_data->>'building')
        ON CONFLICT (user_id, building) DO UPDATE
        SET visit_count = user_buildings.visit_count + 1;
    END IF;

    -- Update weekly targets
    INSERT INTO targets (user_id, week_start)
    VALUES (p_user_id, get_week_start(v_current_date))
    ON CONFLICT (user_id, week_start) DO NOTHING;

    UPDATE targets
    SET
        completed_lectures = completed_lectures + 1,
        completed_new_subjects = completed_new_subjects +
            CASE WHEN (v_xp_data->>'is_new_subject')::BOOLEAN THEN 1 ELSE 0 END,
        completed_buildings = completed_buildings +
            CASE WHEN (v_xp_data->>'is_new_building')::BOOLEAN THEN 1 ELSE 0 END,
        updated_at = NOW()
    WHERE user_id = p_user_id
    AND week_start = get_week_start(v_current_date);

    RETURN jsonb_build_object(
        'checkin_id', v_checkin_id,
        'xp', v_xp_data,
        'new_streak', v_new_streak
    );
END;
$$ LANGUAGE plpgsql;

-- ============================================
-- Function: Get meetings happening now
-- ============================================
CREATE OR REPLACE FUNCTION get_meetings_now(
    p_user_id UUID DEFAULT NULL,
    p_subjects TEXT[] DEFAULT NULL,
    p_components TEXT[] DEFAULT NULL,
    p_limit INTEGER DEFAULT 20,
    p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
    id UUID,
    course_id TEXT,
    component TEXT,
    section TEXT,
    time_start TIME,
    time_end TIME,
    location_name TEXT,
    building TEXT,
    room TEXT,
    capacity INTEGER,
    enrolled INTEGER,
    instructor TEXT,
    subject TEXT,
    catalog_number TEXT,
    title TEXT,
    seat_likelihood REAL,
    minutes_remaining INTEGER
) AS $$
DECLARE
    v_current_time TIME := CURRENT_TIME;
    v_current_date DATE := CURRENT_DATE;
    v_current_dow INTEGER := EXTRACT(ISODOW FROM CURRENT_DATE)::INTEGER;
BEGIN
    RETURN QUERY
    SELECT
        m.id,
        m.course_id,
        m.component,
        m.section,
        m.time_start,
        m.time_end,
        m.location_name,
        m.building,
        m.room,
        m.capacity,
        m.enrolled,
        m.instructor,
        c.subject,
        c.catalog_number,
        c.title,
        seat_likelihood(m.capacity, m.enrolled) AS seat_likelihood,
        EXTRACT(EPOCH FROM (m.time_end - v_current_time))::INTEGER / 60 AS minutes_remaining
    FROM meetings m
    JOIN courses c ON m.course_id = c.course_id
    WHERE v_current_date BETWEEN m.start_date AND m.end_date
      AND day_pattern_matches(m.day_pattern, v_current_dow)
      AND v_current_time BETWEEN m.time_start AND m.time_end
      AND (p_subjects IS NULL OR c.subject = ANY(p_subjects))
      AND (p_components IS NULL OR m.component = ANY(p_components))
      AND (p_user_id IS NULL OR m.id NOT IN (
          SELECT hm.meeting_id FROM hidden_meetings hm WHERE hm.user_id = p_user_id
      ))
    ORDER BY m.time_start ASC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- Function: Get meetings starting soon
-- ============================================
CREATE OR REPLACE FUNCTION get_meetings_soon(
    p_user_id UUID DEFAULT NULL,
    p_minutes INTEGER DEFAULT 60,
    p_subjects TEXT[] DEFAULT NULL,
    p_components TEXT[] DEFAULT NULL,
    p_limit INTEGER DEFAULT 20,
    p_offset INTEGER DEFAULT 0
)
RETURNS TABLE (
    id UUID,
    course_id TEXT,
    component TEXT,
    section TEXT,
    time_start TIME,
    time_end TIME,
    location_name TEXT,
    building TEXT,
    room TEXT,
    capacity INTEGER,
    enrolled INTEGER,
    instructor TEXT,
    subject TEXT,
    catalog_number TEXT,
    title TEXT,
    seat_likelihood REAL,
    minutes_until_start INTEGER
) AS $$
DECLARE
    v_current_time TIME := CURRENT_TIME;
    v_current_date DATE := CURRENT_DATE;
    v_current_dow INTEGER := EXTRACT(ISODOW FROM CURRENT_DATE)::INTEGER;
    v_max_time TIME := (CURRENT_TIME + (p_minutes || ' minutes')::INTERVAL)::TIME;
BEGIN
    RETURN QUERY
    SELECT
        m.id,
        m.course_id,
        m.component,
        m.section,
        m.time_start,
        m.time_end,
        m.location_name,
        m.building,
        m.room,
        m.capacity,
        m.enrolled,
        m.instructor,
        c.subject,
        c.catalog_number,
        c.title,
        seat_likelihood(m.capacity, m.enrolled) AS seat_likelihood,
        EXTRACT(EPOCH FROM (m.time_start - v_current_time))::INTEGER / 60 AS minutes_until_start
    FROM meetings m
    JOIN courses c ON m.course_id = c.course_id
    WHERE v_current_date BETWEEN m.start_date AND m.end_date
      AND day_pattern_matches(m.day_pattern, v_current_dow)
      AND m.time_start > v_current_time
      AND m.time_start <= v_max_time
      AND (p_subjects IS NULL OR c.subject = ANY(p_subjects))
      AND (p_components IS NULL OR m.component = ANY(p_components))
      AND (p_user_id IS NULL OR m.id NOT IN (
          SELECT hm.meeting_id FROM hidden_meetings hm WHERE hm.user_id = p_user_id
      ))
    ORDER BY m.time_start ASC
    LIMIT p_limit
    OFFSET p_offset;
END;
$$ LANGUAGE plpgsql STABLE;

-- ============================================
-- Trigger: Create user profile on signup
-- ============================================
CREATE OR REPLACE FUNCTION handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO users (user_id, email)
    VALUES (NEW.id, NEW.email);
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

CREATE OR REPLACE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION handle_new_user();
