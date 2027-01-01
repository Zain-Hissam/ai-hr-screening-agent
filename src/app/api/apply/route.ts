import { NextResponse } from "next/server";
import { PDFParse } from "pdf-parse";

import { screenCandidateWithGemini } from "@/lib/gemini";
import { uploadPdfToGoogleDrive } from "@/lib/google-drive";
import { getJobById } from "@/lib/jobs";
import { getSupabaseAdmin } from "@/lib/supabase/server";

const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export async function POST(request: Request) {
  try {
    const formData = await request.formData();
    const name = String(formData.get("name") ?? "").trim();
    const email = String(formData.get("email") ?? "").trim();
    const positionId = String(formData.get("position") ?? "").trim();
    const cvFile = formData.get("cv");

    if (!name || !email || !positionId) {
      return NextResponse.json(
        { error: "Full name, email, and position are required." },
        { status: 400 },
      );
    }

    const job = getJobById(positionId);
    if (!job) {
      return NextResponse.json({ error: "Selected position not found." }, { status: 400 });
    }

    if (!(cvFile instanceof File)) {
      return NextResponse.json({ error: "Please upload a PDF CV file." }, { status: 400 });
    }

    const isPdf =
      cvFile.type === "application/pdf" || cvFile.name.toLowerCase().endsWith(".pdf");
    if (!isPdf) {
      return NextResponse.json(
        { error: "Invalid file type. Only PDF files are allowed." },
        { status: 400 },
      );
    }

    if (cvFile.size > MAX_FILE_SIZE_BYTES) {
      return NextResponse.json(
        { error: "File size exceeds the 5 MB limit." },
        { status: 400 },
      );
    }

    const arrayBuffer = await cvFile.arrayBuffer();
    const buffer = Buffer.from(arrayBuffer);

    // 1. Extract text from PDF
    const parser = new PDFParse({ data: buffer });
    const parsedPdf = await parser.getText();
    const cvText = parsedPdf.text?.trim() ?? "";
    if (!cvText) {
      return NextResponse.json(
        { error: "Could not extract readable text from the uploaded PDF." },
        { status: 400 },
      );
    }

    // 2. Upload PDF to Google Drive
    const safeFileName = `${Date.now()}_${name.replace(/[^a-zA-Z0-9_-]/g, "_")}.pdf`;
    const { webViewLink } = await uploadPdfToGoogleDrive(buffer, safeFileName);

    // 3. Screen candidate with Gemini AI
    const screening = await screenCandidateWithGemini(cvText, job);

    // 4. Save to Supabase
    const supabase = getSupabaseAdmin();
    const { data, error } = await supabase
      .from("candidates")
      .insert({
        name,
        email,
        position: job.title,
        skills: screening.skills,
        match_score: screening.match_score,
        status: "pending",
        cv_url: webViewLink,
        summary: screening.summary,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Supabase insert failed: ${error.message}`);
    }

    return NextResponse.json({
      message: "Application submitted and screened successfully.",
      candidate: data,
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Failed to process application.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
