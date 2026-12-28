"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Search,
  Globe,
  Lock,
  Package,
  FileText,
  Palette,
  Calendar,
  Trash2,
  X,
  Check,
  AlertTriangle,
  Copy,
  FolderKanban,
  RefreshCw,
  Send,
  Pencil,
  Eye,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Types & Storage Keys
// ---------------------------------------------------------------------------

export type AssetType = "packaging" | "brand-identity";

export interface BrandKitFile {
  id: string;
  title: string;
  type: AssetType;
  createdAt: string;
  label?: string;
  packagingType?: string;
  dimensions?: string;
  previewColor?: string;
  previewGradientEnd?: string;
  brandColors?: string[];
  summary?: string;
  pdfUrl?: string;
  /** Per-file visibility when the brand kit is published */
  visibility?: "public" | "private";
}

export interface BrandKitItem {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  sourceProjectId?: string;
  sourceProjectName?: string;
  assets: BrandKitFile[];
  colors: string[];
  // Publish metadata
  isPublished?: boolean;
  publishedAt?: string;
  publishCaption?: string;
  brandAbout?: string;
  publicSlug?: string;
}

const BRAND_KITS_STORAGE_KEY = "artystry_brand_kits";
const BRAND_KITS_SEED_KEY = "artystry_brand_kits_seeded_v1";

const DEFAULT_BRAND_KITS: BrandKitItem[] = [
  {
    id: "default-kit-1",
    name: "Ceylon Tea Heritage Kit",
    description:
      "Primary brand identity and retail box packaging prepared for the Ceylon loose-leaf tea line.",
    createdAt: "2026-12-27T14:00:00.000Z",
    sourceProjectName: "Ceylon Tea Launch Campaign",
    colors: ["#064e3b", "#047857", "#09090b", "#d4af37", "#f8fafc"],
    isPublished: false,
    publishCaption: "",
    brandAbout:
      "Crafted in the highlands of Sri Lanka, Ceylon Tea Heritage blends botanical packaging with timeless editorial typography.",
    assets: [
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
          "Folding carton dieline with gold foil safe-zone margins.",
        visibility: "public",
      },
      {
        id: "default-brand-1",
        title: "Artystry Studio Brand Identity",
        type: "brand-identity",
        createdAt: "2026-12-26T15:45:00.000Z",
        label: "Final",
        brandColors: ["#09090b", "#0f766e", "#d4af37", "#f8fafc"],
        summary:
          "Complete brand guideline document including logo rules, palette, and typography.",
        visibility: "public",
      },
    ],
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

function slugify(name: string): string {
  return name
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, "")
    .replace(/\s+/g, "-")
    .slice(0, 48);
}

function normalizeKit(kit: BrandKitItem): BrandKitItem {
  return {
    ...kit,
    isPublished: Boolean(kit.isPublished),
    assets: (kit.assets || []).map((file) => ({
      ...file,
      visibility: file.visibility === "private" ? "private" : "public",
    })),
    colors: Array.isArray(kit.colors) ? kit.colors : [],
  };
}

function readBrandKits(): BrandKitItem[] {
  try {
    const raw = localStorage.getItem(BRAND_KITS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.map(normalizeKit) : [];
  } catch {
    return [];
  }
}

function writeBrandKits(items: BrandKitItem[]): void {
  try {
    localStorage.setItem(BRAND_KITS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function BrandKitsWorkspace() {
  const [kits, setKits] = useState<BrandKitItem[]>([]);
  const [isLoaded, setIsLoaded] = useState(false);

  const [activeTab, setActiveTab] = useState<"all" | "published" | "drafts">(
    "all"
  );
  const [searchQuery, setSearchQuery] = useState("");

  // Publish Modal State
  const [publishingKit, setPublishingKit] = useState<BrandKitItem | null>(null);
  const [publishCaption, setPublishCaption] = useState("");
  const [brandAbout, setBrandAbout] = useState("");
  const [draftVisibilities, setDraftVisibilities] = useState<
    Record<string, "public" | "private">
  >({});

  // Rename Modal
  const [renamingKit, setRenamingKit] = useState<BrandKitItem | null>(null);
  const [renameValue, setRenameValue] = useState("");

  // View File Modal
  const [viewingFile, setViewingFile] = useState<{
    kitName: string;
    file: BrandKitFile;
  } | null>(null);

  // Delete Modal
  const [deletingKit, setDeletingKit] = useState<BrandKitItem | null>(null);

  // Toast
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  useEffect(() => {
    const existing = readBrandKits();
    const alreadySeeded = localStorage.getItem(BRAND_KITS_SEED_KEY) === "true";

    if (existing.length > 0) {
      setKits(existing);
      if (!alreadySeeded) {
        localStorage.setItem(BRAND_KITS_SEED_KEY, "true");
      }
    } else if (!alreadySeeded) {
      setKits(DEFAULT_BRAND_KITS);
      writeBrandKits(DEFAULT_BRAND_KITS);
      localStorage.setItem(BRAND_KITS_SEED_KEY, "true");
    } else {
      setKits([]);
    }

    setIsLoaded(true);
  }, []);

  const persistKits = (next: BrandKitItem[]) => {
    setKits(next);
    writeBrandKits(next);
  };

  const counts = useMemo(() => {
    const published = kits.filter((k) => k.isPublished).length;
    const drafts = kits.length - published;
    return { all: kits.length, published, drafts };
  }, [kits]);

  const filteredKits = useMemo(() => {
    return kits.filter((kit) => {
      if (activeTab === "published" && !kit.isPublished) return false;
      if (activeTab === "drafts" && kit.isPublished) return false;
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        kit.name.toLowerCase().includes(q) ||
        (kit.description || "").toLowerCase().includes(q) ||
        (kit.publishCaption || "").toLowerCase().includes(q) ||
        (kit.brandAbout || "").toLowerCase().includes(q) ||
        kit.assets.some((a) => a.title.toLowerCase().includes(q))
      );
    });
  }, [kits, activeTab, searchQuery]);

  // Toggle single file Public / Private directly on the card
  const handleToggleFileVisibility = (kitId: string, fileId: string) => {
    let newStatus: "public" | "private" = "public";
    const next = kits.map((kit) => {
      if (kit.id !== kitId) return kit;
      return {
        ...kit,
        assets: kit.assets.map((file) => {
          if (file.id !== fileId) return file;
          newStatus = file.visibility === "private" ? "public" : "private";
          return { ...file, visibility: newStatus };
        }),
      };
    });
    persistKits(next);
    showToast(`File set to ${newStatus === "public" ? "Public" : "Private"}`);
  };

  // Publish Modal handlers
  const openPublishModal = (kit: BrandKitItem) => {
    setPublishingKit(kit);
    setPublishCaption(kit.publishCaption || "");
    setBrandAbout(kit.brandAbout || kit.description || "");
    const visMap: Record<string, "public" | "private"> = {};
    kit.assets.forEach((f) => {
      visMap[f.id] = f.visibility === "private" ? "private" : "public";
    });
    setDraftVisibilities(visMap);
  };

  const handleConfirmPublish = (e: React.FormEvent) => {
    e.preventDefault();
    if (!publishingKit) return;

    const now = new Date().toISOString();
    const slug = publishingKit.publicSlug || slugify(publishingKit.name);

    const next = kits.map((kit) => {
      if (kit.id !== publishingKit.id) return kit;
      return {
        ...kit,
        isPublished: true,
        publishedAt: kit.publishedAt || now,
        publishCaption: publishCaption.trim(),
        brandAbout: brandAbout.trim(),
        publicSlug: slug,
        assets: kit.assets.map((file) => ({
          ...file,
          visibility: draftVisibilities[file.id] || "public",
        })),
      };
    });

    persistKits(next);
    const publicCount = Object.values(draftVisibilities).filter(
      (v) => v === "public"
    ).length;
    setPublishingKit(null);
    showToast(
      `Published "${publishingKit.name}" (${publicCount} public file${
        publicCount !== 1 ? "s" : ""
      })`
    );
  };

  const handleUnpublish = (kitId: string) => {
    const next = kits.map((kit) =>
      kit.id === kitId ? { ...kit, isPublished: false } : kit
    );
    persistKits(next);
    showToast("Brand kit moved back to Draft");
  };

  const handleCopyLink = (kit: BrandKitItem) => {
    const slug = kit.publicSlug || slugify(kit.name);
    const url = `${window.location.origin}/brands/${slug}`;
    navigator.clipboard?.writeText(url).catch(() => {});
    showToast("Public brand link copied");
  };

  const handleCopyColor = (hex: string) => {
    navigator.clipboard?.writeText(hex).catch(() => {});
    showToast(`Copied ${hex}`);
  };

  const handleSaveRename = (e: React.FormEvent) => {
    e.preventDefault();
    if (!renamingKit || !renameValue.trim()) return;
    const next = kits.map((k) =>
      k.id === renamingKit.id
        ? { ...k, name: renameValue.trim(), publicSlug: slugify(renameValue) }
        : k
    );
    persistKits(next);
    setRenamingKit(null);
    showToast("Brand kit renamed");
  };

  const handleConfirmDelete = () => {
    if (!deletingKit) return;
    const next = kits.filter((k) => k.id !== deletingKit.id);
    persistKits(next);
    setDeletingKit(null);
    showToast("Brand kit deleted");
  };

  const handleLoadSampleKit = () => {
    persistKits(DEFAULT_BRAND_KITS);
    localStorage.setItem(BRAND_KITS_SEED_KEY, "true");
    showToast("Sample brand kit restored");
  };

  return (
    <div className="relative min-h-screen bg-[#f8f9fb] text-zinc-900 overflow-x-hidden">
      {/* Top black fade behind fixed <Navbar /> */}
      <div
        className="pointer-events-none fixed inset-x-0 top-0 z-20 h-36 bg-gradient-to-b from-black/75 via-black/35 to-transparent"
        aria-hidden="true"
      />

      {/* Ambient subtle glows */}
      <div
        className="pointer-events-none fixed -top-24 left-1/3 h-96 w-96 rounded-full bg-emerald-200/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-56 right-1/6 h-80 w-80 rounded-full bg-indigo-200/20 blur-3xl"
        aria-hidden="true"
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-20 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-medium tracking-tight text-zinc-950 sm:text-4xl">
              Brand Kits
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Manage developed brands, control public or private access per
              file, and publish showcases with custom captions.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/my-projects"
              className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800"
            >
              <FolderKanban className="h-4 w-4" />
              Go to My Projects
            </Link>

            <Link
              href="/logo-designer"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-white/75 bg-white/55 px-5 py-2.5 text-sm font-medium text-zinc-900 shadow-[0_8px_24px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/85"
            >
              <Sparkles className="h-4 w-4 text-zinc-800 transition-transform duration-300 group-hover:rotate-12" />
              <span>Create Your Logo</span>
            </Link>
          </div>
        </div>

        {/* Filter & Search Bar */}
        {isLoaded && kits.length > 0 && (
          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-white/80 bg-white/65 p-3 shadow-[0_8px_30px_rgba(0,0,0,0.04)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
            <div className="flex flex-wrap items-center gap-1.5">
              {[
                { id: "all" as const, label: "All Brands", count: counts.all },
                {
                  id: "published" as const,
                  label: "Published",
                  count: counts.published,
                },
                { id: "drafts" as const, label: "Drafts", count: counts.drafts },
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

            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search brands, captions, or files..."
                className="w-full rounded-xl border border-zinc-200/80 bg-white/80 py-2 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-zinc-400 focus:bg-white"
              />
            </div>
          </div>
        )}

        {/* Content */}
        <div className="mt-8">
          {!isLoaded ? (
            <div className="space-y-6">
              <div className="h-64 animate-pulse rounded-3xl border border-white/70 bg-white/60 backdrop-blur-xl" />
            </div>
          ) : kits.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-3xl border border-white/80 bg-white/65 px-6 py-20 text-center shadow-[0_12px_40px_rgba(0,0,0,0.05)] backdrop-blur-xl"
            >
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200/80 bg-white/90 shadow-sm">
                <Palette className="h-7 w-7 text-zinc-400" />
              </div>
              <h2 className="text-xl font-medium tracking-tight text-zinc-900">
                No brand kits yet
              </h2>
              <p className="mt-2 max-w-sm text-sm text-zinc-500">
                Combine your packagings and brand identity documents inside My
                Projects to create your first Brand Kit.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <Link
                  href="/my-projects"
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800"
                >
                  <FolderKanban className="h-4 w-4" />
                  Open My Projects
                </Link>
              </div>

              <button
                type="button"
                onClick={handleLoadSampleKit}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-900"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Load sample brand kit
              </button>
            </motion.div>
          ) : filteredKits.length === 0 ? (
            <div className="rounded-3xl border border-white/80 bg-white/60 px-6 py-16 text-center backdrop-blur-xl">
              <p className="text-sm font-medium text-zinc-700">
                No brand kits match your current filter.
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
            <div className="space-y-6">
              <AnimatePresence mode="popLayout">
                {filteredKits.map((kit) => {
                  const publicCount = kit.assets.filter(
                    (f) => f.visibility !== "private"
                  ).length;
                  const privateCount = kit.assets.length - publicCount;

                  return (
                    <motion.article
                      layout
                      key={kit.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="rounded-3xl border border-white/80 bg-white/75 p-5 shadow-[0_10px_36px_rgba(0,0,0,0.05)] backdrop-blur-xl sm:p-6"
                    >
                      {/* Brand Header */}
                      <div className="flex flex-col gap-4 border-b border-zinc-200/70 pb-5 lg:flex-row lg:items-start lg:justify-between">
                        <div className="space-y-2">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="text-xl font-medium tracking-tight text-zinc-950 sm:text-2xl">
                              {kit.name}
                            </h2>

                            {kit.isPublished ? (
                              <span className="inline-flex items-center gap-1 rounded-full border border-emerald-500/25 bg-emerald-500/12 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                                <Globe className="h-3 w-3" />
                                Published
                              </span>
                            ) : (
                              <span className="inline-flex items-center gap-1 rounded-full border border-zinc-300/80 bg-zinc-100 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
                                <Lock className="h-3 w-3" />
                                Draft
                              </span>
                            )}

                            <span className="rounded-full bg-zinc-900/5 px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
                              {publicCount} public · {privateCount} private
                            </span>
                          </div>

                          {/* Published Caption & Brand About */}
                          {kit.publishCaption && (
                            <p className="text-sm font-medium text-zinc-800">
                              &ldquo;{kit.publishCaption}&rdquo;
                            </p>
                          )}

                          {(kit.brandAbout || kit.description) && (
                            <p className="max-w-2xl text-xs leading-relaxed text-zinc-500 sm:text-sm">
                              {kit.brandAbout || kit.description}
                            </p>
                          )}

                          {/* Meta + Palette */}
                          <div className="flex flex-wrap items-center gap-4 pt-1">
                            <div className="flex items-center gap-1.5 text-[11px] text-zinc-400">
                              <Calendar className="h-3 w-3" />
                              <span>
                                {kit.isPublished && kit.publishedAt
                                  ? `Published ${formatDate(kit.publishedAt)}`
                                  : `Created ${formatDate(kit.createdAt)}`}
                              </span>
                            </div>

                            {kit.colors.length > 0 && (
                              <div className="flex items-center gap-1.5">
                                {kit.colors.slice(0, 6).map((hex, idx) => (
                                  <button
                                    key={`${kit.id}-swatch-${idx}`}
                                    type="button"
                                    onClick={() => handleCopyColor(hex)}
                                    title={`Copy ${hex}`}
                                    className="h-5 w-5 rounded-full border border-black/15 shadow-xs transition hover:scale-110"
                                    style={{ backgroundColor: hex }}
                                  />
                                ))}
                              </div>
                            )}
                          </div>
                        </div>

                        {/* Brand Actions */}
                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openPublishModal(kit)}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-zinc-800"
                          >
                            <Send className="h-3.5 w-3.5" />
                            {kit.isPublished
                              ? "Edit Publish Info"
                              : "Publish Brand Kit"}
                          </button>

                          {kit.isPublished && (
                            <>
                              <button
                                type="button"
                                onClick={() => handleCopyLink(kit)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 transition hover:bg-zinc-50"
                              >
                                <Copy className="h-3.5 w-3.5" />
                                Copy Link
                              </button>
                              <button
                                type="button"
                                onClick={() => handleUnpublish(kit.id)}
                                className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-xs font-medium text-zinc-600 transition hover:bg-zinc-50 hover:text-zinc-900"
                              >
                                Unpublish
                              </button>
                            </>
                          )}

                          <button
                            type="button"
                            onClick={() => {
                              setRenamingKit(kit);
                              setRenameValue(kit.name);
                            }}
                            title="Rename Brand Kit"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingKit(kit)}
                            title="Delete Brand Kit"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-red-200/70 bg-red-50/70 text-red-600 transition hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Brand Files (Individual Public / Private Toggle) */}
                      <div className="mt-5">
                        <div className="mb-3 flex items-center justify-between">
                          <h3 className="text-xs font-medium uppercase tracking-wider text-zinc-500">
                            Brand Files ({kit.assets.length})
                          </h3>
                          <span className="text-[11px] text-zinc-400">
                            Toggle each file between Public and Private
                          </span>
                        </div>

                        {kit.assets.length === 0 ? (
                          <div className="rounded-2xl border border-dashed border-zinc-300/80 bg-zinc-50/60 px-4 py-8 text-center text-xs text-zinc-500">
                            No files attached to this brand kit yet.
                          </div>
                        ) : (
                          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                            {kit.assets.map((file) => {
                              const isPrivate = file.visibility === "private";
                              const isPackaging = file.type === "packaging";

                              return (
                                <div
                                  key={`${kit.id}-${file.id}`}
                                  className={`flex flex-col overflow-hidden rounded-2xl border transition ${
                                    isPrivate
                                      ? "border-zinc-200/90 bg-zinc-50/90"
                                      : "border-zinc-200/70 bg-white/95"
                                  }`}
                                >
                                  {/* Mini Preview */}
                                  <div className="relative h-28 w-full overflow-hidden">
                                    {isPackaging ? (
                                      <div
                                        className="flex h-full w-full items-center justify-center"
                                        style={{
                                          background: `linear-gradient(135deg, ${
                                            file.previewColor || "#0f172a"
                                          }, ${
                                            file.previewGradientEnd || "#334155"
                                          })`,
                                        }}
                                      >
                                        <Package className="h-7 w-7 text-white/90" />
                                      </div>
                                    ) : (
                                      <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950 p-3.5">
                                        <FileText className="h-5 w-5 text-white/80" />
                                        <div className="flex gap-1.5">
                                          {(
                                            file.brandColors || [
                                              "#09090b",
                                              "#0f766e",
                                              "#d4af37",
                                            ]
                                          ).map((c, idx) => (
                                            <span
                                              key={`${file.id}-c-${idx}`}
                                              className="h-5 flex-1 rounded border border-white/20"
                                              style={{ backgroundColor: c }}
                                            />
                                          ))}
                                        </div>
                                      </div>
                                    )}

                                    {/* Visibility Badge */}
                                    <span
                                      className={`absolute right-2.5 top-2.5 inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[10px] font-medium backdrop-blur-md ${
                                        isPrivate
                                          ? "border border-white/20 bg-zinc-950/75 text-white"
                                          : "border border-emerald-400/30 bg-emerald-600/85 text-white"
                                      }`}
                                    >
                                      {isPrivate ? (
                                        <>
                                          <Lock className="h-2.5 w-2.5" />
                                          Private
                                        </>
                                      ) : (
                                        <>
                                          <Globe className="h-2.5 w-2.5" />
                                          Public
                                        </>
                                      )}
                                    </span>
                                  </div>

                                  {/* File Details & Controls */}
                                  <div className="flex flex-1 flex-col p-3.5">
                                    <div className="flex items-center justify-between gap-2">
                                      <span className="text-[10px] font-medium uppercase tracking-wide text-zinc-400">
                                        {isPackaging
                                          ? "Packaging"
                                          : "Brand Identity"}
                                      </span>
                                      {file.label && (
                                        <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                                          {file.label}
                                        </span>
                                      )}
                                    </div>

                                    <h4 className="mt-1 line-clamp-1 text-sm font-medium text-zinc-900">
                                      {file.title}
                                    </h4>

                                    <div className="mt-auto flex items-center gap-2 pt-3.5">
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleToggleFileVisibility(
                                            kit.id,
                                            file.id
                                          )
                                        }
                                        className={`inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-medium transition ${
                                          isPrivate
                                            ? "border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                            : "border-zinc-200 bg-zinc-50 text-zinc-700 hover:bg-zinc-100"
                                        }`}
                                      >
                                        {isPrivate ? (
                                          <>
                                            <Globe className="h-3 w-3" />
                                            Make Public
                                          </>
                                        ) : (
                                          <>
                                            <Lock className="h-3 w-3" />
                                            Make Private
                                          </>
                                        )}
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() =>
                                          setViewingFile({
                                            kitName: kit.name,
                                            file,
                                          })
                                        }
                                        title="Preview file"
                                        className="inline-flex h-7 w-7 items-center justify-center rounded-xl border border-zinc-200 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                                      >
                                        <Eye className="h-3.5 w-3.5" />
                                      </button>
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    </motion.article>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      {/* Publish Brand Kit Modal */}
      <AnimatePresence>
        {publishingKit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPublishingKit(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={handleConfirmPublish}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between border-b border-zinc-200/70 px-6 py-4">
                <div>
                  <h3 className="text-base font-medium text-zinc-950">
                    Publish Brand Kit
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Add a caption, describe{" "}
                    <span className="font-medium text-zinc-800">
                      {publishingKit.name}
                    </span>
                    , and choose which files are public or private.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setPublishingKit(null)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto p-6">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Caption *
                  </label>
                  <input
                    type="text"
                    required
                    value={publishCaption}
                    onChange={(e) => setPublishCaption(e.target.value)}
                    placeholder="e.g. Introducing our refreshed Ceylon Tea identity & packaging"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    About the Brand *
                  </label>
                  <textarea
                    rows={4}
                    required
                    value={brandAbout}
                    onChange={(e) => setBrandAbout(e.target.value)}
                    placeholder="Share the story, vision, typography, and packaging highlights of this brand..."
                    className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
                  />
                </div>

                {/* Per-file Public / Private Visibility */}
                <div>
                  <span className="mb-2 block text-xs font-medium text-zinc-700">
                    File Visibility
                  </span>
                  <div className="space-y-2">
                    {publishingKit.assets.map((file) => {
                      const vis = draftVisibilities[file.id] || "public";
                      const isPrivate = vis === "private";

                      return (
                        <div
                          key={`pub-file-${file.id}`}
                          className="flex items-center justify-between gap-3 rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5"
                        >
                          <div className="flex min-w-0 items-center gap-2.5">
                            {file.type === "packaging" ? (
                              <Package className="h-4 w-4 shrink-0 text-zinc-500" />
                            ) : (
                              <FileText className="h-4 w-4 shrink-0 text-zinc-500" />
                            )}
                            <span className="truncate text-xs font-medium text-zinc-900">
                              {file.title}
                            </span>
                          </div>

                          <div className="flex shrink-0 items-center gap-1 rounded-lg bg-zinc-100 p-0.5">
                            <button
                              type="button"
                              onClick={() =>
                                setDraftVisibilities((prev) => ({
                                  ...prev,
                                  [file.id]: "public",
                                }))
                              }
                              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                                !isPrivate
                                  ? "bg-white text-emerald-700 shadow-xs"
                                  : "text-zinc-500 hover:text-zinc-800"
                              }`}
                            >
                              <Globe className="h-3 w-3" />
                              Public
                            </button>
                            <button
                              type="button"
                              onClick={() =>
                                setDraftVisibilities((prev) => ({
                                  ...prev,
                                  [file.id]: "private",
                                }))
                              }
                              className={`inline-flex items-center gap-1 rounded-md px-2.5 py-1 text-[11px] font-medium transition ${
                                isPrivate
                                  ? "bg-zinc-950 text-white shadow-xs"
                                  : "text-zinc-500 hover:text-zinc-800"
                              }`}
                            >
                              <Lock className="h-3 w-3" />
                              Private
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-zinc-200/70 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setPublishingKit(null)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-5 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  <Check className="h-3.5 w-3.5" />
                  {publishingKit.isPublished ? "Update Published Kit" : "Publish Now"}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Rename Modal */}
      <AnimatePresence>
        {renamingKit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setRenamingKit(null)}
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
                Rename Brand Kit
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
                  onClick={() => setRenamingKit(null)}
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

      {/* File Preview Modal */}
      <AnimatePresence>
        {viewingFile && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setViewingFile(null)}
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
                <div>
                  <span className="text-[11px] text-zinc-500">
                    {viewingFile.kitName}
                  </span>
                  <h3 className="text-base font-medium text-zinc-950">
                    {viewingFile.file.title}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setViewingFile(null)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3 text-xs text-zinc-600">
                <div className="flex items-center gap-2">
                  <span className="font-medium text-zinc-900">Visibility:</span>
                  <span className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-2 py-0.5 font-medium text-zinc-700">
                    {viewingFile.file.visibility === "private" ? (
                      <>
                        <Lock className="h-3 w-3" /> Private
                      </>
                    ) : (
                      <>
                        <Globe className="h-3 w-3" /> Public
                      </>
                    )}
                  </span>
                </div>
                {viewingFile.file.dimensions && (
                  <p>
                    <span className="font-medium text-zinc-900">
                      Dimensions:
                    </span>{" "}
                    {viewingFile.file.dimensions}
                  </p>
                )}
                {viewingFile.file.summary && (
                  <p className="rounded-2xl bg-zinc-50 p-3.5 leading-relaxed">
                    {viewingFile.file.summary}
                  </p>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Brand Kit Modal */}
      <AnimatePresence>
        {deletingKit && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeletingKit(null)}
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
                Delete Brand Kit?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                Are you sure you want to delete{" "}
                <span className="font-medium text-zinc-800">
                  {deletingKit.name}
                </span>
                ? Original files inside My Assets will not be deleted.
              </p>
              <div className="mt-6 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeletingKit(null)}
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