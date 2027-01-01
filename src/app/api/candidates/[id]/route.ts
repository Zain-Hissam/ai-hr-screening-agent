import { NextResponse } from "next/server";

import { getSupabaseAdmin } from "@/lib/supabase/server";

const ALLOWED_STATUSES = new Set(["pending", "shortlisted", "rejected"]);

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await context.params;
    const body = (await request.json()) as { status?: string };
    const status = body.status;

    if (!status || !ALLOWED_STATUSES.has(status)) {
      return NextResponse.json(
        { error: "Invalid status. Must be pending, shortlisted, or rejected." },
        { status: 400 },
      );
    }

    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("candidates")
      .update({ status })
      .eq("id", id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ candidate: data });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to update candidate.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
