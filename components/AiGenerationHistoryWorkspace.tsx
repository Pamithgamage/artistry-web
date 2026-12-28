"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Search,
  Download,
  Trash2,
  Pencil,
  Eye,
  X,
  Check,
  AlertTriangle,
  Star,
  Copy,
  Calendar,
  RefreshCw,
  Shapes,
  FileText,
  Image as ImageIcon,
  Video,
  Share2,
  Palette,
  ArrowUpDown,
} from "lucide-react";
import {
  type AiGenerationKind,
  type AiGenerationRecord,
  AI_HISTORY_SEED_KEY,
  readAiHistory,
  writeAiHistory,
} from "@/lib/ai-history";
import { recordDownload, type DownloadCategory } from "@/lib/downloads";

// ---------------------------------------------------------------------------
// Default Seed Data
// ---------------------------------------------------------------------------

const DEFAULT_GENERATIONS: AiGenerationRecord[] = [
  {
    id: "default-gen-1",
    title: "Minimalist Botanical Tea Emblem",
    kind: "logo",
    tool: "Logo Designer",
    prompt:
      "Minimalist luxury geometric tea leaf emblem for a Ceylon organic tea brand, deep emerald and gold aesthetic, clean vector lines on white background",
    createdAt: "2026-12-27T15:10:00.000Z",
    format: "PNG",
    sizeLabel: "640 KB",
    dimensions: "2048 × 2048 px",
    previewColor: "#064e3b",
    previewGradientEnd: "#047857",
    colors: ["#064e3b", "#d4af37", "#f8fafc"],
    isFavorite: true,
    tags: ["Logo", "Minimal", "Tea"],
  },
  {
    id: "default-gen-2",
    title: "Artystry Editorial Brand Guide",
    kind: "brand-identity",
    tool: "Brand Identity Designer",
    prompt:
      "Complete modern studio brand identity guide with serif display pairing, obsidian dark palette, stationery mockups, and logo clear-space rules",
    createdAt: "2026-12-26T17:40:00.000Z",
    format: "PDF",
    sizeLabel: "4.1 MB",
    dimensions: "A4 · 12 Pages",
    previewColor: "#09090b",
    previewGradientEnd: "#27272a",
    colors: ["#09090b", "#0f766e", "#d4af37", "#f8fafc"],
    isFavorite: true,
    tags: ["Brand Guide", "PDF"],
  },
  {
    id: "default-gen-3",
    title: "Geometric Corner Crest Vector",
    kind: "vector",
    tool: "Packaging Designer",
    prompt:
      "Clean symmetrical botanical corner badge SVG for tea box front panel with thin metallic gold stroke",
    createdAt: "2026-12-26T11:15:00.000Z",
    format: "SVG",
    sizeLabel: "18 KB",
    dimensions: "400 × 400 px",
    previewColor: "#1e293b",
    previewGradientEnd: "#0f766e",
    colors: ["#0f766e", "#d4af37"],
    svgMarkup: `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200" width="400" height="400"><rect x="20" y="20" width="160" height="160" rx="28" fill="none" stroke="#d4af37" stroke-width="4"/><circle cx="100" cy="100" r="46" fill="#0f766e" opacity="0.2"/><path d="M100 58 C122 80 122 120 100 142 C78 120 78 80 100 58 Z" fill="#0f766e"/></svg>`,
    tags: ["Vector", "SVG", "Packaging"],
  },
  {
    id: "default-gen-4",
    title: "Instagram Launch Carousel Variation",
    kind: "social",
    tool: "Social Media Designer",
    prompt:
      "Clean 4:5 editorial product announcement post with frosted glass card and subtle emerald lighting",
    createdAt: "2026-12-25T09:30:00.000Z",
    format: "PNG",
    sizeLabel: "1.2 MB",
    dimensions: "1080 × 1350 px",
    previewColor: "#0f172a",
    previewGradientEnd: "#334155",
    colors: ["#0f172a", "#38bdf8", "#f8fafc"],
    tags: ["Social", "4:5"],
  },
];

type TabFilter = "all" | "favorites" | AiGenerationKind;
type SortOption = "newest" | "oldest" | "title";

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

function formatDateTime(iso: string): string {
  try {
    return new Date(iso).toLocaleString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
      hour: "numeric",
      minute: "2-digit",
    });
  } catch {
    return iso;
  }
}

function getKindMeta(kind: AiGenerationKind) {
  switch (kind) {
    case "logo":
      return { label: "Logo", icon: Sparkles };
    case "brand-identity":
      return { label: "Brand Identity", icon: FileText };
    case "vector":
      return { label: "Vector", icon: Shapes };
    case "image":
      return { label: "Image", icon: ImageIcon };
    case "social":
      return { label: "Social", icon: Share2 };
    case "video":
      return { label: "Video", icon: Video };
  }
}

function mapKindToDownloadCategory(kind: AiGenerationKind): DownloadCategory {
  if (kind === "brand-identity") return "document";
  if (kind === "video") return "video";
  if (kind === "vector") return "packaging";
  return "image";
}

function slugify(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 48);
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function AiGenerationHistoryWorkspace() {
  const [items, setItems] = useState<AiGenerationRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [activeTab, setActiveTab] = useState<TabFilter>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals
  const [viewingItem, setViewingItem] = useState<AiGenerationRecord | null>(
    null
  );
  const [renamingItem, setRenamingItem] = useState<AiGenerationRecord | null>(
    null
  );
  const [renameValue, setRenameValue] = useState("");
  const [deletingItem, setDeletingItem] = useState<AiGenerationRecord | null>(
    null
  );
  const [confirmClearAll, setConfirmClearAll] = useState(false);

  // Toast
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  useEffect(() => {
    const existing = readAiHistory();
    const alreadySeeded = localStorage.getItem(AI_HISTORY_SEED_KEY) === "true";

    if (existing.length > 0) {
      setItems(existing);
      if (!alreadySeeded) {
        localStorage.setItem(AI_HISTORY_SEED_KEY, "true");
      }
    } else if (!alreadySeeded) {
      setItems(DEFAULT_GENERATIONS);
      writeAiHistory(DEFAULT_GENERATIONS);
      localStorage.setItem(AI_HISTORY_SEED_KEY, "true");
    } else {
      setItems([]);
    }

    setIsLoaded(true);
  }, []);

  const persist = (next: AiGenerationRecord[]) => {
    setItems(next);
    writeAiHistory(next);
  };

  const counts = useMemo(() => {
    return {
      all: items.length,
      favorites: items.filter((i) => i.isFavorite).length,
      logo: items.filter((i) => i.kind === "logo").length,
      "brand-identity": items.filter((i) => i.kind === "brand-identity").length,
      vector: items.filter((i) => i.kind === "vector").length,
      social: items.filter((i) => i.kind === "social").length,
      image: items.filter((i) => i.kind === "image").length,
      video: items.filter((i) => i.kind === "video").length,
    };
  }, [items]);

  const filteredItems = useMemo(() => {
    const filtered = items.filter((item) => {
      if (activeTab === "favorites" && !item.isFavorite) return false;
      if (
        activeTab !== "all" &&
        activeTab !== "favorites" &&
        item.kind !== activeTab
      ) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.title.toLowerCase().includes(q) ||
        item.prompt.toLowerCase().includes(q) ||
        item.tool.toLowerCase().includes(q) ||
        item.format.toLowerCase().includes(q) ||
        (item.tags || []).some((t) => t.toLowerCase().includes(q))
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime()
          );
        case "title":
          return a.title.localeCompare(b.title);
        case "newest":
        default:
          return (
            new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
          );
      }
    });
  }, [items, activeTab, searchQuery, sortBy]);

  // Actions
  const toggleFavorite = (id: string) => {
    const next = items.map((item) =>
      item.id === id ? { ...item, isFavorite: !item.isFavorite } : item
    );
    persist(next);
    if (viewingItem?.id === id) {
      setViewingItem((prev) =>
        prev ? { ...prev, isFavorite: !prev.isFavorite } : null
      );
    }
  };

  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id]
    );
  };

  const allFilteredSelected =
    filteredItems.length > 0 &&
    filteredItems.every((i) => selectedIds.includes(i.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      const visible = new Set(filteredItems.map((i) => i.id));
      setSelectedIds((prev) => prev.filter((id) => !visible.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...filteredItems.map((i) => i.id),
      ]);
      setSelectedIds(Array.from(merged));
    }
  };

  const handleCopyPrompt = (prompt: string) => {
    navigator.clipboard?.writeText(prompt).catch(() => {});
    showToast("Prompt copied");
  };

  const handleDownload = (item: AiGenerationRecord) => {
    const ext = item.format.toLowerCase();
    const fileName = `${slugify(item.title) || "generation"}.${ext}`;

    let sizeBytes = 0;
    let payloadText = "";

    if (item.downloadUrl) {
      const a = document.createElement("a");
      a.href = item.downloadUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
    } else if (item.svgMarkup) {
      payloadText = item.svgMarkup;
      const blob = new Blob([item.svgMarkup], {
        type: "image/svg+xml;charset=utf-8",
      });
      sizeBytes = blob.size;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName.endsWith(".svg") ? fileName : `${fileName}.svg`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } else {
      payloadText =
        item.payloadText || JSON.stringify(item, null, 2);
      const blob = new Blob([payloadText], {
        type: "application/json",
      });
      sizeBytes = blob.size;
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `${slugify(item.title) || "generation"}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    }

    // Automatically log inside /my-downloads
    recordDownload({
      fileName: item.svgMarkup || item.downloadUrl ? fileName : `${slugify(item.title) || "generation"}.json`,
      format: item.format,
      category: mapKindToDownloadCategory(item.kind),
      source: `AI History · ${item.tool}`,
      sizeLabel:
        item.sizeLabel ||
        (sizeBytes > 0 ? `${Math.max(1, Math.round(sizeBytes / 1024))} KB` : "—"),
      sizeBytes: sizeBytes || undefined,
      downloadUrl: item.downloadUrl,
      payloadText: payloadText || undefined,
      previewColor: item.previewColor || "#18181b",
      notes: item.prompt,
    });

    showToast("Downloaded & saved to My Downloads");
  };

  const handleSaveRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingItem || !renameValue.trim()) return;
    const next = items.map((item) =>
      item.id === renamingItem.id ? { ...item, title: renameValue.trim() } : item
    );
    persist(next);
    setRenamingItem(null);
    showToast("Generation renamed");
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    const next = items.filter((i) => i.id !== deletingItem.id);
    persist(next);
    setSelectedIds((prev) => prev.filter((id) => id !== deletingItem.id));
    if (viewingItem?.id === deletingItem.id) setViewingItem(null);
    setDeletingItem(null);
    showToast("Generation deleted");
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    const removeSet = new Set(selectedIds);
    const next = items.filter((i) => !removeSet.has(i.id));
    persist(next);
    showToast(
      `Deleted ${selectedIds.length} generation${
        selectedIds.length > 1 ? "s" : ""
      }`
    );
    setSelectedIds([]);
  };

  const handleClearAll = () => {
    persist([]);
    setSelectedIds([]);
    setConfirmClearAll(false);
    showToast("AI generation history cleared");
  };

  const handleLoadSamples = () => {
    persist(DEFAULT_GENERATIONS);
    localStorage.setItem(AI_HISTORY_SEED_KEY, "true");
    showToast("Sample generation history restored");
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
        className="pointer-events-none fixed -top-24 left-1/4 h-96 w-96 rounded-full bg-indigo-200/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-56 right-1/5 h-80 w-80 rounded-full bg-emerald-200/20 blur-3xl"
        aria-hidden="true"
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-medium tracking-tight text-zinc-950 sm:text-4xl">
              AI Generation History
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Review prompts, download generated outputs, and manage everything
              you&apos;ve created with AI across Artystry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/logo-designer"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-white/75 bg-white/55 px-5 py-2.5 text-sm font-medium text-zinc-900 shadow-[0_8px_24px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/85"
            >
              <Sparkles className="h-4 w-4 text-zinc-800 transition-transform duration-300 group-hover:rotate-12" />
              <span>Create Your Logo</span>
            </Link>

            {items.length > 0 && (
              <button
                type="button"
                onClick={() => setConfirmClearAll(true)}
                className="inline-flex items-center gap-2 rounded-full border border-red-200/80 bg-red-50/75 px-4 py-2.5 text-sm font-medium text-red-700 backdrop-blur-xl transition hover:bg-red-100"
              >
                <Trash2 className="h-4 w-4" />
                Clear History
              </button>
            )}
          </div>
        </div>

        {/* Filter, Search & Sort Bar */}
        {isLoaded && items.length > 0 && (
          <div className="mt-8 space-y-3 rounded-2xl border border-white/80 bg-white/65 p-3 shadow-[0_8px_30px_rgba(0,0,0,0.04)] backdrop-blur-xl">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: "all" as const, label: "All", count: counts.all },
                  {
                    id: "favorites" as const,
                    label: "Favorites",
                    count: counts.favorites,
                  },
                  { id: "logo" as const, label: "Logos", count: counts.logo },
                  {
                    id: "brand-identity" as const,
                    label: "Brand Identity",
                    count: counts["brand-identity"],
                  },
                  {
                    id: "vector" as const,
                    label: "Vectors",
                    count: counts.vector,
                  },
                  {
                    id: "social" as const,
                    label: "Social",
                    count: counts.social,
                  },
                  { id: "video" as const, label: "Video", count: counts.video },
                ].map((tab) => {
                  const active = activeTab === tab.id;
                  return (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setActiveTab(tab.id)}
                      className={`inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-medium transition sm:text-sm ${
                        active
                          ? "bg-zinc-950 text-white shadow-sm"
                          : "text-zinc-600 hover:bg-zinc-900/5 hover:text-zinc-900"
                      }`}
                    >
                      <span>{tab.label}</span>
                      <span
                        className={`rounded-full px-1.5 py-0.5 text-[11px] leading-none ${
                          active
                            ? "bg-white/20 text-white"
                            : "bg-zinc-200/70 text-zinc-600"
                        }`}
                      >
                        {tab.count}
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
                    placeholder="Search prompts or titles..."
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

            {/* Bulk Selection Row */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200/60 px-1 pt-2.5 text-xs">
              <button
                type="button"
                onClick={toggleSelectAll}
                className="inline-flex items-center gap-2 font-medium text-zinc-600 transition hover:text-zinc-950"
              >
                <span
                  className={`flex h-4 w-4 items-center justify-center rounded border ${
                    allFilteredSelected
                      ? "border-zinc-950 bg-zinc-950 text-white"
                      : "border-zinc-300 bg-white"
                  }`}
                >
                  {allFilteredSelected && <Check className="h-3 w-3" />}
                </span>
                Select all ({filteredItems.length})
              </button>

              {selectedIds.length > 0 && (
                <div className="flex items-center gap-3">
                  <span className="text-zinc-500">
                    {selectedIds.length} selected
                  </span>
                  <button
                    type="button"
                    onClick={handleBulkDelete}
                    className="inline-flex items-center gap-1 rounded-lg bg-red-600 px-3 py-1.5 font-medium text-white transition hover:bg-red-700"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    Delete Selected
                  </button>
                </div>
              )}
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
                  className="h-80 animate-pulse rounded-3xl border border-white/70 bg-white/60 backdrop-blur-xl"
                />
              ))}
            </div>
          ) : items.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-3xl border border-white/80 bg-white/65 px-6 py-20 text-center shadow-[0_12px_40px_rgba(0,0,0,0.05)] backdrop-blur-xl"
            >
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200/80 bg-white/90 shadow-sm">
                <Sparkles className="h-7 w-7 text-zinc-400" />
              </div>
              <h2 className="text-xl font-medium tracking-tight text-zinc-900">
                No AI generations yet
              </h2>
              <p className="mt-2 max-w-sm text-sm text-zinc-500">
                Every logo, vector, brand guide, or design generated with AI
                will be logged here for easy review and download.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/logo-designer"
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-white/80 bg-white/65 px-6 py-2.5 text-sm font-medium text-zinc-900 shadow-[0_8px_24px_rgba(0,0,0,0.08)] backdrop-blur-xl transition hover:bg-white/90"
                >
                  <Sparkles className="h-4 w-4 text-zinc-800" />
                  Create Your Logo
                </Link>
              </div>

              <button
                type="button"
                onClick={handleLoadSamples}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-900"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Load sample history
              </button>
            </motion.div>
          ) : filteredItems.length === 0 ? (
            <div className="rounded-3xl border border-white/80 bg-white/60 px-6 py-16 text-center backdrop-blur-xl">
              <p className="text-sm font-medium text-zinc-700">
                No generations match your current filter.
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
                {filteredItems.map((item) => {
                  const meta = getKindMeta(item.kind);
                  const Icon = meta.icon;
                  const checked = selectedIds.includes(item.id);

                  return (
                    <motion.article
                      layout
                      key={item.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      className={`group flex flex-col overflow-hidden rounded-3xl border shadow-[0_10px_32px_rgba(0,0,0,0.05)] backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(0,0,0,0.09)] ${
                        checked
                          ? "border-zinc-950 bg-white/95"
                          : "border-white/80 bg-white/75"
                      }`}
                    >
                      {/* Preview Area */}
                      <div
                        className="relative flex h-44 w-full items-center justify-center overflow-hidden border-b border-zinc-200/60"
                        style={{
                          background: item.imageUrl
                            ? undefined
                            : `linear-gradient(135deg, ${
                                item.previewColor || "#18181b"
                              }, ${item.previewGradientEnd || "#3f3f46"})`,
                        }}
                      >
                        {item.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={item.imageUrl}
                            alt={item.title}
                            className="h-full w-full object-cover"
                          />
                        ) : item.svgMarkup ? (
                          <div
                            className="flex h-28 w-28 items-center justify-center rounded-2xl border border-white/25 bg-white/10 p-3 backdrop-blur-md"
                            dangerouslySetInnerHTML={{ __html: item.svgMarkup }}
                          />
                        ) : (
                          <div className="flex flex-col items-center gap-2 text-white/90">
                            <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md">
                              <Icon className="h-6 w-6" />
                            </div>
                            <span className="text-[11px] font-medium tracking-wide uppercase text-white/80">
                              {item.tool}
                            </span>
                          </div>
                        )}

                        {/* Top-left Select */}
                        <button
                          type="button"
                          onClick={() => toggleSelect(item.id)}
                          aria-label={`Select ${item.title}`}
                          className={`absolute left-3 top-3 flex h-6 w-6 items-center justify-center rounded-lg border backdrop-blur-md transition ${
                            checked
                              ? "border-white bg-zinc-950 text-white"
                              : "border-white/40 bg-black/30 text-transparent hover:bg-black/50"
                          }`}
                        >
                          <Check className="h-3.5 w-3.5" />
                        </button>

                        {/* Top-right Favorite + Format */}
                        <div className="absolute right-3 top-3 flex items-center gap-1.5">
                          <span className="rounded-full border border-white/25 bg-black/45 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md">
                            {item.format}
                          </span>
                          <button
                            type="button"
                            onClick={() => toggleFavorite(item.id)}
                            title={
                              item.isFavorite
                                ? "Remove from favorites"
                                : "Add to favorites"
                            }
                            className="flex h-7 w-7 items-center justify-center rounded-full border border-white/25 bg-black/45 text-white backdrop-blur-md transition hover:bg-black/65"
                          >
                            <Star
                              className={`h-3.5 w-3.5 ${
                                item.isFavorite
                                  ? "fill-amber-400 text-amber-400"
                                  : "text-white"
                              }`}
                            />
                          </button>
                        </div>
                      </div>

                      {/* Card Body */}
                      <div className="flex flex-1 flex-col p-5">
                        <div className="flex items-center justify-between gap-2 text-[11px] text-zinc-500">
                          <span className="font-medium text-zinc-600">
                            {meta.label}
                          </span>
                          {item.dimensions && <span>{item.dimensions}</span>}
                        </div>

                        <h3 className="mt-1 line-clamp-1 text-base font-medium text-zinc-950">
                          {item.title}
                        </h3>

                        <p className="mt-2 line-clamp-2 rounded-xl bg-zinc-50/90 px-3 py-2 text-xs leading-relaxed text-zinc-600">
                          {item.prompt}
                        </p>

                        <div className="mt-3 flex items-center justify-between text-[11px] text-zinc-400">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="h-3 w-3" />
                            {formatDateTime(item.createdAt)}
                          </span>
                          {item.sizeLabel && <span>{item.sizeLabel}</span>}
                        </div>

                        {/* Actions */}
                        <div className="mt-auto pt-4">
                          <div className="flex items-center gap-2 border-t border-zinc-200/70 pt-3.5">
                            <button
                              type="button"
                              onClick={() => handleDownload(item)}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-3 py-2 text-xs font-medium text-white transition hover:bg-zinc-800"
                            >
                              <Download className="h-3.5 w-3.5" />
                              Download
                            </button>

                            <button
                              type="button"
                              onClick={() => setViewingItem(item)}
                              title="View Prompt & Details"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                            >
                              <Eye className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleCopyPrompt(item.prompt)}
                              title="Copy Prompt"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                            >
                              <Copy className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setRenamingItem(item);
                                setRenameValue(item.title);
                              }}
                              title="Rename"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeletingItem(item)}
                              title="Delete"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-red-200/70 bg-red-50/70 text-red-600 transition hover:bg-red-100"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      {/* View Details Modal */}
      <AnimatePresence>
        {viewingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewingItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg rounded-3xl border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                    {viewingItem.tool} · {viewingItem.format}
                  </span>
                  <h3 className="text-base font-medium text-zinc-950">
                    {viewingItem.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingItem(null)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-4">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <span className="text-xs font-medium text-zinc-700">
                      Prompt
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopyPrompt(viewingItem.prompt)}
                      className="inline-flex items-center gap-1 text-[11px] font-medium text-zinc-600 hover:text-zinc-950"
                    >
                      <Copy className="h-3 w-3" />
                      Copy Prompt
                    </button>
                  </div>
                  <p className="rounded-2xl border border-zinc-200/70 bg-zinc-50 p-3.5 text-xs leading-relaxed text-zinc-700">
                    {viewingItem.prompt}
                  </p>
                </div>

                {viewingItem.colors && viewingItem.colors.length > 0 && (
                  <div>
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700">
                      <Palette className="h-3.5 w-3.5" />
                      Generated Palette
                    </span>
                    <div className="mt-2 flex flex-wrap gap-2">
                      {viewingItem.colors.map((hex, i) => (
                        <span
                          key={`${hex}-${i}`}
                          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-mono text-zinc-700"
                        >
                          <span
                            className="h-3 w-3 rounded-full border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                          {hex}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap justify-between gap-2 rounded-2xl bg-zinc-50 px-4 py-2.5 text-[11px] text-zinc-500">
                  <span>{formatDateTime(viewingItem.createdAt)}</span>
                  <span>
                    {viewingItem.dimensions || "—"}
                    {viewingItem.sizeLabel ? ` · ${viewingItem.sizeLabel}` : ""}
                  </span>
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => toggleFavorite(viewingItem.id)}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 px-3.5 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  <Star
                    className={`h-3.5 w-3.5 ${
                      viewingItem.isFavorite
                        ? "fill-amber-400 text-amber-400"
                        : ""
                    }`}
                  />
                  {viewingItem.isFavorite ? "Favorited" : "Favorite"}
                </button>
                <button
                  type="button"
                  onClick={() => handleDownload(viewingItem)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rename Modal */}
      <AnimatePresence>
        {renamingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRenamingItem(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={handleSaveRename}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl"
            >
              <h3 className="text-base font-medium text-zinc-950">
                Rename Generation
              </h3>
              <input
                type="text"
                required
                value={renameValue}
                onChange={(e) => setRenameValue(e.target.value)}
                className="mt-4 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
              />
              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setRenamingItem(null)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  Save
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Single Modal */}
      <AnimatePresence>
        {deletingItem && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeletingItem(null)}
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
                Delete Generation?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                Remove{" "}
                <span className="font-medium text-zinc-800">
                  {deletingItem.title}
                </span>{" "}
                from your AI generation history?
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeletingItem(null)}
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

      {/* Clear All Modal */}
      <AnimatePresence>
        {confirmClearAll && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirmClearAll(false)}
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
                Clear AI History?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                This will remove all {items.length} entries from your AI
                Generation History.
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClearAll(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleClearAll}
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700"
                >
                  Clear All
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