import { NextRequest, NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  getCurrentTerm,
  getScheduledCourseIds,
  getCourseSchedule,
  getCourseInfo,
  processBatches,
  type UWCourseSchedule,
  type UWCourse,
  type UWScheduleClass,
} from "@/lib/api/uw-opendata";
import { normalizeLocation } from "@/lib/utils/location";

// Vercel cron job config
export const maxDuration = 300; // 5 minutes
export const dynamic = "force-dynamic";

/**
 * Parse day pattern from UW API format
 */
function parseDayPattern(code: string | null): string {
  if (!code) return "";

  // UW API returns patterns like "MWF", "TTh", etc.
  // Normalize common variations
  const patterns: Record<string, string> = {
    M: "M",
    T: "T",
    W: "W",
    TH: "Th",
    R: "Th", // R is also Thursday
    F: "F",
    MW: "MW",
    MWF: "MWF",
    TTH: "TTh",
    TR: "TTh",
    MTWTHF: "MTWThF",
    MTWRF: "MTWThF",
  };

  const normalized = code.toUpperCase().replace(/\s/g, "");
  return patterns[normalized] || code;
}

/**
 * Parse time from UW API format to HH:MM:SS
 */
function parseTime(timeStr: string | null): string | null {
  if (!timeStr) return null;

  // Already in HH:MM:SS or HH:MM format
  if (/^\d{1,2}:\d{2}(:\d{2})?$/.test(timeStr)) {
    const parts = timeStr.split(":");
    const hours = parts[0].padStart(2, "0");
    const minutes = parts[1];
    return `${hours}:${minutes}:00`;
  }

  // Parse 12-hour format (e.g., "2:30 PM")
  const match = timeStr.match(/(\d{1,2}):(\d{2})\s*(AM|PM)/i);
  if (match) {
    let hours = parseInt(match[1]);
    const minutes = match[2];
    const period = match[3].toUpperCase();

    if (period === "PM" && hours !== 12) hours += 12;
    if (period === "AM" && hours === 12) hours = 0;

    return `${hours.toString().padStart(2, "0")}:${minutes}:00`;
  }

  return null;
}

/**
 * Get instructor name from instructor data
 */
function getInstructorName(
  instructorData: UWScheduleClass["instructorData"]
): string | null {
  if (!instructorData || instructorData.length === 0) return null;

  const primary = instructorData.find(
    (i) => i.instructorRoleCode === "PI" || i.instructorRoleCode === "ROLE"
  );
  const instructor = primary || instructorData[0];

  if (instructor.instructorFirstName && instructor.instructorLastName) {
    return `${instructor.instructorFirstName} ${instructor.instructorLastName}`;
  }

  return instructor.instructorLastName || null;
}

export async function GET(request: NextRequest) {
  // Verify cron secret for security
  const authHeader = request.headers.get("authorization");
  const cronSecret = process.env.CRON_SECRET;

  if (cronSecret && authHeader !== `Bearer ${cronSecret}`) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const supabase = createAdminClient();

  try {
    console.log("Starting ingestion...");

    // Step 1: Get current term
    const term = await getCurrentTerm();
    const termCode = term.termCode;
    console.log(`Current term: ${termCode} (${term.name})`);

    // Create ingestion log entry
    const { data: logEntry, error: logError } = await supabase
      .from("ingestion_log")
      .insert({
        term_code: termCode,
        status: "running",
        metadata: { term_name: term.name },
      })
      .select()
      .single();

    if (logError) {
      console.error("Failed to create log entry:", logError);
    }

    // Step 2: Get all course IDs with schedules
    console.log("Fetching course IDs...");
    const courseIds = await getScheduledCourseIds(termCode);
    console.log(`Found ${courseIds.length} courses with schedules`);

    let coursesProcessed = 0;
    let meetingsProcessed = 0;

    // Step 3: Process courses in batches
    const courseIdList = courseIds.map((c) => c.courseId);

    // Fetch schedules and course info
    console.log("Fetching schedules and course info...");

    const scheduleResults = await processBatches(
      courseIdList,
      async (courseId) => {
        const [schedule, course] = await Promise.all([
          getCourseSchedule(termCode, courseId),
          getCourseInfo(termCode, courseId),
        ]);
        return { schedule, course };
      },
      {
        batchSize: 10,
        delayBetweenBatches: 500,
        onProgress: (processed, total) => {
          if (processed % 100 === 0 || processed === total) {
            console.log(`Progress: ${processed}/${total} courses`);
          }
        },
      }
    );

    // Step 4: Upsert courses
    const courseRows = scheduleResults
      .filter((r) => r.course)
      .map((r) => {
        const c = r.course as UWCourse;
        return {
          course_id: c.courseId,
          term_code: termCode,
          subject: c.subjectCode,
          catalog_number: c.catalogNumber,
          title: c.title,
          description: c.description,
          raw: c as unknown as Record<string, unknown>,
          updated_at: new Date().toISOString(),
        };
      });

    if (courseRows.length > 0) {
      const { error: courseError } = await supabase
        .from("courses")
        .upsert(courseRows, { onConflict: "course_id" });

      if (courseError) {
        console.error("Failed to upsert courses:", courseError);
      } else {
        coursesProcessed = courseRows.length;
        console.log(`Upserted ${coursesProcessed} courses`);
      }
    }

    // Step 5: Build and upsert meetings
    const meetingRows: Array<{
      term_code: string;
      course_id: string;
      component: string;
      section: string | null;
      start_date: string;
      end_date: string;
      day_pattern: string;
      week_pattern: string | null;
      time_start: string;
      time_end: string;
      location_name: string | null;
      location_raw: string | null;
      building: string | null;
      room: string | null;
      capacity: number;
      enrolled: number;
      instructor: string | null;
      raw: Record<string, unknown>;
      updated_at: string;
    }> = [];

    for (const result of scheduleResults) {
      if (!result.schedule || !result.schedule.scheduleData) continue;

      const schedule = result.schedule as UWCourseSchedule;

      for (const classItem of schedule.scheduleData) {
        const timeStart = parseTime(classItem.classMeetingStartTime);
        const timeEnd = parseTime(classItem.classMeetingEndTime);
        const dayPattern = parseDayPattern(classItem.classMeetingDayPatternCode);

        // Skip classes without valid time/day info
        if (!timeStart || !timeEnd || !dayPattern) continue;

        const location = normalizeLocation(classItem.locationName);
        const component = classItem.classSection?.slice(0, 3) || "LEC";

        meetingRows.push({
          term_code: termCode,
          course_id: schedule.courseId,
          component,
          section: classItem.classSection,
          start_date: classItem.scheduleStartDate,
          end_date: classItem.scheduleEndDate,
          day_pattern: dayPattern,
          week_pattern: classItem.classMeetingWeekPatternCode || null,
          time_start: timeStart,
          time_end: timeEnd,
          location_name: location.normalized,
          location_raw: classItem.locationName,
          building: location.building,
          room: location.room,
          capacity: classItem.maxEnrollmentCapacity || 0,
          enrolled: classItem.enrolledStudents || 0,
          instructor: getInstructorName(classItem.instructorData),
          raw: classItem as unknown as Record<string, unknown>,
          updated_at: new Date().toISOString(),
        });
      }
    }

    // Delete existing meetings for this term and insert new ones
    if (meetingRows.length > 0) {
      console.log(`Upserting ${meetingRows.length} meetings...`);

      // Delete old meetings for this term
      await supabase.from("meetings").delete().eq("term_code", termCode);

      // Insert in batches of 500
      for (let i = 0; i < meetingRows.length; i += 500) {
        const batch = meetingRows.slice(i, i + 500);
        const { error: meetingError } = await supabase
          .from("meetings")
          .insert(batch);

        if (meetingError) {
          console.error(`Failed to insert meetings batch ${i}:`, meetingError);
        }
      }

      meetingsProcessed = meetingRows.length;
      console.log(`Inserted ${meetingsProcessed} meetings`);
    }

    // Update log entry
    if (logEntry) {
      await supabase
        .from("ingestion_log")
        .update({
          completed_at: new Date().toISOString(),
          courses_processed: coursesProcessed,
          meetings_processed: meetingsProcessed,
          status: "completed",
        })
        .eq("id", logEntry.id);
    }

    console.log("Ingestion completed successfully");

    return NextResponse.json({
      success: true,
      termCode,
      coursesProcessed,
      meetingsProcessed,
    });
  } catch (error) {
    console.error("Ingestion error:", error);

    return NextResponse.json(
      { error: error instanceof Error ? error.message : "Unknown error" },
      { status: 500 }
    );
  }
}
