"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Bug,
  Upload,
  X,
  Send,
  Trash2,
  Eye,
  Clock,
  CheckCircle2,
  LifeBuoy,
  Image as ImageIcon,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Types & Constants
// ---------------------------------------------------------------------------

type Severity = "Low" | "Medium" | "High" | "Critical";

interface IssueReport {
  id: string;
  title: string;
  tool: string;
  severity: Severity;
  description: string;
  steps?: string;
  screenshotName?: string;
  screenshotPreview?: string;
  deviceInfo?: string;
  createdAt: string;
  status: "Submitted" | "In Review" | "Resolved";
}

const ISSUES_STORAGE_KEY = "artystry_issue_reports";

const TOOLS = [
  "Packaging Designer",
  "Logo Designer",
  "Logo Studio",
  "Brand Identity Designer",
  "Social Media Designer",
  "PDF Editor",
  "Video Editor",
  "My Assets",
  "My Projects",
  "Brand Kits",
  "My Downloads",
  "AI Generation History",
  "Documents",
  "Settings / Pricing",
  "Other",
];

const SEVERITIES: Severity[] = ["Low", "Medium", "High", "Critical"];

function getSeverityStyle(severity: Severity): string {
  switch (severity) {
    case "Critical":
      return "bg-red-500/15 text-red-700 border-red-500/25";
    case "High":
      return "bg-orange-500/15 text-orange-700 border-orange-500/25";
    case "Medium":
      return "bg-amber-500/15 text-amber-700 border-amber-500/25";
    case "Low":
    default:
      return "bg-zinc-500/12 text-zinc-700 border-zinc-500/20";
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function ReportIssuesWorkspace() {
  const fileRef = useRef<HTMLInputElement | null>(null);

  const [issues, setIssues] = useState<IssueReport[]>([]);
  const [title, setTitle] = useState("");
  const [tool, setTool] = useState("Packaging Designer");
  const [severity, setSeverity] = useState<Severity>("Medium");
  const [description, setDescription] = useState("");
  const [steps, setSteps] = useState("");
  const [includeDeviceInfo, setIncludeDeviceInfo] = useState(true);
  const [screenshotName, setScreenshotName] = useState<string | undefined>();
  const [screenshotPreview, setScreenshotPreview] = useState<
    string | undefined
  >();

  const [viewingIssue, setViewingIssue] = useState<IssueReport | null>(null);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(ISSUES_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setIssues(parsed);
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  const persist = (next: IssueReport[]) => {
    setIssues(next);
    try {
      localStorage.setItem(ISSUES_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Fallback if screenshot makes localStorage hit quota
      const stripped = next.map((item) => ({
        ...item,
        screenshotPreview: undefined,
      }));
      localStorage.setItem(ISSUES_STORAGE_KEY, JSON.stringify(stripped));
    }
  };

  const handleScreenshotChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setScreenshotName(file.name);
    if (file.size <= 1.5 * 1024 * 1024) {
      const reader = new FileReader();
      reader.onload = () => setScreenshotPreview(String(reader.result || ""));
      reader.readAsDataURL(file);
    } else {
      setScreenshotPreview(undefined);
      showToast("Image attached (preview skipped for large file)");
    }
    e.target.value = "";
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !description.trim()) return;

    const deviceInfo =
      includeDeviceInfo && typeof window !== "undefined"
        ? `Viewport ${window.innerWidth}×${window.innerHeight} · ${navigator.userAgent.slice(
            0,
            90
          )}`
        : undefined;

    const created: IssueReport = {
      id: `ISS-${Math.floor(1000 + Math.random() * 9000)}`,
      title: title.trim(),
      tool,
      severity,
      description: description.trim(),
      steps: steps.trim() || undefined,
      screenshotName,
      screenshotPreview,
      deviceInfo,
      createdAt: new Date().toISOString(),
      status: "Submitted",
    };

    persist([created, ...issues]);
    setTitle("");
    setDescription("");
    setSteps("");
    setScreenshotName(undefined);
    setScreenshotPreview(undefined);
    showToast(`Issue ${created.id} submitted`);
  };

  const handleDelete = (id: string) => {
    persist(issues.filter((i) => i.id !== id));
    if (viewingIssue?.id === id) setViewingIssue(null);
    showToast("Issue report removed");
  };

  return (
    <div className="relative min-h-screen bg-[#f8f9fb] text-zinc-900 overflow-x-hidden">
      {/* Top black fade behind fixed <Navbar /> */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-20 h-36 bg-gradient-to-b from-black/75 via-black/35 to-transparent"
        aria-hidden="true"
      />

      {/* Ambient glows */}
      <div
        className="pointer-events-none fixed -top-24 left-1/4 h-96 w-96 rounded-full bg-orange-200/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-56 right-1/5 h-80 w-80 rounded-full bg-slate-300/25 blur-3xl"
        aria-hidden="true"
      />

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        onChange={handleScreenshotChange}
        className="hidden"
      />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <div className="mb-3 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3 py-1 text-[11px] font-medium text-zinc-700 backdrop-blur-xl">
              <Bug className="h-3.5 w-3.5 text-orange-600" />
              Bug Tracker & Feedback
            </div>
            <h1 className="text-3xl font-medium tracking-tight text-zinc-950 sm:text-4xl">
              Report an Issue
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Spotted a bug or layout problem? Share the details below so we can
              investigate and fix it.
            </p>
          </div>

          <Link
            href="/help"
            className="inline-flex items-center gap-2 self-start rounded-full border border-white/80 bg-white/65 px-5 py-2.5 text-xs font-medium text-zinc-800 shadow-xs backdrop-blur-xl transition hover:bg-white/90 sm:self-auto sm:text-sm"
          >
            <LifeBuoy className="h-4 w-4" />
            Help & Support
          </Link>
        </div>

        {/* Grid */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[1.45fr_1fr]">
          {/* Issue Form */}
          <form
            onSubmit={handleSubmit}
            className="space-y-5 rounded-3xl border border-white/80 bg-white/75 p-6 shadow-[0_10px_36px_rgba(0,0,0,0.05)] backdrop-blur-xl sm:p-7"
          >
            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Issue Title *
              </label>
              <input
                type="text"
                required
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Right-side gradient resets after undo"
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
              />
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Affected Tool / Page
                </label>
                <select
                  value={tool}
                  onChange={(e) => setTool(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
                >
                  {TOOLS.map((t) => (
                    <option key={t} value={t}>
                      {t}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Severity
                </label>
                <div className="grid grid-cols-4 gap-1.5">
                  {SEVERITIES.map((lvl) => {
                    const active = severity === lvl;
                    return (
                      <button
                        key={lvl}
                        type="button"
                        onClick={() => setSeverity(lvl)}
                        className={`rounded-xl border py-2 text-[11px] font-medium transition ${
                          active
                            ? "border-zinc-950 bg-zinc-950 text-white"
                            : "border-zinc-200 bg-white text-zinc-600 hover:bg-zinc-50"
                        }`}
                      >
                        {lvl}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                What happened? *
              </label>
              <textarea
                rows={4}
                required
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the bug or unexpected behavior..."
                className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
              />
            </div>

            <div>
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Steps to Reproduce (optional)
              </label>
              <textarea
                rows={3}
                value={steps}
                onChange={(e) => setSteps(e.target.value)}
                placeholder={"1. Open Packaging Designer\n2. Select Front panel\n3. ..."}
                className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
              />
            </div>

            {/* Screenshot Attachment */}
            <div>
              <label className="mb-1.5 block text-xs font-medium text-zinc-700">
                Screenshot (optional)
              </label>
              {screenshotName ? (
                <div className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200 bg-zinc-50 px-3.5 py-2.5">
                  <div className="flex min-w-0 items-center gap-2.5">
                    {screenshotPreview ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={screenshotPreview}
                        alt="Attached screenshot"
                        className="h-10 w-10 rounded-lg object-cover border border-zinc-200"
                      />
                    ) : (
                      <ImageIcon className="h-5 w-5 text-zinc-500" />
                    )}
                    <span className="truncate text-xs font-medium text-zinc-800">
                      {screenshotName}
                    </span>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setScreenshotName(undefined);
                      setScreenshotPreview(undefined);
                    }}
                    className="rounded-full p-1 text-zinc-500 hover:bg-zinc-200"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => fileRef.current?.click()}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl border border-dashed border-zinc-300 bg-zinc-50/70 px-4 py-5 text-xs font-medium text-zinc-600 transition hover:border-zinc-400 hover:bg-zinc-100/70"
                >
                  <Upload className="h-4 w-4" />
                  Attach a screenshot (PNG, JPG, WebP)
                </button>
              )}
            </div>

            {/* Device info checkbox */}
            <label className="flex cursor-pointer items-center gap-2.5 text-xs text-zinc-600">
              <input
                type="checkbox"
                checked={includeDeviceInfo}
                onChange={(e) => setIncludeDeviceInfo(e.target.checked)}
                className="h-4 w-4 rounded border-zinc-300 accent-zinc-950"
              />
              <span>Include basic browser & viewport size info</span>
            </label>

            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-2.5 text-xs font-medium text-white shadow-sm transition hover:bg-zinc-800 sm:text-sm"
            >
              <Send className="h-4 w-4" />
              Submit Issue Report
            </button>
          </form>

          {/* Submitted Issues List */}
          <div className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-[0_10px_32px_rgba(0,0,0,0.04)] backdrop-blur-xl h-fit">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-medium text-zinc-950">
                My Submitted Issues
              </h2>
              <span className="rounded-full bg-zinc-900/5 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                {issues.length}
              </span>
            </div>

            {issues.length === 0 ? (
              <div className="mt-6 rounded-2xl border border-dashed border-zinc-300/80 bg-zinc-50/60 px-4 py-10 text-center">
                <p className="text-xs font-medium text-zinc-600">
                  No issue reports submitted yet.
                </p>
                <p className="mt-1 text-[11px] text-zinc-400">
                  Reports you submit will appear here for tracking.
                </p>
              </div>
            ) : (
              <div className="mt-4 space-y-3">
                {issues.map((issue) => (
                  <div
                    key={issue.id}
                    className="rounded-2xl border border-zinc-200/75 bg-white p-4"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-mono text-[10px] font-medium text-zinc-500">
                        {issue.id} · {issue.tool}
                      </span>
                      <span
                        className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${getSeverityStyle(
                          issue.severity
                        )}`}
                      >
                        {issue.severity}
                      </span>
                    </div>

                    <h3 className="mt-1.5 text-sm font-medium text-zinc-900">
                      {issue.title}
                    </h3>
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-500">
                      {issue.description}
                    </p>

                    <div className="mt-3 flex items-center justify-between border-t border-zinc-100 pt-2.5">
                      <div className="flex items-center gap-2 text-[10px] text-zinc-400">
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 font-medium text-emerald-700">
                          <CheckCircle2 className="h-2.5 w-2.5" />
                          {issue.status}
                        </span>
                        <span className="inline-flex items-center gap-1">
                          <Clock className="h-3 w-3" />
                          {new Date(issue.createdAt).toLocaleDateString(
                            "en-US",
                            { month: "short", day: "numeric" }
                          )}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => setViewingIssue(issue)}
                          title="View Details"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-zinc-200 text-zinc-600 hover:bg-zinc-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(issue.id)}
                          title="Remove"
                          className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-red-200/70 bg-red-50/70 text-red-600 hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>

      {/* Issue Details Modal */}
      <AnimatePresence>
        {viewingIssue && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewingIssue(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="max-h-[85vh] w-full max-w-lg overflow-y-auto rounded-3xl border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="font-mono text-[11px] text-zinc-500">
                    {viewingIssue.id} · {viewingIssue.tool}
                  </span>
                  <h3 className="text-base font-medium text-zinc-950">
                    {viewingIssue.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingIssue(null)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-4 text-xs">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 font-medium ${getSeverityStyle(
                      viewingIssue.severity
                    )}`}
                  >
                    {viewingIssue.severity}
                  </span>
                  <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 font-medium text-emerald-700">
                    {viewingIssue.status}
                  </span>
                </div>

                <div>
                  <p className="mb-1 font-medium text-zinc-900">Description</p>
                  <p className="whitespace-pre-wrap rounded-2xl bg-zinc-50 p-3.5 leading-relaxed text-zinc-600">
                    {viewingIssue.description}
                  </p>
                </div>

                {viewingIssue.steps && (
                  <div>
                    <p className="mb-1 font-medium text-zinc-900">
                      Steps to Reproduce
                    </p>
                    <p className="whitespace-pre-wrap rounded-2xl bg-zinc-50 p-3.5 leading-relaxed text-zinc-600">
                      {viewingIssue.steps}
                    </p>
                  </div>
                )}

                {viewingIssue.screenshotPreview && (
                  <div>
                    <p className="mb-1 font-medium text-zinc-900">Screenshot</p>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={viewingIssue.screenshotPreview}
                      alt="Issue screenshot"
                      className="w-full rounded-2xl border border-zinc-200"
                    />
                  </div>
                )}

                {viewingIssue.deviceInfo && (
                  <p className="rounded-xl bg-zinc-50 px-3 py-2 font-mono text-[10px] text-zinc-500">
                    {viewingIssue.deviceInfo}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Toast */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 16 }}
            className="fixed bottom-6 left-1/2 z-50 -translate-x-1/2 rounded-full border border-white/20 bg-zinc-950/90 px-4 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-md"
          >
            {toast}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}