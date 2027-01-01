import { GoogleGenAI } from "@google/genai";
import type { JobVacancy } from "./jobs";

export interface ScreeningResult {
  match_score: number;
  skills: string[];
  summary: string;
}

export async function screenCandidateWithGemini(
  pdfBase64: string,
  job: JobVacancy,
): Promise<ScreeningResult> {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    throw new Error("GEMINI_API_KEY is not configured on the server.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `You are an expert HR technical recruiter.
Read the attached candidate CV PDF, compare the candidate's skills and experience against the job description, and return ONLY valid JSON with this exact structure:
{
  "match_score": <integer from 0 to 100>,
  "skills": [<up to 10 relevant skills extracted from the CV as strings>],
  "summary": "<2-sentence objective evaluation of the candidate's fit>"
}

Job Title: ${job.title}
Department: ${job.department}
Job Description: ${job.description}
Required Skills: ${job.requiredSkills.join(", ")}
`;

  const response = await ai.models.generateContent({
    model: "gemini-3.5-flash-lite",
    contents: [
      {
        role: "user",
        parts: [
          {
            inlineData: {
              mimeType: "application/pdf",
              data: pdfBase64,
            },
          },
          { text: prompt },
        ],
      },
    ],
    config: {
      responseMimeType: "application/json",
    },
  });

  const rawText = (response.text ?? "").trim();
  if (!rawText) {
    throw new Error("Gemini AI returned an empty response. Please try again.");
  }

  const cleaned = rawText.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
  let parsed: Partial<ScreeningResult>;
  try {
    parsed = JSON.parse(cleaned) as Partial<ScreeningResult>;
  } catch {
    throw new Error("Gemini AI returned an invalid JSON response. Please try again.");
  }
  const score = Math.max(0, Math.min(100, Math.round(Number(parsed.match_score) || 0)));
  const skills = Array.isArray(parsed.skills)
    ? parsed.skills.filter((s): s is string => typeof s === "string").slice(0, 10)
    : [];
  const summary =
    typeof parsed.summary === "string" && parsed.summary.trim()
      ? parsed.summary.trim()
      : "Evaluated against job requirements.";

  return { match_score: score, skills, summary };
}
