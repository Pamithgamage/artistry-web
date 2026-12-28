"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Package,
  FileText,
  Search,
  Tag,
  Eye,
  Download,
  Pencil,
  Trash2,
  Plus,
  X,
  Check,
  Sparkles,
  AlertTriangle,
  Calendar,
  Palette,
  RefreshCw,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Types & Constants
// ---------------------------------------------------------------------------

export type AssetType = "packaging" | "brand-identity";

export interface SavedAsset {
  id: string;
  title: string;
  type: AssetType;
  createdAt: string;
  label?: string;
  // Packaging specific
  packagingType?: string;
  dimensions?: string;
  previewColor?: string;
  previewGradientEnd?: string;
  // Brand identity specific
  brandColors?: string[];
  summary?: string;
  pdfUrl?: string;
  rawData?: Record<string, unknown>;
}

const STORAGE_KEY = "artystry_my_assets";
const SEED_KEY = "artystry_my_assets_seeded_v2";

const PRESET_LABELS = [
  "Final",
  "Draft",
  "Client Review",
  "Print Ready",
  "Approved",
];

const DEFAULT_ASSETS: SavedAsset[] = [
  {
    id: "default-pkg-1",
    title: "Ceylon Tea Box Packaging",
    type: "packaging",
    createdAt: "2026-12-27T10:30:00.000Z",
    label: "Print Ready",
    packagingType: "box",
    dimensions: "120 × 80 × 180 mm",
    previewColor: "#064e3b",
    previewGradientEnd: "#047857",
    summary:
      "Premium folding carton dieline designed for organic Ceylon loose-leaf tea with gold foil safe-zone margins.",
  },
  {
    id: "default-brand-1",
    title: "Artystry Studio Brand Identity",
    type: "brand-identity",
    createdAt: "2026-12-26T15:45:00.000Z",
    label: "Final",
    brandColors: ["#09090b", "#0f766e", "#d4af37", "#f8fafc"],
    summary:
      "Complete brand guideline document including primary logo usage, typography hierarchy, color palette, and stationery mockups.",
  },
];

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

function getLabelStyle(label?: string): string {
  switch (label) {
    case "Final":
      return "bg-emerald-500/15 text-emerald-700 border-emerald-500/25";
    case "Print Ready":
      return "bg-sky-500/15 text-sky-700 border-sky-500/25";
    case "Approved":
      return "bg-teal-500/15 text-teal-700 border-teal-500/25";
    case "Client Review":
      return "bg-amber-500/15 text-amber-700 border-amber-500/25";
    case "Draft":
      return "bg-zinc-500/15 text-zinc-700 border-zinc-500/25";
    default:
      return "bg-indigo-500/15 text-indigo-700 border-indigo-500/25";
  }
}

function getEditHref(asset: SavedAsset): string {
  if (asset.type === "packaging") {
    const pkgType = asset.packagingType || "box";
    return `/packaging-designer/editor?type=${encodeURIComponent(pkgType)}`;
  }
  return "/brand-identity-designer";
}

function readStoredAssets(): SavedAsset[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredAssets(items: SavedAsset[]): void {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function MyAssetsWorkspace() {
  const [assets, setAssets] = useState<SavedAsset[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [activeTab, setActiveTab] = useState<"all" | AssetType>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Modals
  const [viewingAsset, setViewingAsset] = useState<SavedAsset | null>(null);
  const [labelingAsset, setLabelingAsset] = useState<SavedAsset | null>(null);
  const [customLabel, setCustomLabel] = useState("");
  const [deletingAsset, setDeletingAsset] = useState<SavedAsset | null>(null);

  // Toast
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  // Load & guarantee default cards seed cleanly on first v2 visit
  useEffect(() => {
    const existing = readStoredAssets();
    const alreadySeededV2 = localStorage.getItem(SEED_KEY) === "true";

    if (existing.length > 0) {
      setAssets(existing);
      if (!alreadySeededV2) {
        localStorage.setItem(SEED_KEY, "true");
      }
    } else if (!alreadySeededV2) {
      setAssets(DEFAULT_ASSETS);
      writeStoredAssets(DEFAULT_ASSETS);
      localStorage.setItem(SEED_KEY, "true");
    } else {
      setAssets([]);
    }

    setIsLoaded(true);
  }, []);

  const persistAssets = (next: SavedAsset[]) => {
    setAssets(next);
    writeStoredAssets(next);
  };

  const handleLoadDefaults = () => {
    const merged = [...DEFAULT_ASSETS];
    persistAssets(merged);
    localStorage.setItem(SEED_KEY, "true");
    showToast("Sample assets restored");
  };

  // Filtering
  const counts = useMemo(() => {
    const packaging = assets.filter((a) => a.type === "packaging").length;
    const brand = assets.filter((a) => a.type === "brand-identity").length;
    return { all: assets.length, packaging, brand };
  }, [assets]);

  const filteredAssets = useMemo(() => {
    return assets.filter((asset) => {
      if (activeTab !== "all" && asset.type !== activeTab) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        asset.title.toLowerCase().includes(q) ||
        (asset.label || "").toLowerCase().includes(q) ||
        (asset.packagingType || "").toLowerCase().includes(q) ||
        (asset.summary || "").toLowerCase().includes(q)
      );
    });
  }, [assets, activeTab, searchQuery]);

  // Actions
  const openLabelModal = (asset: SavedAsset) => {
    setLabelingAsset(asset);
    setCustomLabel(asset.label || "");
  };

  const handleSaveLabel = (labelValue: string) => {
    if (!labelingAsset) return;
    const trimmed = labelValue.trim();
    const next = assets.map((item) =>
      item.id === labelingAsset.id
        ? { ...item, label: trimmed || undefined }
        : item
    );
    persistAssets(next);
    setLabelingAsset(null);
    setCustomLabel("");
    showToast(trimmed ? `Label updated to "${trimmed}"` : "Label removed");
  };

  const handleConfirmDelete = () => {
    if (!deletingAsset) return;
    const next = assets.filter((item) => item.id !== deletingAsset.id);
    persistAssets(next);
    if (viewingAsset?.id === deletingAsset.id) {
      setViewingAsset(null);
    }
    setDeletingAsset(null);
    showToast("Asset deleted");
  };

  const handleDownload = (asset: SavedAsset) => {
    if (asset.pdfUrl) {
      const link = document.createElement("a");
      link.href = asset.pdfUrl;
      link.download = `${asset.title.toLowerCase().replace(/\s+/g, "-")}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      showToast("Downloading PDF...");
      return;
    }

    const blob = new Blob([JSON.stringify(asset, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `${asset.title.toLowerCase().replace(/\s+/g, "-")}.json`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
    showToast("Asset file downloaded");
  };

  return (
    <div className="relative min-h-screen bg-[#f8f9fb] text-zinc-900 overflow-x-hidden">
      {/* Top black fade behind fixed <Navbar /> */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-20 h-36 bg-gradient-to-b from-black/75 via-black/35 to-transparent"
        aria-hidden="true"
      />

      {/* Ambient subtle background glows */}
      <div
        className="pointer-events-none fixed -top-24 left-1/4 h-96 w-96 rounded-full bg-emerald-200/25 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-48 right-1/5 h-80 w-80 rounded-full bg-slate-300/30 blur-3xl"
        aria-hidden="true"
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-medium tracking-tight text-zinc-950 sm:text-4xl">
              My Assets
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Manage your saved packagings and brand identity documents in one
              place.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/packaging-designer"
              className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800"
            >
              <Plus className="h-4 w-4" />
              New Packaging
            </Link>

            <Link
              href="/logo-designer"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-white/70 bg-white/55 px-5 py-2.5 text-sm font-medium text-zinc-900 shadow-[0_8px_24px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white/80 hover:shadow-[0_12px_28px_rgba(0,0,0,0.12),inset_0_1px_0_rgba(255,255,255,1)]"
            >
              <span
                className="pointer-events-none absolute inset-0 bg-gradient-to-tr from-white/0 via-white/50 to-white/0 opacity-0 transition-opacity duration-300 group-hover:opacity-100"
                aria-hidden="true"
              />
              <Sparkles className="relative z-10 h-4 w-4 text-zinc-800 transition-transform duration-300 group-hover:rotate-12" />
              <span className="relative z-10">Create Your Logo</span>
            </Link>
          </div>
        </div>

        {/* Filter Bar */}
        {isLoaded && assets.length > 0 && (
          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-white/80 bg-white/65 p-3 shadow-[0_8px_30px_rgba(0,0,0,0.04)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all" as const, label: "All", count: counts.all },
                {
                  id: "packaging" as const,
                  label: "Packagings",
                  count: counts.packaging,
                },
                {
                  id: "brand-identity" as const,
                  label: "Brand Identity Docs",
                  count: counts.brand,
                },
              ].map((tab) => {
                const active = activeTab === tab.id;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-medium transition sm:text-sm ${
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

            <div className="relative w-full sm:w-72">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search by title, label, or type..."
                className="w-full rounded-xl border border-zinc-200/80 bg-white/80 py-2 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-zinc-400 focus:bg-white"
              />
            </div>
          </div>
        )}

        {/* Content */}
        <div className="mt-8">
          {!isLoaded ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2].map((i) => (
                <div
                  key={i}
                  className="h-80 animate-pulse rounded-3xl border border-white/70 bg-white/60 backdrop-blur-xl"
                />
              ))}
            </div>
          ) : assets.length === 0 ? (
            /* Empty State (English) */
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-3xl border border-white/80 bg-white/65 px-6 py-20 text-center shadow-[0_12px_40px_rgba(0,0,0,0.05)] backdrop-blur-xl"
            >
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200/80 bg-white/90 shadow-sm">
                <Package className="h-7 w-7 text-zinc-400" />
              </div>
              <h2 className="text-xl font-medium tracking-tight text-zinc-900">
                No assets yet
              </h2>
              <p className="mt-2 max-w-sm text-sm text-zinc-500">
                You don&apos;t have any saved packagings or brand identity
                documents yet. Start creating your first project now.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/packaging-designer"
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800"
                >
                  <Plus className="h-4 w-4" />
                  Get Started
                </Link>

                <Link
                  href="/logo-designer"
                  className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-white/80 bg-white/60 px-6 py-2.5 text-sm font-medium text-zinc-900 shadow-[0_8px_24px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.95)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white hover:bg-white/85"
                >
                  <Sparkles className="h-4 w-4 text-zinc-800 transition-transform duration-300 group-hover:rotate-12" />
                  Create Your Logo
                </Link>
              </div>

              <button
                type="button"
                onClick={handleLoadDefaults}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-900"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Load sample assets
              </button>
            </motion.div>
          ) : filteredAssets.length === 0 ? (
            <div className="rounded-3xl border border-white/80 bg-white/60 px-6 py-16 text-center backdrop-blur-xl">
              <p className="text-sm font-medium text-zinc-700">
                No assets match your current filter.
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
                {filteredAssets.map((asset) => {
                  const isPackaging = asset.type === "packaging";
                  return (
                    <motion.article
                      layout
                      key={asset.id}
                      initial={{ opacity: 0, y: 14 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.96 }}
                      transition={{ duration: 0.22 }}
                      className="group flex flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/75 shadow-[0_10px_32px_rgba(0,0,0,0.05)] backdrop-blur-xl transition hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(0,0,0,0.09)]"
                    >
                      {/* Visual Preview */}
                      <div className="relative h-44 w-full overflow-hidden border-b border-zinc-200/60 bg-zinc-100">
                        {isPackaging ? (
                          <div
                            className="flex h-full w-full items-center justify-center p-6"
                            style={{
                              background: `linear-gradient(135deg, ${
                                asset.previewColor || "#0f172a"
                              }, ${asset.previewGradientEnd || "#334155"})`,
                            }}
                          >
                            {/* Stylized mini box mockup */}
                            <div className="relative flex h-24 w-32 flex-col items-center justify-center rounded-xl border border-white/30 bg-white/15 px-3 text-center shadow-2xl backdrop-blur-md">
                              <Package className="mb-1.5 h-6 w-6 text-white/90" />
                              <span className="line-clamp-1 text-[11px] font-medium text-white">
                                {asset.packagingType
                                  ? asset.packagingType.toUpperCase()
                                  : "BOX"}
                              </span>
                              {asset.dimensions && (
                                <span className="mt-0.5 text-[10px] text-white/75">
                                  {asset.dimensions}
                                </span>
                              )}
                            </div>
                          </div>
                        ) : (
                          <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950 p-5 text-white">
                            <div className="flex items-center justify-between">
                              <div className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-2.5 py-1 text-[10px] font-medium tracking-wide text-white/90 backdrop-blur-md">
                                <FileText className="h-3 w-3" />
                                BRAND GUIDE
                              </div>
                              <Palette className="h-4 w-4 text-white/50" />
                            </div>
                            <div className="flex items-center gap-2">
                              {(
                                asset.brandColors || [
                                  "#09090b",
                                  "#0f766e",
                                  "#d4af37",
                                  "#f8fafc",
                                ]
                              ).map((color, idx) => (
                                <span
                                  key={`${asset.id}-color-${idx}`}
                                  className="h-8 flex-1 rounded-lg border border-white/20 shadow-inner"
                                  style={{ backgroundColor: color }}
                                  title={color}
                                />
                              ))}
                            </div>
                          </div>
                        )}

                        {/* Top-left Type badge */}
                        <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-white/30 bg-black/45 px-2.5 py-1 text-[11px] font-medium text-white backdrop-blur-md">
                          {isPackaging ? (
                            <>
                              <Package className="h-3 w-3" />
                              Packaging
                            </>
                          ) : (
                            <>
                              <FileText className="h-3 w-3" />
                              Brand Identity
                            </>
                          )}
                        </span>

                        {/* Top-right Label badge */}
                        {asset.label && (
                          <button
                            type="button"
                            onClick={() => openLabelModal(asset)}
                            className={`absolute right-3 top-3 rounded-full border px-2.5 py-1 text-[11px] font-medium backdrop-blur-md transition hover:opacity-90 ${getLabelStyle(
                              asset.label
                            )} bg-white/85`}
                          >
                            {asset.label}
                          </button>
                        )}
                      </div>

                      {/* Card Body */}
                      <div className="flex flex-1 flex-col p-5">
                        <h3 className="line-clamp-1 text-base font-medium text-zinc-950">
                          {asset.title}
                        </h3>

                        <div className="mt-1.5 flex items-center gap-1.5 text-xs text-zinc-500">
                          <Calendar className="h-3.5 w-3.5" />
                          <span>Updated {formatDate(asset.createdAt)}</span>
                        </div>

                        {asset.summary && (
                          <p className="mt-3 line-clamp-2 text-xs leading-relaxed text-zinc-600">
                            {asset.summary}
                          </p>
                        )}

                        {/* Actions */}
                        <div className="mt-auto pt-5">
                          <div className="flex items-center gap-2 border-t border-zinc-200/70 pt-4">
                            <button
                              type="button"
                              onClick={() => setViewingAsset(asset)}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border border-zinc-200/80 bg-white px-3 py-2 text-xs font-medium text-zinc-800 transition hover:bg-zinc-50"
                            >
                              <Eye className="h-3.5 w-3.5" />
                              View
                            </button>

                            <Link
                              href={getEditHref(asset)}
                              className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-zinc-950 px-3 py-2 text-xs font-medium text-white transition hover:bg-zinc-800"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                              Edit
                            </Link>

                            <button
                              type="button"
                              onClick={() => openLabelModal(asset)}
                              title="Set Label"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200/80 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                            >
                              <Tag className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => handleDownload(asset)}
                              title="Download"
                              className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200/80 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                            >
                              <Download className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              onClick={() => setDeletingAsset(asset)}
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

      {/* View Asset Modal */}
      <AnimatePresence>
        {viewingAsset && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewingAsset(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-lg overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between border-b border-zinc-200/70 px-6 py-4">
                <div>
                  <h3 className="text-base font-medium text-zinc-950">
                    {viewingAsset.title}
                  </h3>
                  <p className="text-xs text-zinc-500">
                    {viewingAsset.type === "packaging"
                      ? "Packaging Design"
                      : "Brand Identity Document"}{" "}
                    · {formatDate(viewingAsset.createdAt)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingAsset(null)}
                  className="rounded-full p-2 text-zinc-500 transition hover:bg-zinc-100 hover:text-zinc-900"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="space-y-4 p-6">
                {viewingAsset.label && (
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-zinc-500">Label:</span>
                    <span
                      className={`rounded-full border px-2.5 py-0.5 text-xs font-medium ${getLabelStyle(
                        viewingAsset.label
                      )}`}
                    >
                      {viewingAsset.label}
                    </span>
                  </div>
                )}

                {viewingAsset.dimensions && (
                  <div className="text-xs text-zinc-600">
                    <span className="font-medium text-zinc-900">
                      Dimensions:
                    </span>{" "}
                    {viewingAsset.dimensions}
                  </div>
                )}

                {viewingAsset.brandColors &&
                  viewingAsset.brandColors.length > 0 && (
                    <div>
                      <span className="text-xs font-medium text-zinc-900">
                        Brand Colors
                      </span>
                      <div className="mt-2 flex gap-2">
                        {viewingAsset.brandColors.map((hex, i) => (
                          <div
                            key={`${hex}-${i}`}
                            className="flex flex-1 flex-col items-center gap-1"
                          >
                            <div
                              className="h-10 w-full rounded-xl border border-zinc-200/80 shadow-inner"
                              style={{ backgroundColor: hex }}
                            />
                            <span className="text-[10px] font-mono text-zinc-500">
                              {hex}
                            </span>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                {viewingAsset.summary && (
                  <p className="rounded-2xl bg-zinc-50 p-4 text-xs leading-relaxed text-zinc-600">
                    {viewingAsset.summary}
                  </p>
                )}

                <div className="flex flex-wrap items-center justify-end gap-2 pt-2">
                  <button
                    type="button"
                    onClick={() => handleDownload(viewingAsset)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-4 py-2 text-xs font-medium text-zinc-800 transition hover:bg-zinc-50"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </button>
                  <Link
                    href={getEditHref(viewingAsset)}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-medium text-white transition hover:bg-zinc-800"
                  >
                    <Pencil className="h-3.5 w-3.5" />
                    Open in Editor
                  </Link>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Label Modal */}
      <AnimatePresence>
        {labelingAsset && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setLabelingAsset(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-medium text-zinc-950">
                  Assign Label
                </h3>
                <button
                  type="button"
                  onClick={() => setLabelingAsset(null)}
                  className="rounded-full p-1.5 text-zinc-500 transition hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <p className="mt-1 text-xs text-zinc-500">
                Choose a preset or enter a custom label for{" "}
                <span className="font-medium text-zinc-800">
                  {labelingAsset.title}
                </span>
                .
              </p>

              <div className="mt-4 flex flex-wrap gap-2">
                {PRESET_LABELS.map((preset) => {
                  const selected = customLabel === preset;
                  return (
                    <button
                      key={preset}
                      type="button"
                      onClick={() => setCustomLabel(preset)}
                      className={`inline-flex items-center gap-1 rounded-full border px-3 py-1.5 text-xs font-medium transition ${
                        selected
                          ? "border-zinc-950 bg-zinc-950 text-white"
                          : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                      }`}
                    >
                      {selected && <Check className="h-3 w-3" />}
                      {preset}
                    </button>
                  );
                })}
              </div>

              <input
                type="text"
                value={customLabel}
                onChange={(e) => setCustomLabel(e.target.value)}
                placeholder="Or type a custom label..."
                className="mt-4 w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
              />

              <div className="mt-5 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleSaveLabel("")}
                  className="text-xs font-medium text-zinc-500 transition hover:text-zinc-900"
                >
                  Remove label
                </button>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setLabelingAsset(null)}
                    className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={() => handleSaveLabel(customLabel)}
                    className="rounded-xl bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                  >
                    Save Label
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Confirmation Modal */}
      <AnimatePresence>
        {deletingAsset && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeletingAsset(null)}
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
                Delete Asset?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                Are you sure you want to delete{" "}
                <span className="font-medium text-zinc-800">
                  {deletingAsset.title}
                </span>
                ? This action cannot be undone.
              </p>
              <div className="mt-6 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeletingAsset(null)}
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