"use client";

import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FileText,
  Plus,
  Upload,
  Search,
  Eye,
  Pencil,
  Download,
  Trash2,
  X,
  Calendar,
  AlertTriangle,
  RefreshCw,
  ArrowUpDown,
  Copy,
  FileEdit,
} from "lucide-react";
import { recordDownload } from "@/lib/downloads";

// ---------------------------------------------------------------------------
// Types & Storage Keys
// ---------------------------------------------------------------------------

export type DocumentCategory =
  | "Brand Guide"
  | "Print Spec"
  | "Brief"
  | "Proposal"
  | "Invoice";

export type DocumentStatus = "Draft" | "Review" | "Final" | "Print Ready";

export interface StudioDocument {
  id: string;
  title: string;
  category: DocumentCategory;
  status: DocumentStatus;
  format: string; // e.g. "PDF", "DOCX", "TXT", "MD"
  pages?: number;
  sizeLabel: string;
  updatedAt: string;
  content: string;
  downloadUrl?: string;
}

const DOCS_STORAGE_KEY = "artystry_documents";
const DOCS_SEED_KEY = "artystry_documents_seeded_v1";

const CATEGORIES: DocumentCategory[] = [
  "Brand Guide",
  "Print Spec",
  "Brief",
  "Proposal",
  "Invoice",
];

const STATUSES: DocumentStatus[] = ["Draft", "Review", "Final", "Print Ready"];

const DEFAULT_DOCUMENTS: StudioDocument[] = [
  {
    id: "default-doc-1",
    title: "Ceylon Tea Brand Guidelines",
    category: "Brand Guide",
    status: "Final",
    format: "PDF",
    pages: 12,
    sizeLabel: "4.1 MB",
    updatedAt: "2026-12-27T16:00:00.000Z",
    content:
      "Primary brand identity guidelines covering logo clear-space rules, deep emerald (#064e3b) and gold (#d4af37) palette ratios, typography hierarchy, and retail packaging placement.",
  },
  {
    id: "default-doc-2",
    title: "Packaging Print Specifications",
    category: "Print Spec",
    status: "Print Ready",
    format: "PDF",
    pages: 4,
    sizeLabel: "1.8 MB",
    updatedAt: "2026-12-26T14:20:00.000Z",
    content:
      "Folding carton dieline tolerances (120 × 80 × 180 mm), 3 mm bleed, CMYK color profile, matte lamination finish, and spot gold foil stamping notes for print vendor.",
  },
  {
    id: "default-doc-3",
    title: "Client Creative Brief — 2027 Launch",
    category: "Brief",
    status: "Draft",
    format: "DOCX",
    pages: 3,
    sizeLabel: "620 KB",
    updatedAt: "2026-12-25T10:15:00.000Z",
    content:
      "Objectives, target audience, key deliverables (logo suite, rigid box packaging, social launch templates, promo teaser video), and review milestones.",
  },
];

type SortOption = "newest" | "oldest" | "title";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDate(iso: string): string {
  try {
    return new Date(iso).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  } catch {
    return iso;
  }
}

function getStatusBadge(status: DocumentStatus): string {
  switch (status) {
    case "Final":
      return "bg-emerald-500/12 text-emerald-700 border-emerald-500/20";
    case "Print Ready":
      return "bg-sky-500/12 text-sky-700 border-sky-500/20";
    case "Review":
      return "bg-amber-500/12 text-amber-700 border-amber-500/20";
    case "Draft":
    default:
      return "bg-zinc-500/12 text-zinc-700 border-zinc-500/20";
  }
}

function readDocs(): StudioDocument[] {
  try {
    const raw = localStorage.getItem(DOCS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeDocs(items: StudioDocument[]): void {
  try {
    localStorage.setItem(DOCS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 48);
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function DocumentsWorkspace() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [docs, setDocs] = useState<StudioDocument[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [activeTab, setActiveTab] = useState<"all" | DocumentCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  // Modals
  const [viewingDoc, setViewingDoc] = useState<StudioDocument | null>(null);
  const [editorOpen, setEditorOpen] = useState(false);
  const [editingDoc, setEditingDoc] = useState<StudioDocument | null>(null);
  const [docTitle, setDocTitle] = useState("");
  const [docCategory, setDocCategory] = useState<DocumentCategory>("Brief");
  const [docStatus, setDocStatus] = useState<DocumentStatus>("Draft");
  const [docFormat, setDocFormat] = useState("PDF");
  const [docContent, setDocContent] = useState("");
  const [deletingDoc, setDeletingDoc] = useState<StudioDocument | null>(null);

  // Toast
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  useEffect(() => {
    const existing = readDocs();
    const alreadySeeded = localStorage.getItem(DOCS_SEED_KEY) === "true";

    if (existing.length > 0) {
      setDocs(existing);
      if (!alreadySeeded) {
        localStorage.setItem(DOCS_SEED_KEY, "true");
      }
    } else if (!alreadySeeded) {
      setDocs(DEFAULT_DOCUMENTS);
      writeDocs(DEFAULT_DOCUMENTS);
      localStorage.setItem(DOCS_SEED_KEY, "true");
    } else {
      setDocs([]);
    }

    setIsLoaded(true);
  }, []);

  const persist = (next: StudioDocument[]) => {
    setDocs(next);
    writeDocs(next);
  };

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: docs.length };
    CATEGORIES.forEach((cat) => {
      map[cat] = docs.filter((d) => d.category === cat).length;
    });
    return map;
  }, [docs]);

  const filteredDocs = useMemo(() => {
    const filtered = docs.filter((doc) => {
      if (activeTab !== "all" && doc.category !== activeTab) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        doc.title.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.status.toLowerCase().includes(q) ||
        doc.content.toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.updatedAt).getTime() - new Date(b.updatedAt).getTime()
          );
        case "title":
          return a.title.localeCompare(b.title);
        case "newest":
        default:
          return (
            new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime()
          );
      }
    });
  }, [docs, activeTab, searchQuery, sortBy]);

  // Create / Edit handlers
  const openCreateModal = () => {
    setEditingDoc(null);
    setDocTitle("");
    setDocCategory("Brief");
    setDocStatus("Draft");
    setDocFormat("PDF");
    setDocContent("");
    setEditorOpen(true);
  };

  const openEditModal = (doc: StudioDocument) => {
    setEditingDoc(doc);
    setDocTitle(doc.title);
    setDocCategory(doc.category);
    setDocStatus(doc.status);
    setDocFormat(doc.format);
    setDocContent(doc.content);
    setEditorOpen(true);
  };

  const handleSaveDoc = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = docTitle.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();
    const kb = Math.max(1, Math.ceil((docContent.length || 120) / 1024));

    if (editingDoc) {
      const next = docs.map((d) =>
        d.id === editingDoc.id
          ? {
              ...d,
              title: trimmed,
              category: docCategory,
              status: docStatus,
              format: docFormat,
              content: docContent,
              updatedAt: now,
            }
          : d
      );
      persist(next);
      showToast("Document updated");
    } else {
      const created: StudioDocument = {
        id: `doc-${Date.now()}`,
        title: trimmed,
        category: docCategory,
        status: docStatus,
        format: docFormat,
        pages: Math.max(1, Math.ceil(docContent.length / 1500)),
        sizeLabel: `${kb} KB`,
        updatedAt: now,
        content: docContent,
      };
      persist([created, ...docs]);
      showToast("Document created");
    }

    setEditorOpen(false);
  };

  const handleUploadFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const ext = file.name.split(".").pop()?.toUpperCase() || "DOC";
    const baseTitle = file.name.replace(/\.[^/.]+$/, "");
    const sizeLabel =
      file.size >= 1024 * 1024
        ? `${(file.size / (1024 * 1024)).toFixed(1)} MB`
        : `${Math.max(1, Math.round(file.size / 1024))} KB`;

    const isTextReadable =
      file.type.startsWith("text/") ||
      file.name.endsWith(".md") ||
      file.name.endsWith(".txt");

    const addDoc = (content: string) => {
      const newDoc: StudioDocument = {
        id: `doc-${Date.now()}`,
        title: baseTitle,
        category: ext === "PDF" ? "Brand Guide" : "Brief",
        status: "Draft",
        format: ext,
        pages: 1,
        sizeLabel,
        updatedAt: new Date().toISOString(),
        content,
      };
      persist([newDoc, ...docs]);
      showToast(`Uploaded "${file.name}"`);
    };

    if (isTextReadable) {
      const reader = new FileReader();
      reader.onload = () => addDoc(String(reader.result || ""));
      reader.readAsText(file);
    } else {
      addDoc(
        `Uploaded file "${file.name}" (${sizeLabel}). Full binary preview and editing require backend storage/PDF parsing.`
      );
    }

    e.target.value = "";
  };

  const handleDownload = (doc: StudioDocument) => {
    const ext =
      doc.format.toLowerCase() === "md" || doc.format.toLowerCase() === "txt"
        ? doc.format.toLowerCase()
        : "txt";
    const fileName = `${slugify(doc.title) || "document"}.${ext}`;
    const payload = `${doc.title}\nCategory: ${doc.category} | Status: ${doc.status}\nUpdated: ${formatDate(doc.updatedAt)}\n\n${doc.content}`;

    const blob = new Blob([payload], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);

    recordDownload({
      fileName,
      format: doc.format,
      category: "document",
      source: "Documents",
      sizeLabel: doc.sizeLabel || `${Math.max(1, Math.round(blob.size / 1024))} KB`,
      sizeBytes: blob.size,
      payloadText: payload,
      previewColor: "#18181b",
      notes: doc.content.slice(0, 160),
    });

    showToast("Downloaded & saved to My Downloads");
  };

  const handleCopyContent = (content: string) => {
    navigator.clipboard?.writeText(content).catch(() => {});
    showToast("Document text copied");
  };

  const handleConfirmDelete = () => {
    if (!deletingDoc) return;
    persist(docs.filter((d) => d.id !== deletingDoc.id));
    if (viewingDoc?.id === deletingDoc.id) setViewingDoc(null);
    setDeletingDoc(null);
    showToast("Document deleted");
  };

  const handleLoadSamples = () => {
    persist(DEFAULT_DOCUMENTS);
    localStorage.setItem(DOCS_SEED_KEY, "true");
    showToast("Sample documents restored");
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
        className="pointer-events-none fixed -top-24 left-1/4 h-96 w-96 rounded-full bg-slate-300/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-56 right-1/5 h-80 w-80 rounded-full bg-emerald-200/20 blur-3xl"
        aria-hidden="true"
      />

      <input
        ref={fileInputRef}
        type="file"
        accept=".pdf,.doc,.docx,.txt,.md"
        onChange={handleUploadFile}
        className="hidden"
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-medium tracking-tight text-zinc-950 sm:text-4xl">
              Documents
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Manage your brand guidelines, print specifications, creative
              briefs, proposals, and studio documents.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-5 py-2.5 text-sm font-medium text-zinc-900 shadow-[0_8px_24px_rgba(0,0,0,0.06),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition hover:bg-white/90"
            >
              <Upload className="h-4 w-4" />
              Upload File
            </button>

            <button
              type="button"
              onClick={openCreateModal}
              className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" />
              New Document
            </button>
          </div>
        </div>

        {/* Filter, Search & Sort */}
        {isLoaded && docs.length > 0 && (
          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-white/80 bg-white/65 p-3 shadow-[0_8px_30px_rgba(0,0,0,0.04)] backdrop-blur-xl lg:flex-row lg:items-center lg:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {(["all", ...CATEGORIES] as const).map((tab) => {
                const active = activeTab === tab;
                const label = tab === "all" ? "All" : tab;
                return (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setActiveTab(tab)}
                    className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                      active
                        ? "bg-zinc-950 text-white shadow-sm"
                        : "text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-900"
                    }`}
                  >
                    <span>{label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                        active
                          ? "bg-white/20 text-white"
                          : "bg-zinc-200/70 text-zinc-600"
                      }`}
                    >
                      {counts[tab] || 0}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
              <div className="relative w-full sm:w-64">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search documents..."
                  className="w-full rounded-xl border border-zinc-200/80 bg-white/80 py-2 pl-9 pr-3 text-sm outline-none transition focus:border-zinc-400 focus:bg-white"
                />
              </div>

              <div className="relative inline-flex items-center">
                <ArrowUpDown className="pointer-events-none absolute left-3 h-3.5 w-3.5 text-zinc-400" />
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as SortOption)}
                  className="w-full appearance-none rounded-xl border border-zinc-200/80 bg-white/80 py-2 pl-8 pr-8 text-xs font-medium text-zinc-700 outline-none focus:border-zinc-400 sm:w-auto sm:text-sm"
                >
                  <option value="newest">Newest first</option>
                  <option value="oldest">Oldest first</option>
                  <option value="title">Title (A–Z)</option>
                </select>
              </div>
            </div>
          </div>
        )}

        {/* Content */}
        <div className="mt-8">
          {!isLoaded ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-64 animate-pulse rounded-3xl border border-white/70 bg-white/60 backdrop-blur-xl"
                />
              ))}
            </div>
          ) : docs.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-3xl border border-white/80 bg-white/65 px-6 py-20 text-center shadow-[0_12px_40px_rgba(0,0,0,0.05)] backdrop-blur-xl"
            >
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200/80 bg-white/90 shadow-sm">
                <FileText className="h-7 w-7 text-zinc-400" />
              </div>
              <h2 className="text-xl font-medium tracking-tight text-zinc-900">
                No documents yet
              </h2>
              <p className="mt-2 max-w-sm text-sm text-zinc-500">
                Create a new creative brief, print specification, or upload an
                existing document to keep everything organized.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={openCreateModal}
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800"
                >
                  <Plus className="h-4 w-4" />
                  New Document
                </button>
                <Link
                  href="/pdf-editor"
                  className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-6 py-2.5 text-sm font-medium text-zinc-900 shadow-sm backdrop-blur-xl transition hover:bg-white/90"
                >
                  <FileEdit className="h-4 w-4" />
                  Open PDF Editor
                </Link>
              </div>

              <button
                type="button"
                onClick={handleLoadSamples}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-900"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Load sample documents
              </button>
            </motion.div>
          ) : filteredDocs.length === 0 ? (
            <div className="rounded-3xl border border-white/80 bg-white/60 px-6 py-16 text-center backdrop-blur-xl">
              <p className="text-sm font-medium text-zinc-700">
                No documents match your current filter.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab("all");
                  setSearchQuery("");
                }}
                className="mt-3 text-xs font-medium text-zinc-900 underline underline-offset-4 hover:text-zinc-600"
              >
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              <AnimatePresence mode="popLayout">
                {filteredDocs.map((doc) => (
                  <motion.article
                    layout
                    key={doc.id}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96 }}
                    className="flex flex-col rounded-3xl border border-white/80 bg-white/75 p-5 shadow-[0_10px_32px_rgba(0,0,0,0.05)] backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(0,0,0,0.09)]"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-zinc-950 text-white shadow-sm">
                        <FileText className="h-5 w-5" />
                      </div>
                      <div className="flex flex-wrap items-center justify-end gap-1.5">
                        <span className="rounded-full border border-zinc-200/80 bg-white px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                          {doc.format}
                        </span>
                        <span
                          className={`rounded-full border px-2.5 py-0.5 text-[10px] font-medium ${getStatusBadge(
                            doc.status
                          )}`}
                        >
                          {doc.status}
                        </span>
                      </div>
                    </div>

                    <div className="mt-4">
                      <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                        {doc.category}
                      </span>
                      <h3 className="mt-1 line-clamp-1 text-base font-medium text-zinc-950">
                        {doc.title}
                      </h3>
                      <p className="mt-2 line-clamp-3 text-xs leading-relaxed text-zinc-600">
                        {doc.content || "No content preview available."}
                      </p>
                    </div>

                    <div className="mt-4 flex items-center justify-between text-[11px] text-zinc-400">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3 w-3" />
                        {formatDate(doc.updatedAt)}
                      </span>
                      <span>
                        {doc.pages ? `${doc.pages}p · ` : ""}
                        {doc.sizeLabel}
                      </span>
                    </div>

                    <div className="mt-auto pt-4">
                      <div className="flex items-center gap-2 border-t border-zinc-200/70 pt-3.5">
                        <button
                          type="button"
                          onClick={() => setViewingDoc(doc)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200/80 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition hover:bg-zinc-50"
                        >
                          <Eye className="h-3.5 w-3.5" />
                          View
                        </button>
                        <button
                          type="button"
                          onClick={() => openEditModal(doc)}
                          className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-3 py-2 text-xs font-medium text-white transition hover:bg-zinc-800"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                          Edit
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDownload(doc)}
                          title="Download"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200/80 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                        >
                          <Download className="h-3.5 w-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeletingDoc(doc)}
                          title="Delete"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-red-200/70 bg-red-50/70 text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </motion.article>
                ))}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      {/* View Document Modal */}
      <AnimatePresence>
        {viewingDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewingDoc(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[85vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-3 border-b border-zinc-200/70 px-6 py-4">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                    {viewingDoc.category} · {viewingDoc.format} ·{" "}
                    {viewingDoc.status}
                  </span>
                  <h3 className="text-base font-medium text-zinc-950">
                    {viewingDoc.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingDoc(null)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <pre className="whitespace-pre-wrap font-sans text-sm leading-relaxed text-zinc-700">
                  {viewingDoc.content}
                </pre>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/70 px-6 py-4">
                <button
                  type="button"
                  onClick={() => handleCopyContent(viewingDoc.content)}
                  className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-600 hover:text-zinc-950"
                >
                  <Copy className="h-3.5 w-3.5" />
                  Copy Text
                </button>
                <div className="flex items-center gap-2">
                  <Link
                    href="/pdf-editor"
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
                  >
                    <FileEdit className="h-3.5 w-3.5" />
                    PDF Editor
                  </Link>
                  <button
                    type="button"
                    onClick={() => handleDownload(viewingDoc)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create / Edit Document Modal */}
      <AnimatePresence>
        {editorOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditorOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={handleSaveDoc}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between border-b border-zinc-200/70 px-6 py-4">
                <h3 className="text-base font-medium text-zinc-950">
                  {editingDoc ? "Edit Document" : "New Document"}
                </h3>
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-6">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Title *
                  </label>
                  <input
                    type="text"
                    required
                    value={docTitle}
                    onChange={(e) => setDocTitle(e.target.value)}
                    placeholder="e.g. Packaging Print Spec Sheet"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
                  />
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                      Category
                    </label>
                    <select
                      value={docCategory}
                      onChange={(e) =>
                        setDocCategory(e.target.value as DocumentCategory)
                      }
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-zinc-400"
                    >
                      {CATEGORIES.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                      Status
                    </label>
                    <select
                      value={docStatus}
                      onChange={(e) =>
                        setDocStatus(e.target.value as DocumentStatus)
                      }
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-zinc-400"
                    >
                      {STATUSES.map((s) => (
                        <option key={s} value={s}>
                          {s}
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                      Format
                    </label>
                    <select
                      value={docFormat}
                      onChange={(e) => setDocFormat(e.target.value)}
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-zinc-400"
                    >
                      <option value="PDF">PDF</option>
                      <option value="DOCX">DOCX</option>
                      <option value="MD">MD</option>
                      <option value="TXT">TXT</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Content / Notes
                  </label>
                  <textarea
                    rows={7}
                    value={docContent}
                    onChange={(e) => setDocContent(e.target.value)}
                    placeholder="Write your brief, specification, or brand notes here..."
                    className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm leading-relaxed outline-none focus:border-zinc-400"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-zinc-200/70 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setEditorOpen(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-zinc-950 px-5 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  {editingDoc ? "Save Changes" : "Create Document"}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingDoc && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeletingDoc(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl"
            >
              <div className="mb-3 flex h-11 w-11 items-center justify-center rounded-2xl bg-red-50 text-red-600">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <h3 className="text-base font-medium text-zinc-950">
                Delete Document?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                Are you sure you want to delete{" "}
                <span className="font-medium text-zinc-800">
                  {deletingDoc.title}
                </span>
                ? This action cannot be undone.
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeletingDoc(null)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDelete}
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700"
                >
                  Delete
                </button>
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