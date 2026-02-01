import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const searchParams = request.nextUrl.searchParams;

  // Parse query parameters
  const subjects = searchParams.get("subjects")?.split(",").filter(Boolean) || null;
  const components = searchParams.get("components")?.split(",").filter(Boolean) || null;
  const minutes = Math.min(120, parseInt(searchParams.get("minutes") || "60"));
  const limit = Math.min(50, parseInt(searchParams.get("limit") || "20"));
  const offset = parseInt(searchParams.get("offset") || "0");

  // Get authenticated user (optional)
  const {
    data: { user },
  } = await supabase.auth.getUser();

  try {
    // Call the database function
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const { data, error } = await (supabase.rpc as any)("get_meetings_soon", {
      p_user_id: user?.id || null,
      p_minutes: minutes,
      p_subjects: subjects,
      p_components: components,
      p_limit: limit,
      p_offset: offset,
    });

    if (error) {
      console.error("Error fetching meetings:", error);
      return NextResponse.json(
        { error: "Failed to fetch lectures" },
        { status: 500 }
      );
    }

    return NextResponse.json({
      lectures: data || [],
      count: data?.length || 0,
      offset,
      limit,
    });
  } catch (error) {
    console.error("Error in /api/lectures/soon:", error);
    return NextResponse.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
