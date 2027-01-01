import { NextResponse } from "next/server";

import { getSupabaseAdmin } from "@/lib/supabase/server";

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const position = searchParams.get("position");

    const supabase = getSupabaseAdmin();
    let query = supabase
      .from("candidates")
      .select("*")
      .order("match_score", { ascending: false })
      .order("created_at", { ascending: false });

    if (position && position !== "all") {
      query = query.eq("position", position);
    }

    const { data, error } = await query;

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ candidates: data ?? [] });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to fetch candidates.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
