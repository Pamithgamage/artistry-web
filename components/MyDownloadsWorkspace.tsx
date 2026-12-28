"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Download,
  Search,
  Trash2,
  Pencil,
  Eye,
  X,
  Check,
  AlertTriangle,
  Package,
  FileText,
  Image as ImageIcon,
  Video,
  Calendar,
  HardDrive,
  RefreshCw,
  FolderOpen,
  ArrowUpDown,
} from "lucide-react";
import {
  type DownloadCategory,
  type DownloadRecord,
  DOWNLOADS_SEED_KEY,
  readDownloads,
  writeDownloads,
} from "@/lib/downloads";

// ---------------------------------------------------------------------------
// Default Seed Data
// ---------------------------------------------------------------------------

const DEFAULT_DOWNLOADS: DownloadRecord[] = [
  {
    id: "default-dl-1",
    fileName: "ceylon-tea-box-dieline.pdf",
    format: "PDF",
    category: "packaging",
    source: "Packaging Designer",
    sizeLabel: "2.4 MB",
    sizeBytes: 2516582,
    downloadedAt: "2026-12-27T16:20:00.000Z",
    previewColor: "#064e3b",
    notes: "Print-ready folding carton dieline (120 × 80 × 180 mm) with safe zones.",
  },
  {
    id: "default-dl-2",
    fileName: "artystry-studio-brand-guide.pdf",
    format: "PDF",
    category: "document",
    source: "Brand Identity Designer",
    sizeLabel: "4.1 MB",
    sizeBytes: 4299161,
    downloadedAt: "2026-12-26T18:10:00.000Z",
    previewColor: "#18181b",
    notes: "Full brand guidelines document including color palette and logo rules.",
  },
  {
    id: "default-dl-3",
    fileName: "artystry-primary-logo-dark.png",
    format: "PNG",
    category: "image",
    source: "Logo Studio",
    sizeLabel: "640 KB",
    sizeBytes: 655360,
    downloadedAt: "2026-12-25T11:05:00.000Z",
    previewColor: "#0f766e",
    notes: "High-resolution transparent PNG export.",
  },
];

type SortOption = "newest" | "oldest" | "name" | "size";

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

function getCategoryMeta(category: DownloadCategory) {
  switch (category) {
    case "packaging":
      return {
        label: "Packaging",
        icon: Package,
        badge: "bg-emerald-500/12 text-emerald-700 border-emerald-500/20",
      };
    case "document":
      return {
        label: "PDF / Doc",
        icon: FileText,
        badge: "bg-sky-500/12 text-sky-700 border-sky-500/20",
      };
    case "image":
      return {
        label: "Image / Logo",
        icon: ImageIcon,
        badge: "bg-indigo-500/12 text-indigo-700 border-indigo-500/20",
      };
    case "video":
      return {
        label: "Video",
        icon: Video,
        badge: "bg-amber-500/12 text-amber-700 border-amber-500/20",
      };
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function MyDownloadsWorkspace() {
  const [downloads, setDownloads] = useState<DownloadRecord[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [activeTab, setActiveTab] = useState<"all" | DownloadCategory>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortBy, setSortBy] = useState<SortOption>("newest");

  // Selection for bulk delete
  const [selectedIds, setSelectedIds] = useState<string[]>([]);

  // Modals
  const [viewingItem, setViewingItem] = useState<DownloadRecord | null>(null);
  const [renamingItem, setRenamingItem] = useState<DownloadRecord | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deletingItem, setDeletingItem] = useState<DownloadRecord | null>(null);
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
    const existing = readDownloads();
    const alreadySeeded = localStorage.getItem(DOWNLOADS_SEED_KEY) === "true";

    if (existing.length > 0) {
      setDownloads(existing);
      if (!alreadySeeded) {
        localStorage.setItem(DOWNLOADS_SEED_KEY, "true");
      }
    } else if (!alreadySeeded) {
      setDownloads(DEFAULT_DOWNLOADS);
      writeDownloads(DEFAULT_DOWNLOADS);
      localStorage.setItem(DOWNLOADS_SEED_KEY, "true");
    } else {
      setDownloads([]);
    }

    setIsLoaded(true);
  }, []);

  const persist = (next: DownloadRecord[]) => {
    setDownloads(next);
    writeDownloads(next);
  };

  const counts = useMemo(() => {
    return {
      all: downloads.length,
      packaging: downloads.filter((d) => d.category === "packaging").length,
      document: downloads.filter((d) => d.category === "document").length,
      image: downloads.filter((d) => d.category === "image").length,
      video: downloads.filter((d) => d.category === "video").length,
    };
  }, [downloads]);

  const filteredDownloads = useMemo(() => {
    const filtered = downloads.filter((item) => {
      if (activeTab !== "all" && item.category !== activeTab) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        item.fileName.toLowerCase().includes(q) ||
        item.source.toLowerCase().includes(q) ||
        item.format.toLowerCase().includes(q) ||
        (item.notes || "").toLowerCase().includes(q)
      );
    });

    return [...filtered].sort((a, b) => {
      switch (sortBy) {
        case "oldest":
          return (
            new Date(a.downloadedAt).getTime() -
            new Date(b.downloadedAt).getTime()
          );
        case "name":
          return a.fileName.localeCompare(b.fileName);
        case "size":
          return (b.sizeBytes || 0) - (a.sizeBytes || 0);
        case "newest":
        default:
          return (
            new Date(b.downloadedAt).getTime() -
            new Date(a.downloadedAt).getTime()
          );
      }
    });
  }, [downloads, activeTab, searchQuery, sortBy]);

  // Selection helpers
  const toggleSelect = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const allFilteredSelected =
    filteredDownloads.length > 0 &&
    filteredDownloads.every((d) => selectedIds.includes(d.id));

  const toggleSelectAll = () => {
    if (allFilteredSelected) {
      const visibleSet = new Set(filteredDownloads.map((d) => d.id));
      setSelectedIds((prev) => prev.filter((id) => !visibleSet.has(id)));
    } else {
      const merged = new Set([
        ...selectedIds,
        ...filteredDownloads.map((d) => d.id),
      ]);
      setSelectedIds(Array.from(merged));
    }
  };

  // Actions
  const handleReDownload = (item: DownloadRecord) => {
    if (item.downloadUrl) {
      const a = document.createElement("a");
      a.href = item.downloadUrl;
      a.download = item.fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      showToast(`Downloading ${item.fileName}`);
      return;
    }

    const content =
      item.payloadText ||
      JSON.stringify(
        {
          fileName: item.fileName,
          format: item.format,
          category: item.category,
          source: item.source,
          sizeLabel: item.sizeLabel,
          downloadedAt: item.downloadedAt,
          notes: item.notes,
        },
        null,
        2
      );

    const blob = new Blob([content], { type: "application/octet-stream" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = item.payloadText ? item.fileName : `${item.fileName}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast(`Re-downloaded ${item.fileName}`);
  };

  const handleSaveRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingItem || !renameValue.trim()) return;
    const next = downloads.map((item) =>
      item.id === renamingItem.id
        ? { ...item, fileName: renameValue.trim() }
        : item
    );
    persist(next);
    setRenamingItem(null);
    showToast("File renamed");
  };

  const handleConfirmDelete = () => {
    if (!deletingItem) return;
    const next = downloads.filter((d) => d.id !== deletingItem.id);
    persist(next);
    setSelectedIds((prev) => prev.filter((id) => id !== deletingItem.id));
    if (viewingItem?.id === deletingItem.id) setViewingItem(null);
    setDeletingItem(null);
    showToast("Removed from downloads");
  };

  const handleBulkDelete = () => {
    if (selectedIds.length === 0) return;
    const removeSet = new Set(selectedIds);
    const next = downloads.filter((d) => !removeSet.has(d.id));
    persist(next);
    showToast(
      `Removed ${selectedIds.length} item${selectedIds.length > 1 ? "s" : ""}`
    );
    setSelectedIds([]);
  };

  const handleClearAll = () => {
    persist([]);
    setSelectedIds([]);
    setConfirmClearAll(false);
    showToast("Download history cleared");
  };

  const handleLoadSamples = () => {
    persist(DEFAULT_DOWNLOADS);
    localStorage.setItem(DOWNLOADS_SEED_KEY, "true");
    showToast("Sample downloads restored");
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
        className="pointer-events-none fixed -top-24 left-1/4 h-96 w-96 rounded-full bg-sky-200/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-48 right-1/5 h-80 w-80 rounded-full bg-slate-300/25 blur-3xl"
        aria-hidden="true"
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-medium tracking-tight text-zinc-950 sm:text-4xl">
              My Downloads
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              View, re-download, rename, and manage every file exported from
              Artystry.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/my-assets"
              className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-5 py-2.5 text-sm font-medium text-zinc-900 shadow-sm backdrop-blur-xl transition hover:bg-white/90"
            >
              <FolderOpen className="h-4 w-4" />
              My Assets
            </Link>

            {downloads.length > 0 && (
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
        {isLoaded && downloads.length > 0 && (
          <div className="mt-8 space-y-3 rounded-2xl border border-white/80 bg-white/65 p-3 shadow-[0_8px_30px_rgba(0,0,0,0.04)] backdrop-blur-xl">
            <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
              <div className="flex flex-wrap items-center gap-1.5">
                {[
                  { id: "all" as const, label: "All", count: counts.all },
                  {
                    id: "packaging" as const,
                    label: "Packagings",
                    count: counts.packaging,
                  },
                  {
                    id: "document" as const,
                    label: "PDF / Docs",
                    count: counts.document,
                  },
                  {
                    id: "image" as const,
                    label: "Images / Logos",
                    count: counts.image,
                  },
                  { id: "video" as const, label: "Videos", count: counts.video },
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
                    placeholder="Search downloads..."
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
                    <option value="name">Name (A–Z)</option>
                    <option value="size">Largest size</option>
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
                Select all ({filteredDownloads.length})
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

        {/* List / Empty State */}
        <div className="mt-6">
          {!isLoaded ? (
            <div className="space-y-3">
              {[1, 2, 3].map((i) => (
                <div
                  key={i}
                  className="h-20 animate-pulse rounded-2xl border border-white/70 bg-white/60 backdrop-blur-xl"
                />
              ))}
            </div>
          ) : downloads.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-3xl border border-white/80 bg-white/65 px-6 py-20 text-center shadow-[0_12px_40px_rgba(0,0,0,0.05)] backdrop-blur-xl"
            >
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200/80 bg-white/90 shadow-sm">
                <Download className="h-7 w-7 text-zinc-400" />
              </div>
              <h2 className="text-xl font-medium tracking-tight text-zinc-900">
                No downloads yet
              </h2>
              <p className="mt-2 max-w-sm text-sm text-zinc-500">
                Files you download from Packaging Designer, Logo Studio, Brand
                Identity Designer, or My Assets will appear here.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/my-assets"
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800"
                >
                  Open My Assets
                </Link>
              </div>

              <button
                type="button"
                onClick={handleLoadSamples}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-900"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Load sample downloads
              </button>
            </motion.div>
          ) : filteredDownloads.length === 0 ? (
            <div className="rounded-3xl border border-white/80 bg-white/60 px-6 py-16 text-center backdrop-blur-xl">
              <p className="text-sm font-medium text-zinc-700">
                No downloads match your current filter.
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
            <div className="space-y-3">
              <AnimatePresence mode="popLayout">
                {filteredDownloads.map((item) => {
                  const meta = getCategoryMeta(item.category);
                  const Icon = meta.icon;
                  const checked = selectedIds.includes(item.id);

                  return (
                    <motion.div
                      layout
                      key={item.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className={`flex flex-col gap-4 rounded-2xl border p-4 shadow-[0_6px_24px_rgba(0,0,0,0.04)] backdrop-blur-xl transition sm:flex-row sm:items-center sm:justify-between ${
                        checked
                          ? "border-zinc-900/40 bg-white/95"
                          : "border-white/80 bg-white/75 hover:bg-white/90"
                      }`}
                    >
                      <div className="flex min-w-0 items-center gap-3.5">
                        {/* Select Checkbox */}
                        <button
                          type="button"
                          onClick={() => toggleSelect(item.id)}
                          aria-label={`Select ${item.fileName}`}
                          className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-md border transition ${
                            checked
                              ? "border-zinc-950 bg-zinc-950 text-white"
                              : "border-zinc-300 bg-white hover:border-zinc-500"
                          }`}
                        >
                          {checked && <Check className="h-3.5 w-3.5" />}
                        </button>

                        {/* Icon Thumbnail */}
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white shadow-sm"
                          style={{
                            backgroundColor: item.previewColor || "#18181b",
                          }}
                        >
                          <Icon className="h-5 w-5" />
                        </div>

                        {/* File Metadata */}
                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-2">
                            <h3 className="truncate text-sm font-medium text-zinc-950">
                              {item.fileName}
                            </h3>
                            <span
                              className={`rounded-full border px-2 py-0.5 text-[10px] font-medium ${meta.badge}`}
                            >
                              {item.format}
                            </span>
                          </div>

                          <div className="mt-1 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-zinc-500">
                            <span>{item.source}</span>
                            <span className="inline-flex items-center gap-1">
                              <HardDrive className="h-3 w-3" />
                              {item.sizeLabel}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Calendar className="h-3 w-3" />
                              {formatDateTime(item.downloadedAt)}
                            </span>
                          </div>
                        </div>
                      </div>

                      {/* Row Actions */}
                      <div className="flex shrink-0 items-center gap-2 self-end sm:self-center">
                        <button
                          type="button"
                          onClick={() => handleReDownload(item)}
                          className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white transition hover:bg-zinc-800"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Download
                        </button>

                        <button
                          type="button"
                          onClick={() => setViewingItem(item)}
                          title="View Details"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                        >
                          <Eye className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            setRenamingItem(item);
                            setRenameValue(item.fileName);
                          }}
                          title="Rename"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                        >
                          <Pencil className="h-3.5 w-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => setDeletingItem(item)}
                          title="Remove"
                          className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-red-200/70 bg-red-50/70 text-red-600 transition hover:bg-red-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </motion.div>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      {/* Details Modal */}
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
              className="w-full max-w-md rounded-3xl border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="min-w-0">
                  <span className="text-[11px] font-medium uppercase tracking-wide text-zinc-400">
                    {viewingItem.source}
                  </span>
                  <h3 className="break-all text-base font-medium text-zinc-950">
                    {viewingItem.fileName}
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

              <div className="mt-4 space-y-2.5 text-xs text-zinc-600">
                <div className="flex justify-between rounded-xl bg-zinc-50 px-3.5 py-2">
                  <span className="text-zinc-500">Format</span>
                  <span className="font-medium text-zinc-900">
                    {viewingItem.format}
                  </span>
                </div>
                <div className="flex justify-between rounded-xl bg-zinc-50 px-3.5 py-2">
                  <span className="text-zinc-500">Size</span>
                  <span className="font-medium text-zinc-900">
                    {viewingItem.sizeLabel}
                  </span>
                </div>
                <div className="flex justify-between rounded-xl bg-zinc-50 px-3.5 py-2">
                  <span className="text-zinc-500">Downloaded</span>
                  <span className="font-medium text-zinc-900">
                    {formatDateTime(viewingItem.downloadedAt)}
                  </span>
                </div>
                {viewingItem.notes && (
                  <p className="rounded-2xl bg-zinc-50 p-3.5 leading-relaxed text-zinc-600">
                    {viewingItem.notes}
                  </p>
                )}
              </div>

              <div className="mt-5 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setViewingItem(null)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => handleReDownload(viewingItem)}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download Again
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
                Rename Download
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

      {/* Delete Single Confirmation Modal */}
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
                Remove from Downloads?
              </h3>
              <p className="mt-1.5 break-all text-xs leading-relaxed text-zinc-500">
                Remove{" "}
                <span className="font-medium text-zinc-800">
                  {deletingItem.fileName}
                </span>{" "}
                from your download history?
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
                  Remove
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Clear All Confirmation Modal */}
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
                Clear All Downloads?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                This will remove all {downloads.length} entries from your
                download history inside Artystry.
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