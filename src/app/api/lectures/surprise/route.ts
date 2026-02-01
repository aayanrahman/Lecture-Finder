import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

interface ScoredMeeting {
  meeting: MeetingResult;
  score: number;
}

interface MeetingResult {
  id: string;
  course_id: string;
  component: string;
  section: string | null;
  time_start: string;
  time_end: string;
  location_name: string | null;
  building: string | null;
  room: string | null;
  capacity: number;
  enrolled: number;
  instructor: string | null;
  subject: string;
  catalog_number: string;
  title: string;
  seat_likelihood: number;
  minutes_until_start: number;
}

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const searchParams = request.nextUrl.searchParams;

  // Get authenticated user (required for Surprise Me)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required for Surprise Me" },
      { status: 401 }
    );
  }

  // Parse preferences
  const preferNewSubjects = searchParams.get("preferNew") === "true";
  const excludeComponents =
    searchParams.get("excludeComponents")?.split(",").filter(Boolean) || [];

  try {
    // Get meetings starting in 30-90 minutes
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data: candidates, error: meetingsError } = await (supabase.rpc as any)(
      "get_meetings_soon",
      {
        p_user_id: user.id,
        p_minutes: 90,
        p_subjects: null,
        p_components: null,
        p_limit: 100,
        p_offset: 0,
      }
    );

    if (meetingsError) {
      console.error("Error fetching meetings:", meetingsError);
      return NextResponse.json(
        { error: "Failed to fetch lectures" },
        { status: 500 }
      );
    }

    // Filter to 30+ minutes out and exclude unwanted components
    const validCandidates = (candidates as MeetingResult[] || []).filter(
      (m) =>
        m.minutes_until_start >= 30 &&
        !excludeComponents.includes(m.component)
    );

    if (validCandidates.length === 0) {
      return NextResponse.json({
        lecture: null,
        message: "No lectures starting in the next 30-90 minutes. Check back later!",
      });
    }

    // Get user's visited subjects and buildings this week
    const [{ data: visitedSubjects }, { data: visitedBuildings }] =
      await Promise.all([
        supabase
          .from("user_subjects")
          .select("subject")
          .eq("user_id", user.id),
        supabase
          .from("user_buildings")
          .select("building")
          .eq("user_id", user.id),
      ]);

    const visitedSubjectSet = new Set(
      (visitedSubjects as { subject: string }[] | null)?.map((s) => s.subject) || []
    );
    const visitedBuildingSet = new Set(
      (visitedBuildings as { building: string }[] | null)?.map((b) => b.building) || []
    );

    // Score each candidate
    const scored: ScoredMeeting[] = validCandidates.map((meeting) => {
      let score = 0;

      // Base score from seat availability (0-30 points)
      score += meeting.seat_likelihood * 30;

      // New subject bonus (0-25 points)
      const isNewSubject = !visitedSubjectSet.has(meeting.subject);
      if (isNewSubject) {
        score += preferNewSubjects ? 25 : 15;
      }

      // New building bonus (0-15 points)
      const isNewBuilding =
        meeting.building && !visitedBuildingSet.has(meeting.building);
      if (isNewBuilding) {
        score += 15;
      }

      // Time preference - slightly prefer classes starting sooner (0-10 points)
      const timeScore = Math.max(0, 10 - (meeting.minutes_until_start - 30) / 6);
      score += timeScore;

      // Variety bonus - prefer LEC over TUT/LAB (0-10 points)
      if (meeting.component === "LEC") {
        score += 10;
      } else if (meeting.component === "SEM") {
        score += 5;
      }

      return { meeting, score };
    });

    // Sort by score (higher is better)
    scored.sort((a, b) => b.score - a.score);

    // Pick randomly from top 5 to add variety
    const topCandidates = scored.slice(0, Math.min(5, scored.length));
    const selected =
      topCandidates[Math.floor(Math.random() * topCandidates.length)];

    return NextResponse.json({
      lecture: {
        ...selected.meeting,
        score: selected.score,
        isNewSubject: !visitedSubjectSet.has(selected.meeting.subject),
        isNewBuilding:
          selected.meeting.building &&
          !visitedBuildingSet.has(selected.meeting.building),
      },
    });
  } catch (error) {
    console.error("Error in /api/lectures/surprise:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
