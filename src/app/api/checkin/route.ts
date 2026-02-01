import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();

  // Check authentication
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json(
      { error: "Authentication required" },
      { status: 401 }
    );
  }

  try {
    const body = await request.json();
    const { meetingId, latitude, longitude } = body;

    if (!meetingId) {
      return NextResponse.json(
        { error: "Meeting ID is required" },
        { status: 400 }
      );
    }

    // Verify meeting exists
    const { data: meeting, error: meetingError } = await supabase
      .from("meetings")
      .select("id, course_id")
      .eq("id", meetingId)
      .single();

    if (meetingError || !meeting) {
      return NextResponse.json(
        { error: "Meeting not found" },
        { status: 404 }
      );
    }

    // Call the process_checkin database function
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.rpc as any)("process_checkin", {
      p_user_id: user.id,
      p_meeting_id: meetingId,
      p_lat: latitude || null,
      p_lng: longitude || null,
    });

    if (error) {
      // Handle duplicate check-in
      if (error.code === "23505") {
        return NextResponse.json(
          { error: "Already checked in to this lecture today" },
          { status: 409 }
        );
      }

      console.error("Check-in error:", error);
      return NextResponse.json(
        { error: "Failed to process check-in" },
        { status: 500 }
      );
    }

    // Check for any new badges earned
    const newBadges = await checkForNewBadges(supabase, user.id, data);

    return NextResponse.json({
      success: true,
      checkinId: data.checkin_id,
      xp: data.xp,
      newStreak: data.new_streak,
      newBadges,
    });
  } catch (error) {
    console.error("Error in /api/checkin:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}

interface CheckinData {
  checkin_id: string;
  xp: {
    total: number;
    base: number;
    new_subject: number;
    new_building: number;
    streak: number;
    subject: string;
    building: string | null;
    is_new_subject: boolean;
    is_new_building: boolean;
  };
  new_streak: number;
}

type SupabaseClient = Awaited<ReturnType<typeof createClient>>;

async function checkForNewBadges(
  supabase: SupabaseClient,
  userId: string,
  checkinData: CheckinData
): Promise<string[]> {
  const newBadges: string[] = [];

  try {
    // Get current user stats
    const { data: userStatsData } = await supabase
      .from("users")
      .select("total_xp, current_streak, longest_streak")
      .eq("user_id", userId)
      .single();

    const userStats = userStatsData as { total_xp: number; current_streak: number; longest_streak: number } | null;

    // Get check-in count
    const { count: checkinCount } = await supabase
      .from("checkins")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    // Get subject/building counts
    const { count: subjectCount } = await supabase
      .from("user_subjects")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    const { count: buildingCount } = await supabase
      .from("user_buildings")
      .select("*", { count: "exact", head: true })
      .eq("user_id", userId);

    // Get existing badges
    const { data: existingBadges } = await supabase
      .from("badges")
      .select("badge_type")
      .eq("user_id", userId);

    const earnedBadges = new Set(
      (existingBadges as { badge_type: string }[] | null)?.map((b) => b.badge_type) || []
    );

    // Check for new badges
    const badgesToCheck = [
      // Check-in milestones
      { id: "first_checkin", condition: checkinCount === 1 },
      { id: "checkins_5", condition: checkinCount === 5 },
      { id: "checkins_10", condition: checkinCount === 10 },
      { id: "checkins_25", condition: checkinCount === 25 },
      { id: "checkins_50", condition: checkinCount === 50 },
      { id: "checkins_100", condition: checkinCount === 100 },

      // Streak badges
      { id: "streak_3", condition: userStats?.current_streak === 3 },
      { id: "streak_7", condition: userStats?.current_streak === 7 },
      { id: "streak_14", condition: userStats?.current_streak === 14 },
      { id: "streak_30", condition: userStats?.current_streak === 30 },

      // Exploration badges
      { id: "subjects_3", condition: (subjectCount || 0) >= 3 },
      { id: "subjects_5", condition: (subjectCount || 0) >= 5 },
      { id: "subjects_10", condition: (subjectCount || 0) >= 10 },
      { id: "buildings_3", condition: (buildingCount || 0) >= 3 },
      { id: "buildings_5", condition: (buildingCount || 0) >= 5 },
      { id: "buildings_10", condition: (buildingCount || 0) >= 10 },
    ];

    for (const badge of badgesToCheck) {
      if (badge.condition && !earnedBadges.has(badge.id)) {
        // Award the badge
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const { error } = await (supabase.from("badges") as any).insert({
          user_id: userId,
          badge_type: badge.id,
        });

        if (!error) {
          newBadges.push(badge.id);
        }
      }
    }
  } catch (error) {
    console.error("Error checking badges:", error);
  }

  return newBadges;
}
