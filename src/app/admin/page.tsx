"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  Award,
  Check,
  Download,
  ExternalLink,
  Loader2,
  RefreshCw,
  Search,
  Sparkles,
  Users,
  Wand2,
  X,
} from "lucide-react";

import { JOB_VACANCIES } from "@/lib/jobs";

interface Candidate {
  id: string;
  name: string;
  email: string;
  position: string;
  skills: string[];
  match_score: number;
  status: "pending" | "shortlisted" | "rejected";
  cv_url: string;
  summary: string | null;
  created_at: string;
}

export default function AdminDashboardPage() {
  const [candidates, setCandidates] = useState<Candidate[]>([]);
  const [selectedPosition, setSelectedPosition] = useState<string>("all");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState<string>("");
  const [isLoading, setIsLoading] = useState(true);
  const [isAutoShortlisting, setIsAutoShortlisting] = useState(false);
  const [updatingId, setUpdatingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const fetchCandidates = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams();
      if (selectedPosition !== "all") {
        params.set("position", selectedPosition);
      }
      const response = await fetch(`/api/candidates?${params.toString()}`);
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to load candidates.");
      }
      setCandidates(data.candidates ?? []);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load candidates.");
    } finally {
      setIsLoading(false);
    }
  }, [selectedPosition]);

  useEffect(() => {
    fetchCandidates();
  }, [fetchCandidates]);

  async function updateStatus(id: string, status: "shortlisted" | "rejected") {
    setUpdatingId(id);
    try {
      const response = await fetch(`/api/candidates/${id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status }),
      });
      const data = await response.json();
      if (!response.ok) {
        throw new Error(data.error || "Failed to update status.");
      }
      setCandidates((prev) =>
        prev.map((c) => (c.id === id ? { ...c, status: data.candidate.status } : c)),
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update candidate status.");
    } finally {
      setUpdatingId(null);
    }
  }

  // Automation: Auto-shortlist all pending candidates with match_score >= 80
  async function handleAutoShortlist() {
    const eligible = candidates.filter(
      (c) => c.status === "pending" && c.match_score >= 80,
    );
    if (eligible.length === 0) return;

    setIsAutoShortlisting(true);
    try {
      await Promise.all(
        eligible.map((c) =>
          fetch(`/api/candidates/${c.id}`, {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ status: "shortlisted" }),
          }),
        ),
      );
      await fetchCandidates();
    } catch {
      setError("Failed to auto-shortlist some candidates.");
    } finally {
      setIsAutoShortlisting(false);
    }
  }

  // Automation: Export filtered candidates to CSV
  function handleExportCsv() {
    const headers = ["Name", "Email", "Position", "Match Score", "Status", "Skills", "CV URL"];
    const rows = filteredCandidates.map((c) => [
      `"${c.name.replace(/"/g, '""')}"`,
      `"${c.email}"`,
      `"${c.position}"`,
      c.match_score,
      c.status,
      `"${(c.skills ?? []).join(", ")}"`,
      `"${c.cv_url}"`,
    ]);
    const csv = [headers.join(","), ...rows.map((r) => r.join(","))].join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `candidates_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  const filteredCandidates = useMemo(() => {
    return candidates.filter((c) => {
      if (statusFilter !== "all" && c.status !== statusFilter) return false;
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const inName = c.name.toLowerCase().includes(q);
        const inEmail = c.email.toLowerCase().includes(q);
        const inSkills = (c.skills ?? []).some((s) => s.toLowerCase().includes(q));
        if (!inName && !inEmail && !inSkills) return false;
      }
      return true;
    });
  }, [candidates, statusFilter, searchQuery]);

  const totalApplicants = candidates.length;
  const topMatches = candidates.filter((c) => c.match_score >= 75).length;
  const shortlistedCount = candidates.filter((c) => c.status === "shortlisted").length;
  const avgScore =
    totalApplicants > 0
      ? Math.round(candidates.reduce((sum, c) => sum + c.match_score, 0) / totalApplicants)
      : 0;
  const pendingTopCount = candidates.filter(
    (c) => c.status === "pending" && c.match_score >= 80,
  ).length;

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-indigo-50/30 text-slate-900">
      <header className="sticky top-0 z-20 border-b border-slate-200/80 bg-white/85 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-indigo-600 to-violet-600 text-white shadow-md shadow-indigo-500/20">
              <Sparkles className="h-5 w-5" />
            </div>
            <div>
              <h1 className="font-bold text-base tracking-tight text-slate-900">
                TalentAI <span className="text-indigo-600">HR Admin</span>
              </h1>
              <p className="text-slate-500 text-xs">
                AI-Ranked Candidates & Automated Screening Pipeline
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {pendingTopCount > 0 && (
              <button
                type="button"
                disabled={isAutoShortlisting}
                onClick={handleAutoShortlist}
                className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 font-semibold text-sm text-white shadow-sm transition hover:bg-emerald-700 disabled:opacity-60"
              >
                <Wand2 className="h-4 w-4" />
                Auto-Shortlist 80%+ ({pendingTopCount})
              </button>
            )}
            <button
              type="button"
              onClick={handleExportCsv}
              disabled={filteredCandidates.length === 0}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2 font-medium text-slate-700 text-sm transition hover:bg-slate-100 disabled:opacity-50"
            >
              <Download className="h-4 w-4" />
              Export CSV
            </button>
            <button
              type="button"
              onClick={fetchCandidates}
              className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 font-medium text-slate-700 text-sm transition hover:bg-slate-100"
            >
              <RefreshCw className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`} />
              Refresh
            </button>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-indigo-600 to-violet-600 px-3.5 py-2 font-semibold text-sm text-white shadow-sm transition hover:from-indigo-700 hover:to-violet-700"
            >
              <ArrowLeft className="h-4 w-4" />
              Candidate Portal
            </Link>
          </div>
        </div>
      </header>

      <main className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6">
        {/* KPI Cards */}
        <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-sm">
              <span>Total Applicants</span>
              <div className="rounded-lg bg-indigo-50 p-2 text-indigo-600">
                <Users className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 font-bold text-3xl text-slate-900">{totalApplicants}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-sm">
              <span>Top Matches (75%+)</span>
              <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
                <Award className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 font-bold text-3xl text-emerald-600">{topMatches}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-sm">
              <span>Shortlisted</span>
              <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
                <Check className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 font-bold text-3xl text-blue-600">{shortlistedCount}</p>
          </div>
          <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
            <div className="flex items-center justify-between text-slate-500 text-sm">
              <span>Average Match Score</span>
              <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
                <Sparkles className="h-4 w-4" />
              </div>
            </div>
            <p className="mt-2 font-bold text-3xl text-slate-900">{avgScore}%</p>
          </div>
        </section>

        {/* Filter & Table */}
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-4 border-b border-slate-200 px-6 py-4">
            <h2 className="font-bold text-lg text-slate-900">Ranked Candidates</h2>
            <div className="flex flex-wrap items-center gap-3">
              <div className="relative">
                <Search className="absolute top-2.5 left-3 h-4 w-4 text-slate-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search name, email, skill..."
                  className="rounded-xl border border-slate-300 py-1.5 pr-3 pl-9 text-sm outline-none focus:border-indigo-600"
                />
              </div>
              <select
                aria-label="Filter by position"
                value={selectedPosition}
                onChange={(e) => setSelectedPosition(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-600"
              >
                <option value="all">All Positions</option>
                {JOB_VACANCIES.map((job) => (
                  <option key={job.id} value={job.title}>
                    {job.title}
                  </option>
                ))}
              </select>
              <select
                aria-label="Filter by status"
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm outline-none focus:border-indigo-600"
              >
                <option value="all">All Statuses</option>
                <option value="pending">Pending</option>
                <option value="shortlisted">Shortlisted</option>
                <option value="rejected">Rejected</option>
              </select>
            </div>
          </div>

          {error && (
            <div className="m-6 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-red-700 text-sm">
              {error}
            </div>
          )}

          {isLoading ? (
            <div className="flex items-center justify-center py-16 text-slate-500">
              <Loader2 className="mr-2 h-5 w-5 animate-spin text-indigo-600" />
              Loading candidates...
            </div>
          ) : filteredCandidates.length === 0 ? (
            <div className="py-16 text-center text-slate-500 text-sm">
              No candidates match your filters.
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-sm">
                <thead className="border-b border-slate-200 bg-slate-50/80 text-slate-600 text-xs uppercase">
                  <tr>
                    <th className="px-6 py-3.5">Candidate</th>
                    <th className="px-6 py-3.5">Position</th>
                    <th className="px-6 py-3.5">Skills & AI Summary</th>
                    <th className="px-6 py-3.5">Match Score</th>
                    <th className="px-6 py-3.5">Status</th>
                    <th className="px-6 py-3.5">CV</th>
                    <th className="px-6 py-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {filteredCandidates.map((candidate) => (
                    <tr key={candidate.id} className="transition hover:bg-indigo-50/30">
                      <td className="px-6 py-4">
                        <div className="font-semibold text-slate-900">{candidate.name}</div>
                        <div className="text-slate-500 text-xs">{candidate.email}</div>
                      </td>
                      <td className="px-6 py-4 font-medium text-slate-700">{candidate.position}</td>
                      <td className="px-6 py-4">
                        <div className="flex max-w-xs flex-wrap gap-1">
                          {(candidate.skills ?? []).slice(0, 5).map((skill) => (
                            <span
                              key={skill}
                              className="rounded-md bg-indigo-50 px-2 py-0.5 font-medium text-indigo-700 text-xs"
                            >
                              {skill}
                            </span>
                          ))}
                        </div>
                        {candidate.summary && (
                          <p className="mt-1.5 max-w-xs line-clamp-2 text-slate-500 text-xs">
                            {candidate.summary}
                          </p>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-3 py-1 font-bold text-xs ${
                            candidate.match_score >= 75
                              ? "bg-emerald-100 text-emerald-800"
                              : candidate.match_score >= 50
                                ? "bg-amber-100 text-amber-800"
                                : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {candidate.match_score}%
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-0.5 font-semibold text-xs capitalize ${
                            candidate.status === "shortlisted"
                              ? "bg-blue-100 text-blue-800"
                              : candidate.status === "rejected"
                                ? "bg-red-100 text-red-800"
                                : "bg-slate-100 text-slate-700"
                          }`}
                        >
                          {candidate.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <a
                          href={candidate.cv_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-semibold text-indigo-600 text-xs hover:text-indigo-800 hover:underline"
                        >
                          View CV
                          <ExternalLink className="h-3.5 w-3.5" />
                        </a>
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div className="inline-flex items-center gap-2">
                          <button
                            type="button"
                            disabled={
                              updatingId === candidate.id || candidate.status === "shortlisted"
                            }
                            onClick={() => updateStatus(candidate.id, "shortlisted")}
                            className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 px-3 py-1.5 font-medium text-white text-xs shadow-xs transition hover:bg-emerald-700 disabled:opacity-45"
                          >
                            <Check className="h-3.5 w-3.5" />
                            Shortlist
                          </button>
                          <button
                            type="button"
                            disabled={
                              updatingId === candidate.id || candidate.status === "rejected"
                            }
                            onClick={() => updateStatus(candidate.id, "rejected")}
                            className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 font-medium text-white text-xs shadow-xs transition hover:bg-red-700 disabled:opacity-45"
                          >
                            <X className="h-3.5 w-3.5" />
                            Reject
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
