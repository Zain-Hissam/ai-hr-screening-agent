"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Briefcase,
  CheckCircle2,
  Clock,
  FileText,
  FileUp,
  Loader2,
  MapPin,
  ShieldCheck,
  Sparkles,
  Trash2,
  Zap,
} from "lucide-react";

import { JOB_VACANCIES, type JobVacancy } from "@/lib/jobs";

interface SubmitResult {
  name: string;
  position: string;
  match_score: number;
  skills: string[];
  summary: string;
}

export default function CandidatePortalPage() {
  const [selectedJob, setSelectedJob] = useState<JobVacancy>(JOB_VACANCIES[0]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<SubmitResult | null>(null);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    setResult(null);

    if (!cvFile) {
      setError("Please upload your CV in PDF format.");
      return;
    }

    setIsSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("name", name);
      formData.append("email", email);
      formData.append("position", selectedJob.id);
      formData.append("cv", cvFile);

      const response = await fetch("/api/apply", {
        method: "POST",
        body: formData,
      });

      const raw = await response.text();
      const data = raw ? JSON.parse(raw) : {};
      if (!response.ok) {
        throw new Error(
          data.error || `Server error (${response.status}). Please try again.`,
        );
      }

      setResult(data.candidate);
      setName("");
      setEmail("");
      setCvFile(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setIsSubmitting(false);
    }
  }

  function handleDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setCvFile(file);
    }
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50/40 text-slate-900">
      {/* Top Navbar */}
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-slate-900">
                TalentAI <span className="text-indigo-600">HR Portal</span>
              </h1>
              <p className="text-slate-500 text-xs">AI-Powered Recruitment & Instant Screening</p>
            </div>
          </div>

          <Link
            href="/admin"
            className="inline-flex items-center gap-2 rounded-xl border border-indigo-200 bg-indigo-50/70 px-4 py-2 font-semibold text-indigo-700 text-sm transition hover:bg-indigo-100"
          >
            <ShieldCheck className="h-4 w-4" />
            HR Admin Portal
          </Link>
        </div>
      </header>

      {/* Hero Banner */}
      <section className="mx-auto max-w-6xl px-4 pt-8 sm:px-6">
        <div className="relative overflow-hidden rounded-2xl bg-gradient-to-r from-indigo-600 via-violet-600 to-purple-600 p-7 text-white shadow-xl shadow-indigo-500/15 sm:p-9">
          <div className="relative z-10 max-w-2xl">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3 py-1 font-medium text-xs backdrop-blur-sm">
              <Zap className="h-3.5 w-3.5 text-amber-300" />
              Powered by Gemini AI & Google Drive
            </span>
            <h2 className="mt-3 font-bold text-2xl tracking-tight sm:text-3xl">
              Find Your Next Role. Get Screened in Seconds.
            </h2>
            <p className="mt-2 text-indigo-100 text-sm sm:text-base">
              Select an open position below and upload your PDF CV. Our AI recruiter evaluates your
              skills against the role requirements immediately.
            </p>
            <div className="mt-5 flex flex-wrap gap-4 text-xs font-medium text-indigo-100">
              <span className="inline-flex items-center gap-1.5">
                <Briefcase className="h-4 w-4 text-indigo-200" />
                {JOB_VACANCIES.length} Open Positions
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="h-4 w-4 text-indigo-200" />
                Instant AI Match Score
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <main className="mx-auto grid max-w-6xl gap-8 px-4 py-8 sm:px-6 lg:grid-cols-12">
        {/* Left: Open Vacancies */}
        <section className="space-y-4 lg:col-span-7">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-xl tracking-tight text-slate-900">Open Vacancies</h3>
              <p className="text-slate-500 text-sm">Click any role to apply on the right.</p>
            </div>
            <span className="rounded-full bg-indigo-50 px-3 py-1 font-semibold text-indigo-700 text-xs">
              {JOB_VACANCIES.length} Active
            </span>
          </div>

          <div className="grid gap-4">
            {JOB_VACANCIES.map((job) => {
              const isSelected = selectedJob.id === job.id;
              return (
                <button
                  key={job.id}
                  type="button"
                  onClick={() => setSelectedJob(job)}
                  className={`group w-full rounded-2xl border p-5 text-left transition-all ${
                    isSelected
                      ? "border-indigo-600 bg-white shadow-md shadow-indigo-500/10 ring-2 ring-indigo-600/15"
                      : "border-slate-200 bg-white hover:border-indigo-300 hover:shadow-sm"
                  }`}
                >
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div>
                      <h4 className="font-semibold text-lg text-slate-900 group-hover:text-indigo-700">
                        {job.title}
                      </h4>
                      <div className="mt-1.5 flex flex-wrap items-center gap-3 text-slate-500 text-xs">
                        <span className="inline-flex items-center gap-1">
                          <Briefcase className="h-3.5 w-3.5 text-indigo-500" />
                          {job.department}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <MapPin className="h-3.5 w-3.5 text-violet-500" />
                          {job.location}
                        </span>
                        <span className="rounded-full bg-slate-100 px-2.5 py-0.5 font-medium text-slate-700">
                          {job.type}
                        </span>
                      </div>
                    </div>
                    {isSelected && (
                      <span className="rounded-full bg-indigo-600 px-3 py-1 font-semibold text-white text-xs shadow-sm">
                        Selected
                      </span>
                    )}
                  </div>

                  <p className="mt-3 text-slate-600 text-sm leading-relaxed">{job.description}</p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {job.requiredSkills.map((skill) => (
                      <span
                        key={skill}
                        className={`rounded-lg px-2.5 py-1 font-medium text-xs ${
                          isSelected
                            ? "bg-indigo-50 text-indigo-700"
                            : "bg-slate-100 text-slate-700"
                        }`}
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Right: Application Form */}
        <section className="lg:col-span-5">
          <div className="sticky top-24 rounded-2xl border border-slate-200 bg-white p-6 shadow-lg shadow-slate-200/50">
            <div className="border-b border-slate-100 pb-4">
              <span className="font-semibold text-indigo-600 text-xs uppercase tracking-wider">
                Application Form
              </span>
              <h3 className="mt-1 font-bold text-xl text-slate-900">{selectedJob.title}</h3>
              <p className="mt-1 text-slate-500 text-sm">
                {selectedJob.department} · {selectedJob.location}
              </p>
            </div>

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div>
                <label htmlFor="full-name" className="block font-medium text-slate-700 text-sm">
                  Full Name
                </label>
                <input
                  id="full-name"
                  type="text"
                  required
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Zain Hissam"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
                />
              </div>

              <div>
                <label htmlFor="email" className="block font-medium text-slate-700 text-sm">
                  Email Address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="zain@example.com"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm outline-none transition focus:border-indigo-600 focus:ring-2 focus:ring-indigo-600/15"
                />
              </div>

              <div>
                <label htmlFor="cv-upload" className="block font-medium text-slate-700 text-sm">
                  PDF CV Upload (Max 5 MB)
                </label>
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDragging(true);
                  }}
                  onDragLeave={() => setIsDragging(false)}
                  onDrop={handleDrop}
                  className={`mt-1.5 rounded-xl border-2 border-dashed p-5 text-center transition ${
                    isDragging
                      ? "border-indigo-600 bg-indigo-50/70"
                      : "border-slate-300 bg-slate-50/70 hover:border-indigo-400"
                  }`}
                >
                  {cvFile ? (
                    <div className="flex items-center justify-between gap-3 rounded-lg bg-white p-3 shadow-sm">
                      <div className="flex items-center gap-2.5 text-left">
                        <FileText className="h-5 w-5 shrink-0 text-indigo-600" />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-slate-800 text-sm">
                            {cvFile.name}
                          </p>
                          <p className="text-slate-500 text-xs">
                            {(cvFile.size / 1024 / 1024).toFixed(2)} MB
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setCvFile(null)}
                        className="rounded-lg p-1.5 text-slate-400 transition hover:bg-red-50 hover:text-red-600"
                        title="Remove file"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  ) : (
                    <label htmlFor="cv-upload" className="flex cursor-pointer flex-col items-center">
                      <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-indigo-600">
                        <FileUp className="h-5 w-5" />
                      </div>
                      <span className="mt-2.5 font-medium text-slate-700 text-sm">
                        Drag & drop your PDF or <span className="text-indigo-600">browse</span>
                      </span>
                      <span className="mt-0.5 text-slate-500 text-xs">PDF only, up to 5 MB</span>
                      <input
                        id="cv-upload"
                        type="file"
                        accept="application/pdf,.pdf"
                        onChange={(e) => setCvFile(e.target.files?.[0] ?? null)}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {error && (
                <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700 text-sm">
                  {error}
                </div>
              )}

              {result && (
                <div className="rounded-xl border border-emerald-200 bg-emerald-50/80 p-4 text-emerald-950 text-sm">
                  <div className="flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 font-semibold text-emerald-800">
                      <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                      Application Screened!
                    </span>
                    <span className="rounded-full bg-emerald-600 px-2.5 py-0.5 font-bold text-white text-xs">
                      {result.match_score}% Match
                    </span>
                  </div>
                  <p className="mt-2 text-emerald-800 text-xs leading-relaxed">{result.summary}</p>
                  {result.skills?.length > 0 && (
                    <div className="mt-2.5 flex flex-wrap gap-1">
                      {result.skills.slice(0, 6).map((skill) => (
                        <span
                          key={skill}
                          className="rounded bg-white px-2 py-0.5 font-medium text-emerald-700 text-xs shadow-xs"
                        >
                          {skill}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              )}

              <button
                type="submit"
                disabled={isSubmitting}
                className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-4 py-3 font-semibold text-sm text-white shadow-md shadow-indigo-500/20 transition hover:from-indigo-700 hover:to-violet-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Uploading & Screening with AI...
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    Submit & Screen Application
                  </>
                )}
              </button>
            </form>
          </div>
        </section>
      </main>
    </div>
  );
}
