"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  FolderKanban,
  FolderPlus,
  Plus,
  Search,
  Package,
  FileText,
  Sparkles,
  X,
  Check,
  Trash2,
  Pencil,
  Layers,
  Calendar,
  Palette,
  RefreshCw,
  AlertTriangle,
  BookmarkPlus,
  ArrowRight,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Types & Storage Keys
// ---------------------------------------------------------------------------

export type AssetType = "packaging" | "brand-identity";

export interface SavedAsset {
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
}

export interface ProjectItem {
  id: string;
  name: string;
  description?: string;
  client?: string;
  createdAt: string;
  updatedAt: string;
  assetIds: string[];
}

export interface BrandKitItem {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  sourceProjectId?: string;
  sourceProjectName?: string;
  assets: SavedAsset[];
  colors: string[];
}

const ASSETS_STORAGE_KEY = "artystry_my_assets";
const PROJECTS_STORAGE_KEY = "artystry_my_projects";
const PROJECTS_SEED_KEY = "artystry_my_projects_seeded_v1";
const BRAND_KITS_STORAGE_KEY = "artystry_brand_kits";

// Fallback sample assets if user visits /my-projects before /my-assets
const FALLBACK_ASSETS: SavedAsset[] = [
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

const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: "default-project-1",
    name: "Ceylon Tea Launch Campaign",
    description:
      "Packaging dieline and core brand identity assets combined for the seasonal product launch.",
    client: "Artystry Studio",
    createdAt: "2026-12-27T12:00:00.000Z",
    updatedAt: "2026-12-27T12:00:00.000Z",
    assetIds: ["default-pkg-1", "default-brand-1"],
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

function readJsonArray<T>(key: string): T[] {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeJsonArray<T>(key: string, data: T[]): void {
  try {
    localStorage.setItem(key, JSON.stringify(data));
  } catch {
    // Ignore storage quota errors
  }
}

function extractColorsFromAssets(assets: SavedAsset[]): string[] {
  const set = new Set<string>();
  assets.forEach((asset) => {
    if (asset.previewColor) set.add(asset.previewColor.toLowerCase());
    if (asset.previewGradientEnd)
      set.add(asset.previewGradientEnd.toLowerCase());
    if (asset.brandColors) {
      asset.brandColors.forEach((hex) => set.add(hex.toLowerCase()));
    }
  });
  return Array.from(set);
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function MyProjectsWorkspace() {
  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [assets, setAssets] = useState<SavedAsset[]>([]);
  const [brandKitCount, setBrandKitCount] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);

  const [searchQuery, setSearchQuery] = useState("");

  // Create / Rename Project Modal
  const [projectModalOpen, setProjectModalOpen] = useState(false);
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(
    null
  );
  const [projectName, setProjectName] = useState("");
  const [projectDescription, setProjectDescription] = useState("");
  const [projectClient, setProjectClient] = useState("");

  // Add from My Assets Modal
  const [addAssetsProject, setAddAssetsProject] = useState<ProjectItem | null>(
    null
  );
  const [assetSearch, setAssetSearch] = useState("");
  const [selectedAssetIdsToAdd, setSelectedAssetIdsToAdd] = useState<string[]>(
    []
  );

  // Create Brand Kit Modal
  const [kitProject, setKitProject] = useState<ProjectItem | null>(null);
  const [kitName, setKitName] = useState("");
  const [kitDescription, setKitDescription] = useState("");
  const [kitSelectedAssetIds, setKitSelectedAssetIds] = useState<string[]>([]);
  const [kitCustomColor, setKitCustomColor] = useState("#0f766e");
  const [kitExtraColors, setKitExtraColors] = useState<string[]>([]);

  // Delete Project Modal
  const [deletingProject, setDeletingProject] = useState<ProjectItem | null>(
    null
  );

  // Toast
  const [toast, setToast] = useState<{
    message: string;
    showBrandKitsLink?: boolean;
  } | null>(null);

  const showToast = (message: string, showBrandKitsLink = false) => {
    setToast({ message, showBrandKitsLink });
    setTimeout(() => {
      setToast((prev) => (prev?.message === message ? null : prev));
    }, 3400);
  };

  // Load local data
  useEffect(() => {
    const storedAssets = readJsonArray<SavedAsset>(ASSETS_STORAGE_KEY);
    if (storedAssets.length > 0) {
      setAssets(storedAssets);
    } else {
      setAssets(FALLBACK_ASSETS);
      writeJsonArray(ASSETS_STORAGE_KEY, FALLBACK_ASSETS);
    }

    const storedProjects = readJsonArray<ProjectItem>(PROJECTS_STORAGE_KEY);
    const alreadySeeded = localStorage.getItem(PROJECTS_SEED_KEY) === "true";

    if (storedProjects.length > 0) {
      setProjects(storedProjects);
      if (!alreadySeeded) {
        localStorage.setItem(PROJECTS_SEED_KEY, "true");
      }
    } else if (!alreadySeeded) {
      setProjects(DEFAULT_PROJECTS);
      writeJsonArray(PROJECTS_STORAGE_KEY, DEFAULT_PROJECTS);
      localStorage.setItem(PROJECTS_SEED_KEY, "true");
    } else {
      setProjects([]);
    }

    const storedKits = readJsonArray<BrandKitItem>(BRAND_KITS_STORAGE_KEY);
    setBrandKitCount(storedKits.length);

    setIsLoaded(true);
  }, []);

  const persistProjects = (next: ProjectItem[]) => {
    setProjects(next);
    writeJsonArray(PROJECTS_STORAGE_KEY, next);
  };

  const assetsById = useMemo(() => {
    const map = new Map<string, SavedAsset>();
    assets.forEach((a) => map.set(a.id, a));
    return map;
  }, [assets]);

  const filteredProjects = useMemo(() => {
    if (!searchQuery.trim()) return projects;
    const q = searchQuery.toLowerCase();
    return projects.filter((p) => {
      const matchesMeta =
        p.name.toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        (p.client || "").toLowerCase().includes(q);
      if (matchesMeta) return true;
      return p.assetIds.some((id) =>
        (assetsById.get(id)?.title || "").toLowerCase().includes(q)
      );
    });
  }, [projects, searchQuery, assetsById]);

  const modalFilteredAssets = useMemo(() => {
    if (!assetSearch.trim()) return assets;
    const q = assetSearch.toLowerCase();
    return assets.filter(
      (a) =>
        a.title.toLowerCase().includes(q) ||
        (a.label || "").toLowerCase().includes(q) ||
        a.type.toLowerCase().includes(q)
    );
  }, [assets, assetSearch]);

  // Derived Brand Kit preview colors
  const kitPreviewColors = useMemo(() => {
    const selectedAssets = kitSelectedAssetIds
      .map((id) => assetsById.get(id))
      .filter((a): a is SavedAsset => Boolean(a));
    const merged = new Set([
      ...extractColorsFromAssets(selectedAssets),
      ...kitExtraColors.map((c) => c.toLowerCase()),
    ]);
    return Array.from(merged);
  }, [kitSelectedAssetIds, assetsById, kitExtraColors]);

  // Handlers: Create / Edit Project
  const openCreateProjectModal = () => {
    setEditingProject(null);
    setProjectName("");
    setProjectDescription("");
    setProjectClient("");
    setProjectModalOpen(true);
  };

  const openEditProjectModal = (project: ProjectItem) => {
    setEditingProject(project);
    setProjectName(project.name);
    setProjectDescription(project.description || "");
    setProjectClient(project.client || "");
    setProjectModalOpen(true);
  };

  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = projectName.trim();
    if (!trimmed) return;
    const now = new Date().toISOString();

    if (editingProject) {
      const next = projects.map((p) =>
        p.id === editingProject.id
          ? {
              ...p,
              name: trimmed,
              description: projectDescription.trim() || undefined,
              client: projectClient.trim() || undefined,
              updatedAt: now,
            }
          : p
      );
      persistProjects(next);
      showToast("Project updated");
    } else {
      const created: ProjectItem = {
        id: `proj-${Date.now()}`,
        name: trimmed,
        description: projectDescription.trim() || undefined,
        client: projectClient.trim() || undefined,
        createdAt: now,
        updatedAt: now,
        assetIds: [],
      };
      persistProjects([created, ...projects]);
      showToast("Project created");
    }

    setProjectModalOpen(false);
  };

  const handleConfirmDeleteProject = () => {
    if (!deletingProject) return;
    const next = projects.filter((p) => p.id !== deletingProject.id);
    persistProjects(next);
    setDeletingProject(null);
    showToast("Project deleted");
  };

  const handleLoadSampleProject = () => {
    persistProjects(DEFAULT_PROJECTS);
    localStorage.setItem(PROJECTS_SEED_KEY, "true");
    showToast("Sample project restored");
  };

  // Handlers: Add / Remove Assets
  const openAddAssetsModal = (project: ProjectItem) => {
    setAddAssetsProject(project);
    setAssetSearch("");
    setSelectedAssetIdsToAdd([]);
  };

  const toggleAssetToAdd = (assetId: string) => {
    setSelectedAssetIdsToAdd((prev) =>
      prev.includes(assetId)
        ? prev.filter((id) => id !== assetId)
        : [...prev, assetId]
    );
  };

  const handleConfirmAddAssets = () => {
    if (!addAssetsProject || selectedAssetIdsToAdd.length === 0) return;
    const now = new Date().toISOString();
    const next = projects.map((p) => {
      if (p.id !== addAssetsProject.id) return p;
      const merged = Array.from(
        new Set([...p.assetIds, ...selectedAssetIdsToAdd])
      );
      return { ...p, assetIds: merged, updatedAt: now };
    });
    persistProjects(next);
    setAddAssetsProject(null);
    showToast(
      `Added ${selectedAssetIdsToAdd.length} asset${
        selectedAssetIdsToAdd.length > 1 ? "s" : ""
      } to project`
    );
  };

  const handleRemoveAssetFromProject = (projectId: string, assetId: string) => {
    const now = new Date().toISOString();
    const next = projects.map((p) =>
      p.id === projectId
        ? {
            ...p,
            assetIds: p.assetIds.filter((id) => id !== assetId),
            updatedAt: now,
          }
        : p
    );
    persistProjects(next);
    showToast("Asset removed from project");
  };

  // Handlers: Create Brand Kit
  const openBrandKitModal = (project: ProjectItem) => {
    setKitProject(project);
    setKitName(`${project.name} Brand Kit`);
    setKitDescription(project.description || "");
    setKitSelectedAssetIds(project.assetIds.filter((id) => assetsById.has(id)));
    setKitExtraColors([]);
  };

  const toggleKitAsset = (assetId: string) => {
    setKitSelectedAssetIds((prev) =>
      prev.includes(assetId)
        ? prev.filter((id) => id !== assetId)
        : [...prev, assetId]
    );
  };

  const handleAddCustomKitColor = () => {
    const normalized = kitCustomColor.trim().toLowerCase();
    if (!normalized) return;
    setKitExtraColors((prev) =>
      prev.includes(normalized) ? prev : [...prev, normalized]
    );
  };

  const handleCreateBrandKit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!kitProject) return;
    const trimmedName = kitName.trim();
    if (!trimmedName) return;

    const selectedAssets = kitSelectedAssetIds
      .map((id) => assetsById.get(id))
      .filter((a): a is SavedAsset => Boolean(a));

    const newKit: BrandKitItem = {
      id: `kit-${Date.now()}`,
      name: trimmedName,
      description: kitDescription.trim() || undefined,
      createdAt: new Date().toISOString(),
      sourceProjectId: kitProject.id,
      sourceProjectName: kitProject.name,
      assets: selectedAssets,
      colors: kitPreviewColors,
    };

    const existingKits = readJsonArray<BrandKitItem>(BRAND_KITS_STORAGE_KEY);
    const updatedKits = [newKit, ...existingKits];
    writeJsonArray(BRAND_KITS_STORAGE_KEY, updatedKits);
    setBrandKitCount(updatedKits.length);
    setKitProject(null);
    showToast(`Brand kit "${trimmedName}" added to Brand Kits`, true);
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
        className="pointer-events-none fixed -top-24 left-1/4 h-96 w-96 rounded-full bg-teal-200/25 blur-3xl"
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
              My Projects
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Organize items from My Assets and combine them into custom Brand
              Kits.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/brand-kits"
              className="group relative inline-flex items-center gap-2 overflow-hidden rounded-full border border-white/75 bg-white/55 px-4 py-2.5 text-sm font-medium text-zinc-900 shadow-[0_8px_24px_rgba(0,0,0,0.08),inset_0_1px_0_rgba(255,255,255,0.9)] backdrop-blur-xl transition-all duration-300 hover:-translate-y-0.5 hover:bg-white/80"
            >
              <Sparkles className="h-4 w-4 text-zinc-800" />
              <span>Brand Kits</span>
              <span className="rounded-full bg-zinc-900/10 px-2 py-0.5 text-[11px] font-medium text-zinc-800">
                {brandKitCount}
              </span>
            </Link>

            <button
              type="button"
              onClick={openCreateProjectModal}
              className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800"
            >
              <FolderPlus className="h-4 w-4" />
              New Project
            </button>
          </div>
        </div>

        {/* Search Bar */}
        {isLoaded && projects.length > 0 && (
          <div className="mt-8 flex flex-col gap-3 rounded-2xl border border-white/80 bg-white/65 p-3 shadow-[0_8px_30px_rgba(0,0,0,0.04)] backdrop-blur-xl sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-2 px-2 text-xs font-medium text-zinc-600 sm:text-sm">
              <FolderKanban className="h-4 w-4 text-zinc-800" />
              <span>
                {projects.length} project{projects.length !== 1 ? "s" : ""}
              </span>
              <span className="text-zinc-300">·</span>
              <Link
                href="/my-assets"
                className="text-zinc-600 underline decoration-zinc-300 underline-offset-4 transition hover:text-zinc-950"
              >
                Manage My Assets ({assets.length})
              </Link>
            </div>

            <div className="relative w-full sm:w-80">
              <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search projects or included assets..."
                className="w-full rounded-xl border border-zinc-200/80 bg-white/80 py-2 pl-10 pr-4 text-sm text-zinc-900 placeholder:text-zinc-400 outline-none transition focus:border-zinc-400 focus:bg-white"
              />
            </div>
          </div>
        )}

        {/* Content */}
        <div className="mt-8">
          {!isLoaded ? (
            <div className="space-y-5">
              <div className="h-56 animate-pulse rounded-3xl border border-white/70 bg-white/60 backdrop-blur-xl" />
            </div>
          ) : projects.length === 0 ? (
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              className="mx-auto flex max-w-xl flex-col items-center justify-center rounded-3xl border border-white/80 bg-white/65 px-6 py-20 text-center shadow-[0_12px_40px_rgba(0,0,0,0.05)] backdrop-blur-xl"
            >
              <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl border border-zinc-200/80 bg-white/90 shadow-sm">
                <FolderKanban className="h-7 w-7 text-zinc-400" />
              </div>
              <h2 className="text-xl font-medium tracking-tight text-zinc-900">
                No projects yet
              </h2>
              <p className="mt-2 max-w-sm text-sm text-zinc-500">
                Create a project to group your packagings and brand identity
                documents together, then combine them into a Brand Kit.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-3">
                <button
                  type="button"
                  onClick={openCreateProjectModal}
                  className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-zinc-800"
                >
                  <Plus className="h-4 w-4" />
                  Create Project
                </button>
                <Link
                  href="/my-assets"
                  className="inline-flex items-center gap-2 rounded-full border border-white/80 bg-white/65 px-6 py-2.5 text-sm font-medium text-zinc-900 shadow-sm backdrop-blur-xl transition hover:bg-white/90"
                >
                  Browse My Assets
                </Link>
              </div>

              <button
                type="button"
                onClick={handleLoadSampleProject}
                className="mt-6 inline-flex items-center gap-1.5 text-xs font-medium text-zinc-500 transition hover:text-zinc-900"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Load sample project
              </button>
            </motion.div>
          ) : filteredProjects.length === 0 ? (
            <div className="rounded-3xl border border-white/80 bg-white/60 px-6 py-16 text-center backdrop-blur-xl">
              <p className="text-sm font-medium text-zinc-700">
                No projects match your search.
              </p>
              <button
                type="button"
                onClick={() => setSearchQuery("")}
                className="mt-3 text-xs font-medium text-zinc-900 underline underline-offset-4 hover:text-zinc-600"
              >
                Clear search
              </button>
            </div>
          ) : (
            <div className="space-y-6">
              <AnimatePresence mode="popLayout">
                {filteredProjects.map((project) => {
                  const projectAssets = project.assetIds
                    .map((id) => assetsById.get(id))
                    .filter((a): a is SavedAsset => Boolean(a));

                  return (
                    <motion.section
                      layout
                      key={project.id}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.98 }}
                      className="rounded-3xl border border-white/80 bg-white/75 p-5 shadow-[0_10px_34px_rgba(0,0,0,0.05)] backdrop-blur-xl sm:p-6"
                    >
                      {/* Project Header */}
                      <div className="flex flex-col gap-4 border-b border-zinc-200/70 pb-5 sm:flex-row sm:items-start sm:justify-between">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2.5">
                            <h2 className="text-xl font-medium tracking-tight text-zinc-950">
                              {project.name}
                            </h2>
                            <span className="inline-flex items-center gap-1 rounded-full bg-zinc-900/5 px-2.5 py-0.5 text-[11px] font-medium text-zinc-700">
                              <Layers className="h-3 w-3" />
                              {projectAssets.length} item
                              {projectAssets.length !== 1 ? "s" : ""}
                            </span>
                            {project.client && (
                              <span className="rounded-full border border-zinc-200/80 bg-white px-2.5 py-0.5 text-[11px] font-medium text-zinc-600">
                                {project.client}
                              </span>
                            )}
                          </div>
                          {project.description && (
                            <p className="max-w-2xl text-xs leading-relaxed text-zinc-500 sm:text-sm">
                              {project.description}
                            </p>
                          )}
                          <div className="flex items-center gap-1.5 pt-1 text-[11px] text-zinc-400">
                            <Calendar className="h-3 w-3" />
                            <span>Updated {formatDate(project.updatedAt)}</span>
                          </div>
                        </div>

                        <div className="flex flex-wrap items-center gap-2">
                          <button
                            type="button"
                            onClick={() => openAddAssetsModal(project)}
                            className="inline-flex items-center gap-1.5 rounded-xl border border-zinc-200/90 bg-white px-3.5 py-2 text-xs font-medium text-zinc-800 shadow-xs transition hover:bg-zinc-50"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add from My Assets
                          </button>

                          <button
                            type="button"
                            onClick={() => openBrandKitModal(project)}
                            disabled={projectAssets.length === 0}
                            className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-3.5 py-2 text-xs font-medium text-white shadow-xs transition hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                          >
                            <BookmarkPlus className="h-3.5 w-3.5" />
                            Create Brand Kit
                          </button>

                          <button
                            type="button"
                            onClick={() => openEditProjectModal(project)}
                            title="Edit Project"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-zinc-200/80 bg-white text-zinc-600 transition hover:bg-zinc-100 hover:text-zinc-900"
                          >
                            <Pencil className="h-3.5 w-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={() => setDeletingProject(project)}
                            title="Delete Project"
                            className="inline-flex h-8 w-8 items-center justify-center rounded-xl border border-red-200/70 bg-red-50/70 text-red-600 transition hover:bg-red-100"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Included Assets */}
                      {projectAssets.length === 0 ? (
                        <div className="mt-5 flex flex-col items-center justify-center rounded-2xl border border-dashed border-zinc-300/80 bg-zinc-50/60 px-4 py-10 text-center">
                          <p className="text-xs font-medium text-zinc-600">
                            No assets added to this project yet.
                          </p>
                          <button
                            type="button"
                            onClick={() => openAddAssetsModal(project)}
                            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-zinc-900 px-4 py-1.5 text-xs font-medium text-white transition hover:bg-zinc-800"
                          >
                            <Plus className="h-3.5 w-3.5" />
                            Add from My Assets
                          </button>
                        </div>
                      ) : (
                        <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
                          {projectAssets.map((asset) => {
                            const isPackaging = asset.type === "packaging";
                            return (
                              <div
                                key={`${project.id}-${asset.id}`}
                                className="group relative flex flex-col overflow-hidden rounded-2xl border border-zinc-200/70 bg-white/90 shadow-xs transition hover:border-zinc-300"
                              >
                                <div className="relative h-24 w-full overflow-hidden">
                                  {isPackaging ? (
                                    <div
                                      className="flex h-full w-full items-center justify-center"
                                      style={{
                                        background: `linear-gradient(135deg, ${
                                          asset.previewColor || "#0f172a"
                                        }, ${
                                          asset.previewGradientEnd || "#334155"
                                        })`,
                                      }}
                                    >
                                      <Package className="h-6 w-6 text-white/90" />
                                    </div>
                                  ) : (
                                    <div className="flex h-full w-full flex-col justify-between bg-gradient-to-br from-zinc-900 via-zinc-800 to-zinc-950 p-3">
                                      <FileText className="h-4 w-4 text-white/80" />
                                      <div className="flex gap-1">
                                        {(
                                          asset.brandColors || [
                                            "#09090b",
                                            "#0f766e",
                                            "#d4af37",
                                          ]
                                        ).map((c, idx) => (
                                          <span
                                            key={`${asset.id}-swatch-${idx}`}
                                            className="h-4 flex-1 rounded border border-white/20"
                                            style={{ backgroundColor: c }}
                                          />
                                        ))}
                                      </div>
                                    </div>
                                  )}

                                  <button
                                    type="button"
                                    onClick={() =>
                                      handleRemoveAssetFromProject(
                                        project.id,
                                        asset.id
                                      )
                                    }
                                    title="Remove from project"
                                    className="absolute right-2 top-2 inline-flex h-6 w-6 items-center justify-center rounded-full bg-black/55 text-white opacity-90 backdrop-blur-md transition hover:bg-red-600 sm:opacity-0 sm:group-hover:opacity-100"
                                  >
                                    <X className="h-3.5 w-3.5" />
                                  </button>
                                </div>

                                <div className="p-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="text-[10px] font-medium uppercase tracking-wide text-zinc-400">
                                      {isPackaging
                                        ? "Packaging"
                                        : "Brand Identity"}
                                    </span>
                                    {asset.label && (
                                      <span className="rounded-full bg-zinc-100 px-2 py-0.5 text-[10px] font-medium text-zinc-600">
                                        {asset.label}
                                      </span>
                                    )}
                                  </div>
                                  <h3 className="mt-1 line-clamp-1 text-xs font-medium text-zinc-900">
                                    {asset.title}
                                  </h3>
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </motion.section>
                  );
                })}
              </AnimatePresence>
            </div>
          )}
        </div>
      </main>

      {/* Create / Edit Project Modal */}
      <AnimatePresence>
        {projectModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setProjectModalOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={handleSaveProject}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-base font-medium text-zinc-950">
                  {editingProject ? "Edit Project" : "New Project"}
                </h3>
                <button
                  type="button"
                  onClick={() => setProjectModalOpen(false)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-4 space-y-3.5">
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Project Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={projectName}
                    onChange={(e) => setProjectName(e.target.value)}
                    placeholder="e.g. Ceylon Tea Launch 2027"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Client / Brand (optional)
                  </label>
                  <input
                    type="text"
                    value={projectClient}
                    onChange={(e) => setProjectClient(e.target.value)}
                    placeholder="e.g. Artystry Studio"
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Description (optional)
                  </label>
                  <textarea
                    rows={3}
                    value={projectDescription}
                    onChange={(e) => setProjectDescription(e.target.value)}
                    placeholder="Short notes about this project..."
                    className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
                  />
                </div>
              </div>

              <div className="mt-6 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setProjectModalOpen(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-zinc-950 px-5 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  {editingProject ? "Save Changes" : "Create Project"}
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Add from My Assets Modal */}
      <AnimatePresence>
        {addAssetsProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setAddAssetsProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[85vh] w-full max-w-2xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between border-b border-zinc-200/70 px-6 py-4">
                <div>
                  <h3 className="text-base font-medium text-zinc-950">
                    Add from My Assets
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Select packagings or brand identity docs to add to{" "}
                    <span className="font-medium text-zinc-800">
                      {addAssetsProject.name}
                    </span>
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setAddAssetsProject(null)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="border-b border-zinc-100 px-6 py-3">
                <div className="relative">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
                  <input
                    type="text"
                    value={assetSearch}
                    onChange={(e) => setAssetSearch(e.target.value)}
                    placeholder="Search My Assets..."
                    className="w-full rounded-xl border border-zinc-200 bg-white py-2 pl-9 pr-3 text-sm outline-none focus:border-zinc-400"
                  />
                </div>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                {modalFilteredAssets.length === 0 ? (
                  <div className="py-10 text-center text-xs text-zinc-500">
                    No matching assets found in My Assets.
                  </div>
                ) : (
                  <div className="grid gap-3 sm:grid-cols-2">
                    {modalFilteredAssets.map((asset) => {
                      const alreadyAdded = addAssetsProject.assetIds.includes(
                        asset.id
                      );
                      const checked = selectedAssetIdsToAdd.includes(asset.id);
                      const isPackaging = asset.type === "packaging";

                      return (
                        <button
                          key={asset.id}
                          type="button"
                          disabled={alreadyAdded}
                          onClick={() => toggleAssetToAdd(asset.id)}
                          className={`flex items-center gap-3 rounded-2xl border p-3 text-left transition ${
                            alreadyAdded
                              ? "cursor-not-allowed border-zinc-200 bg-zinc-50 opacity-60"
                              : checked
                              ? "border-zinc-950 bg-zinc-900/[0.04] ring-1 ring-zinc-950"
                              : "border-zinc-200 bg-white hover:border-zinc-300"
                          }`}
                        >
                          <div
                            className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-white"
                            style={{
                              background: isPackaging
                                ? `linear-gradient(135deg, ${
                                    asset.previewColor || "#0f172a"
                                  }, ${asset.previewGradientEnd || "#334155"})`
                                : "linear-gradient(135deg, #18181b, #3f3f46)",
                            }}
                          >
                            {isPackaging ? (
                              <Package className="h-5 w-5" />
                            ) : (
                              <FileText className="h-5 w-5" />
                            )}
                          </div>

                          <div className="min-w-0 flex-1">
                            <p className="truncate text-xs font-medium text-zinc-900">
                              {asset.title}
                            </p>
                            <p className="mt-0.5 text-[11px] text-zinc-500">
                              {isPackaging ? "Packaging" : "Brand Identity"}
                              {asset.label ? ` · ${asset.label}` : ""}
                            </p>
                          </div>

                          <div
                            className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border ${
                              alreadyAdded
                                ? "border-emerald-500 bg-emerald-500 text-white"
                                : checked
                                ? "border-zinc-950 bg-zinc-950 text-white"
                                : "border-zinc-300 bg-white"
                            }`}
                          >
                            {(alreadyAdded || checked) && (
                              <Check className="h-3 w-3" />
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>

              <div className="flex items-center justify-between border-t border-zinc-200/70 px-6 py-4">
                <span className="text-xs text-zinc-500">
                  {selectedAssetIdsToAdd.length} selected
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setAddAssetsProject(null)}
                    className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="button"
                    disabled={selectedAssetIdsToAdd.length === 0}
                    onClick={handleConfirmAddAssets}
                    className="rounded-xl bg-zinc-950 px-5 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                  >
                    Add Selected
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Create Brand Kit Modal */}
      <AnimatePresence>
        {kitProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setKitProject(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={handleCreateBrandKit}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between border-b border-zinc-200/70 px-6 py-4">
                <div>
                  <h3 className="text-base font-medium text-zinc-950">
                    Create Brand Kit
                  </h3>
                  <p className="text-xs text-zinc-500">
                    Combine assets from{" "}
                    <span className="font-medium text-zinc-800">
                      {kitProject.name}
                    </span>{" "}
                    into a Brand Kit.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setKitProject(null)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-5 overflow-y-auto p-6">
                {/* Custom Brand Kit Name */}
                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Brand Kit Name *
                  </label>
                  <input
                    type="text"
                    required
                    value={kitName}
                    onChange={(e) => setKitName(e.target.value)}
                    placeholder="Enter any name for your Brand Kit..."
                    className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
                  />
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Description (optional)
                  </label>
                  <textarea
                    rows={2}
                    value={kitDescription}
                    onChange={(e) => setKitDescription(e.target.value)}
                    placeholder="Usage notes for this Brand Kit..."
                    className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm text-zinc-900 outline-none transition focus:border-zinc-400"
                  />
                </div>

                {/* Select Assets to Include */}
                <div>
                  <span className="mb-2 block text-xs font-medium text-zinc-700">
                    Select Assets to Combine ({kitSelectedAssetIds.length})
                  </span>
                  <div className="space-y-2">
                    {kitProject.assetIds
                      .map((id) => assetsById.get(id))
                      .filter((a): a is SavedAsset => Boolean(a))
                      .map((asset) => {
                        const checked = kitSelectedAssetIds.includes(asset.id);
                        return (
                          <button
                            key={`kit-select-${asset.id}`}
                            type="button"
                            onClick={() => toggleKitAsset(asset.id)}
                            className={`flex w-full items-center justify-between rounded-xl border px-3.5 py-2.5 text-left transition ${
                              checked
                                ? "border-zinc-950 bg-zinc-900/[0.04]"
                                : "border-zinc-200 bg-white hover:border-zinc-300"
                            }`}
                          >
                            <div className="flex items-center gap-2.5">
                              {asset.type === "packaging" ? (
                                <Package className="h-4 w-4 text-zinc-600" />
                              ) : (
                                <FileText className="h-4 w-4 text-zinc-600" />
                              )}
                              <span className="text-xs font-medium text-zinc-900">
                                {asset.title}
                              </span>
                            </div>
                            <span
                              className={`flex h-5 w-5 items-center justify-center rounded-full border ${
                                checked
                                  ? "border-zinc-950 bg-zinc-950 text-white"
                                  : "border-zinc-300"
                              }`}
                            >
                              {checked && <Check className="h-3 w-3" />}
                            </span>
                          </button>
                        );
                      })}
                  </div>
                </div>

                {/* Combined Palette */}
                <div>
                  <div className="mb-2 flex items-center justify-between">
                    <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-700">
                      <Palette className="h-3.5 w-3.5" />
                      Combined Color Palette
                    </span>
                    <div className="flex items-center gap-1.5">
                      <input
                        type="color"
                        value={kitCustomColor}
                        onChange={(e) => setKitCustomColor(e.target.value)}
                        className="h-6 w-7 cursor-pointer rounded border border-zinc-200 bg-transparent p-0"
                        title="Pick extra color"
                      />
                      <button
                        type="button"
                        onClick={handleAddCustomKitColor}
                        className="rounded-lg border border-zinc-200 px-2 py-1 text-[11px] font-medium text-zinc-700 hover:bg-zinc-50"
                      >
                        + Add Swatch
                      </button>
                    </div>
                  </div>
                  {kitPreviewColors.length === 0 ? (
                    <p className="text-xs text-zinc-400">
                      No colors detected yet. Add a custom swatch above.
                    </p>
                  ) : (
                    <div className="flex flex-wrap gap-2">
                      {kitPreviewColors.map((hex) => (
                        <div
                          key={hex}
                          className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-2.5 py-1 text-[11px] font-mono text-zinc-700"
                        >
                          <span
                            className="h-3.5 w-3.5 rounded-full border border-black/10"
                            style={{ backgroundColor: hex }}
                          />
                          <span>{hex}</span>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 border-t border-zinc-200/70 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setKitProject(null)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={!kitName.trim() || kitSelectedAssetIds.length === 0}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-zinc-950 px-5 py-2 text-xs font-medium text-white hover:bg-zinc-800 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <BookmarkPlus className="h-3.5 w-3.5" />
                  Save to Brand Kits
                </button>
              </div>
            </motion.form>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Delete Project Confirmation Modal */}
      <AnimatePresence>
        {deletingProject && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setDeletingProject(null)}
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
                Delete Project?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                Are you sure you want to delete{" "}
                <span className="font-medium text-zinc-800">
                  {deletingProject.name}
                </span>
                ? Your original items inside My Assets will remain safe.
              </p>
              <div className="mt-6 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setDeletingProject(null)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmDeleteProject}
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
            className="fixed bottom-6 left-1/2 z-50 flex -translate-x-1/2 items-center gap-3 rounded-full border border-white/20 bg-zinc-950/90 px-4 py-2 text-xs font-medium text-white shadow-xl backdrop-blur-md"
          >
            <span>{toast.message}</span>
            {toast.showBrandKitsLink && (
              <Link
                href="/brand-kits"
                className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-medium text-white hover:bg-white/25"
              >
                View
                <ArrowRight className="h-3 w-3" />
              </Link>
            )}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}