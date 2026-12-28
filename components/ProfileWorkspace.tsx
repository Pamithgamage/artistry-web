"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Camera,
  Pencil,
  Settings,
  MapPin,
  Globe,
  Briefcase,
  Package,
  FolderKanban,
  Palette,
  Sparkles,
  FileText,
  X,
  Plus,
  Check,
  ExternalLink,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Types & Storage Keys
// ---------------------------------------------------------------------------

interface ProfileData {
  displayName: string;
  handle: string;
  role: string;
  studioName: string;
  location: string;
  website: string;
  instagram: string;
  behance: string;
  linkedin: string;
  bio: string;
  specialties: string[];
  avatarUrl?: string;
  coverUrl?: string;
  coverGradient: string;
}

interface PublishedBrandPreview {
  id: string;
  name: string;
  publishCaption?: string;
  colors?: string[];
  isPublished?: boolean;
}

const PROFILE_STORAGE_KEY = "artystry_profile";

const COVER_PRESETS = [
  "linear-gradient(135deg, #09090b 0%, #064e3b 55%, #0f766e 100%)",
  "linear-gradient(135deg, #18181b 0%, #334155 55%, #64748b 100%)",
  "linear-gradient(135deg, #0f172a 0%, #312e81 55%, #4f46e5 100%)",
  "linear-gradient(135deg, #1c1917 0%, #78350f 55%, #b45309 100%)",
];

const DEFAULT_PROFILE: ProfileData = {
  displayName: "Artystry Creator",
  handle: "artystry.creator",
  role: "Brand & Packaging Designer",
  studioName: "Artystry Creative Studio",
  location: "Sri Lanka",
  website: "",
  instagram: "",
  behance: "",
  linkedin: "",
  bio: "Designing brand identities, tactile packaging dielines, typography systems, and visual campaigns inside Artystry.",
  specialties: ["Brand Identity", "Packaging Design", "Typography", "Motion"],
  coverGradient: COVER_PRESETS[0],
};

function readArrayCount(key: string): number {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return 0;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "A";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[1][0]}`.toUpperCase();
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function ProfileWorkspace() {
  const avatarRef = useRef<HTMLInputElement | null>(null);
  const coverRef = useRef<HTMLInputElement | null>(null);

  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [draft, setDraft] = useState<ProfileData>(DEFAULT_PROFILE);
  const [editOpen, setEditOpen] = useState(false);
  const [newSkill, setNewSkill] = useState("");
  const [isLoaded, setIsLoaded] = useState(false);

  const [stats, setStats] = useState({
    assets: 0,
    projects: 0,
    brandKits: 0,
    generations: 0,
    documents: 0,
  });
  const [publishedKits, setPublishedKits] = useState<PublishedBrandPreview[]>(
    []
  );
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2600);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        const merged = { ...DEFAULT_PROFILE, ...parsed };
        setProfile(merged);
        setDraft(merged);
      }
    } catch {
      // Ignore parse errors
    }

    setStats({
      assets: readArrayCount("artystry_my_assets"),
      projects: readArrayCount("artystry_my_projects"),
      brandKits: readArrayCount("artystry_brand_kits"),
      generations: readArrayCount("artystry_ai_history"),
      documents: readArrayCount("artystry_documents"),
    });

    try {
      const rawKits = localStorage.getItem("artystry_brand_kits");
      if (rawKits) {
        const parsed = JSON.parse(rawKits);
        if (Array.isArray(parsed)) {
          setPublishedKits(
            parsed.filter((k: PublishedBrandPreview) => k.isPublished)
          );
        }
      }
    } catch {
      // Ignore
    }

    setIsLoaded(true);
  }, []);

  const persistProfile = (next: ProfileData) => {
    setProfile(next);
    setDraft(next);
    try {
      localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Ignore quota errors
    }
  };

  const handleImageUpload = (
    e: React.ChangeEvent<HTMLInputElement>,
    target: "avatarUrl" | "coverUrl"
  ) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 2 * 1024 * 1024) {
      showToast("Please choose an image smaller than 2 MB");
      e.target.value = "";
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const result = String(reader.result || "");
      persistProfile({ ...profile, [target]: result });
      showToast(target === "avatarUrl" ? "Avatar updated" : "Cover updated");
    };
    reader.readAsDataURL(file);
    e.target.value = "";
  };

  const handleAddSkill = () => {
    const trimmed = newSkill.trim();
    if (!trimmed) return;
    if (draft.specialties.includes(trimmed)) {
      setNewSkill("");
      return;
    }
    setDraft((prev) => ({
      ...prev,
      specialties: [...prev.specialties, trimmed],
    }));
    setNewSkill("");
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    persistProfile(draft);
    setEditOpen(false);
    showToast("Profile updated");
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
        className="pointer-events-none fixed -top-24 left-1/4 h-96 w-96 rounded-full bg-emerald-200/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-56 right-1/5 h-80 w-80 rounded-full bg-slate-300/25 blur-3xl"
        aria-hidden="true"
      />

      <input
        ref={avatarRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleImageUpload(e, "avatarUrl")}
        className="hidden"
      />
      <input
        ref={coverRef}
        type="file"
        accept="image/*"
        onChange={(e) => handleImageUpload(e, "coverUrl")}
        className="hidden"
      />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-24 sm:px-6 lg:px-8">
        {/* Profile Hero Card */}
        <section className="overflow-hidden rounded-3xl border border-white/80 bg-white/75 shadow-[0_12px_40px_rgba(0,0,0,0.06)] backdrop-blur-xl">
          {/* Cover */}
          <div
            className="relative z-0 h-48 w-full sm:h-60"
            style={{
              background: profile.coverUrl ? undefined : profile.coverGradient,
            }}
          >
            {profile.coverUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={profile.coverUrl}
                alt="Profile cover"
                className="h-full w-full object-cover"
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/45 via-transparent to-black/15" />

            <button
              type="button"
              onClick={() => coverRef.current?.click()}
              className="absolute bottom-4 right-4 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-black/45 px-3.5 py-1.5 text-xs font-medium text-white backdrop-blur-md transition hover:bg-black/65"
            >
              <Camera className="h-3.5 w-3.5" />
              Change Cover
            </button>
          </div>

          {/* Profile Info */}
          <div className="relative z-10 px-6 pb-7 pt-4 sm:px-8 sm:pt-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:gap-5">
                {/* Avatar (Only avatar overlaps the cover image) */}
                <div className="relative -mt-16 h-24 w-24 shrink-0 overflow-hidden rounded-3xl border-4 border-white bg-zinc-950 shadow-lg sm:-mt-20 sm:h-28 sm:w-28">
                  {profile.avatarUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={profile.avatarUrl}
                      alt={profile.displayName}
                      className="h-full w-full object-cover"
                    />
                  ) : (
                    <div className="flex h-full w-full items-center justify-center text-2xl font-medium text-white sm:text-3xl">
                      {getInitials(profile.displayName)}
                    </div>
                  )}
                  <button
                    type="button"
                    onClick={() => avatarRef.current?.click()}
                    title="Upload avatar"
                    className="absolute bottom-1.5 right-1.5 flex h-7 w-7 items-center justify-center rounded-full border border-white/30 bg-black/65 text-white backdrop-blur-md transition hover:bg-black"
                  >
                    <Camera className="h-3.5 w-3.5" />
                  </button>
                </div>

                {/* Name & Handle (Always cleanly below the cover image) */}
                <div className="pb-0.5">
                  <h1 className="text-2xl font-medium tracking-tight text-zinc-950 sm:text-3xl">
                    {profile.displayName}
                  </h1>
                  <p className="mt-0.5 text-xs text-zinc-500 sm:text-sm">
                    @{profile.handle} · {profile.role}
                  </p>
                </div>
              </div>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-2.5 sm:pt-1">
                <button
                  type="button"
                  onClick={() => {
                    setDraft(profile);
                    setEditOpen(true);
                  }}
                  className="inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-medium text-white shadow-sm transition hover:bg-zinc-800 sm:text-sm"
                >
                  <Pencil className="h-3.5 w-3.5" />
                  Edit Profile
                </button>
                <Link
                  href="/settings"
                  className="inline-flex items-center gap-1.5 rounded-full border border-zinc-200 bg-white px-4 py-2.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-50 sm:text-sm"
                >
                  <Settings className="h-3.5 w-3.5" />
                  Settings
                </Link>
              </div>
            </div>

            {/* Bio & Metadata */}
            <div className="mt-6 max-w-3xl space-y-4">
              {profile.bio && (
                <p className="text-sm leading-relaxed text-zinc-600">
                  {profile.bio}
                </p>
              )}

              <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-xs text-zinc-500">
                {profile.studioName && (
                  <span className="inline-flex items-center gap-1.5">
                    <Briefcase className="h-3.5 w-3.5 text-zinc-400" />
                    {profile.studioName}
                  </span>
                )}
                {profile.location && (
                  <span className="inline-flex items-center gap-1.5">
                    <MapPin className="h-3.5 w-3.5 text-zinc-400" />
                    {profile.location}
                  </span>
                )}
                {profile.website && (
                  <a
                    href={profile.website}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-zinc-700 underline underline-offset-4 hover:text-zinc-950"
                  >
                    <Globe className="h-3.5 w-3.5 text-zinc-400" />
                    {profile.website.replace(/^https?:\/\//, "")}
                    <ExternalLink className="h-3 w-3" />
                  </a>
                )}
              </div>

              {profile.specialties.length > 0 && (
                <div className="flex flex-wrap gap-2 pt-1">
                  {profile.specialties.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-full border border-zinc-200/80 bg-white/85 px-3 py-1 text-xs font-medium text-zinc-700"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>

        {/* Live Workspace Stats */}
        <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {[
            {
              label: "My Assets",
              value: stats.assets,
              href: "/my-assets",
              icon: Package,
            },
            {
              label: "Projects",
              value: stats.projects,
              href: "/my-projects",
              icon: FolderKanban,
            },
            {
              label: "Brand Kits",
              value: stats.brandKits,
              href: "/brand-kits",
              icon: Palette,
            },
            {
              label: "AI Generations",
              value: stats.generations,
              href: "/ai-generation-history",
              icon: Sparkles,
            },
            {
              label: "Documents",
              value: stats.documents,
              href: "/documents",
              icon: FileText,
            },
          ].map((stat) => {
            const Icon = stat.icon;
            return (
              <Link
                key={stat.label}
                href={stat.href}
                className="group flex flex-col justify-between rounded-3xl border border-white/80 bg-white/75 p-5 shadow-[0_8px_28px_rgba(0,0,0,0.04)] backdrop-blur-xl transition hover:-translate-y-0.5 hover:bg-white/95"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-zinc-500">
                    {stat.label}
                  </span>
                  <Icon className="h-4 w-4 text-zinc-400 transition group-hover:text-zinc-900" />
                </div>
                <p className="mt-3 text-3xl font-medium tracking-tight text-zinc-950">
                  {isLoaded ? stat.value : "—"}
                </p>
              </Link>
            );
          })}
        </section>

        {/* Published Brand Kits Showcase */}
        <section className="mt-8 rounded-3xl border border-white/80 bg-white/75 p-6 shadow-[0_10px_34px_rgba(0,0,0,0.05)] backdrop-blur-xl sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <h2 className="text-lg font-medium text-zinc-950">
                Published Brand Kits
              </h2>
              <p className="mt-0.5 text-xs text-zinc-500">
                Public brand showcases published from your Brand Kits page.
              </p>
            </div>
            <Link
              href="/brand-kits"
              className="text-xs font-medium text-zinc-700 underline underline-offset-4 hover:text-zinc-950"
            >
              Manage Brand Kits
            </Link>
          </div>

          {publishedKits.length === 0 ? (
            <div className="mt-5 rounded-2xl border border-dashed border-zinc-300/80 bg-zinc-50/60 px-4 py-12 text-center">
              <p className="text-sm font-medium text-zinc-700">
                No published brand kits yet
              </p>
              <p className="mt-1 text-xs text-zinc-500">
                Publish a Brand Kit with your caption and brand story to display
                it here.
              </p>
              <Link
                href="/brand-kits"
                className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-zinc-950 px-5 py-2 text-xs font-medium text-white hover:bg-zinc-800"
              >
                Open Brand Kits
              </Link>
            </div>
          ) : (
            <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {publishedKits.map((kit) => (
                <Link
                  key={kit.id}
                  href="/brand-kits"
                  className="flex flex-col rounded-2xl border border-zinc-200/75 bg-white p-4 transition hover:border-zinc-300 hover:shadow-sm"
                >
                  <div className="flex gap-1.5">
                    {(kit.colors && kit.colors.length > 0
                      ? kit.colors.slice(0, 4)
                      : ["#09090b", "#0f766e", "#d4af37", "#f8fafc"]
                    ).map((hex, i) => (
                      <span
                        key={`${kit.id}-${i}`}
                        className="h-10 flex-1 rounded-lg border border-black/10"
                        style={{ backgroundColor: hex }}
                      />
                    ))}
                  </div>
                  <h3 className="mt-3 text-sm font-medium text-zinc-950">
                    {kit.name}
                  </h3>
                  {kit.publishCaption && (
                    <p className="mt-1 line-clamp-2 text-xs text-zinc-500">
                      {kit.publishCaption}
                    </p>
                  )}
                </Link>
              ))}
            </div>
          )}
        </section>
      </main>

      {/* Edit Profile Modal */}
      <AnimatePresence>
        {editOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setEditOpen(false)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.form
              onSubmit={handleSaveProfile}
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="flex max-h-[88vh] w-full max-w-xl flex-col overflow-hidden rounded-3xl border border-white/80 bg-white/95 shadow-2xl backdrop-blur-xl"
            >
              <div className="flex items-center justify-between border-b border-zinc-200/70 px-6 py-4">
                <h3 className="text-base font-medium text-zinc-950">
                  Edit Profile
                </h3>
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="rounded-full p-1.5 text-zinc-500 hover:bg-zinc-100"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="flex-1 space-y-4 overflow-y-auto p-6">
                <div className="grid gap-3.5 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                      Display Name
                    </label>
                    <input
                      type="text"
                      required
                      value={draft.displayName}
                      onChange={(e) =>
                        setDraft({ ...draft, displayName: e.target.value })
                      }
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-zinc-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                      Username Handle
                    </label>
                    <input
                      type="text"
                      value={draft.handle}
                      onChange={(e) =>
                        setDraft({
                          ...draft,
                          handle: e.target.value.replace(/^@/, ""),
                        })
                      }
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-zinc-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                      Role / Title
                    </label>
                    <input
                      type="text"
                      value={draft.role}
                      onChange={(e) =>
                        setDraft({ ...draft, role: e.target.value })
                      }
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-zinc-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                      Studio Name
                    </label>
                    <input
                      type="text"
                      value={draft.studioName}
                      onChange={(e) =>
                        setDraft({ ...draft, studioName: e.target.value })
                      }
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-zinc-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                      Location
                    </label>
                    <input
                      type="text"
                      value={draft.location}
                      onChange={(e) =>
                        setDraft({ ...draft, location: e.target.value })
                      }
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-zinc-400"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-medium text-zinc-700">
                      Website URL
                    </label>
                    <input
                      type="url"
                      value={draft.website}
                      onChange={(e) =>
                        setDraft({ ...draft, website: e.target.value })
                      }
                      placeholder="https://..."
                      className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-zinc-400"
                    />
                  </div>
                </div>

                <div>
                  <label className="mb-1 block text-xs font-medium text-zinc-700">
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    value={draft.bio}
                    onChange={(e) =>
                      setDraft({ ...draft, bio: e.target.value })
                    }
                    className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3.5 py-2 text-sm outline-none focus:border-zinc-400"
                  />
                </div>

                {/* Cover Gradient Presets */}
                <div>
                  <span className="mb-2 block text-xs font-medium text-zinc-700">
                    Cover Banner Theme
                  </span>
                  <div className="flex gap-2">
                    {COVER_PRESETS.map((grad) => {
                      const active =
                        !draft.coverUrl && draft.coverGradient === grad;
                      return (
                        <button
                          key={grad}
                          type="button"
                          onClick={() =>
                            setDraft({
                              ...draft,
                              coverGradient: grad,
                              coverUrl: undefined,
                            })
                          }
                          className={`relative h-9 flex-1 rounded-xl border transition ${
                            active
                              ? "border-zinc-950 ring-2 ring-zinc-950"
                              : "border-zinc-200"
                          }`}
                          style={{ background: grad }}
                        >
                          {active && (
                            <Check className="mx-auto h-4 w-4 text-white" />
                          )}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Specialties */}
                <div>
                  <span className="mb-2 block text-xs font-medium text-zinc-700">
                    Specialties
                  </span>
                  <div className="flex flex-wrap gap-1.5">
                    {draft.specialties.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-xs font-medium text-zinc-800"
                      >
                        {skill}
                        <button
                          type="button"
                          onClick={() =>
                            setDraft((prev) => ({
                              ...prev,
                              specialties: prev.specialties.filter(
                                (s) => s !== skill
                              ),
                            }))
                          }
                          className="text-zinc-500 hover:text-zinc-950"
                        >
                          <X className="h-3 w-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                  <div className="mt-2 flex gap-2">
                    <input
                      type="text"
                      value={newSkill}
                      onChange={(e) => setNewSkill(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          handleAddSkill();
                        }
                      }}
                      placeholder="Add specialty..."
                      className="flex-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs outline-none focus:border-zinc-400"
                    />
                    <button
                      type="button"
                      onClick={handleAddSkill}
                      className="inline-flex items-center gap-1 rounded-xl border border-zinc-200 bg-white px-3 py-1.5 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
                    >
                      <Plus className="h-3.5 w-3.5" />
                      Add
                    </button>
                  </div>
                </div>
              </div>

              <div className="flex justify-end gap-2 border-t border-zinc-200/70 px-6 py-4">
                <button
                  type="button"
                  onClick={() => setEditOpen(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="rounded-xl bg-zinc-950 px-5 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  Save Profile
                </button>
              </div>
            </motion.form>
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