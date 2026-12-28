"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Shield,
  CreditCard,
  SlidersHorizontal,
  Palette,
  Sparkles,
  Bell,
  Lock,
  Save,
  Check,
  RotateCcw,
  Download,
  Upload,
  Trash2,
  AlertTriangle,
  ExternalLink,
  KeyRound,
  Smartphone,
  Laptop,
  Keyboard,
} from "lucide-react";
import PlansPricingSection, {
  type PlanId,
  type BillingCycle,
} from "@/components/PlansPricingSection";

// ---------------------------------------------------------------------------
// Types & Storage Keys
// ---------------------------------------------------------------------------

type SettingsTab =
  | "account"
  | "billing"
  | "workspace"
  | "appearance"
  | "ai"
  | "notifications"
  | "privacy";

export interface ArtystryDetailedSettings {
  // Account & Security
  email: string;
  twoFactorEnabled: boolean;
  loginAlerts: boolean;
  // Plan & Billing (synced with PlansPricingSection)
  planId: PlanId;
  billingCycle: BillingCycle;
  // Workspace & Editors
  defaultUnit: "mm" | "cm" | "in" | "px";
  defaultBleedMm: "0" | "3" | "5";
  defaultDpi: "72" | "150" | "300";
  defaultExportFormat: "PDF" | "PNG" | "SVG" | "EPS" | "MP4";
  defaultAspectRatio: "1:1" | "4:5" | "16:9" | "9:16";
  autoSaveIntervalSec: "15" | "30" | "60" | "manual";
  undoLimit: "25" | "50" | "100";
  autoSaveAssets: boolean;
  trackDownloads: boolean;
  trackAiHistory: boolean;
  showSafeZoneGuides: boolean;
  // Appearance & Accessibility
  themeMode: "light" | "dark" | "system";
  language: "en" | "si" | "mixed";
  reducedMotion: boolean;
  highContrast: boolean;
  // AI & Generation
  defaultAiStyle:
    | "Minimal"
    | "Editorial"
    | "Luxury"
    | "Geometric"
    | "Organic";
  aiQuality: "fast" | "balanced" | "ultra";
  defaultVectorStyle: "monoline" | "filled" | "duotone" | "emblem";
  autoExtractPalette: boolean;
  freeExportWatermark: boolean;
  // Notifications
  notifyExports: boolean;
  notifyPublish: boolean;
  notifyStorage: boolean;
  notifyUpdates: boolean;
  weeklyDigest: boolean;
  notifySecurity: boolean;
  // Privacy & Sharing
  defaultBrandFileVisibility: "public" | "private";
  allowSearchIndexing: boolean;
  showStudioAttribution: boolean;
}

const SETTINGS_STORAGE_KEY = "artystry_settings";

const LOCAL_WORKSPACE_KEYS = [
  "artystry_my_assets",
  "artystry_my_projects",
  "artystry_brand_kits",
  "artystry_my_downloads",
  "artystry_ai_history",
  "artystry_documents",
  SETTINGS_STORAGE_KEY,
];

const DEFAULT_SETTINGS: ArtystryDetailedSettings = {
  email: "",
  twoFactorEnabled: false,
  loginAlerts: true,
  planId: "pro",
  billingCycle: "monthly",
  defaultUnit: "mm",
  defaultBleedMm: "3",
  defaultDpi: "300",
  defaultExportFormat: "PDF",
  defaultAspectRatio: "4:5",
  autoSaveIntervalSec: "30",
  undoLimit: "50",
  autoSaveAssets: true,
  trackDownloads: true,
  trackAiHistory: true,
  showSafeZoneGuides: true,
  themeMode: "light",
  language: "en",
  reducedMotion: false,
  highContrast: false,
  defaultAiStyle: "Minimal",
  aiQuality: "balanced",
  defaultVectorStyle: "monoline",
  autoExtractPalette: true,
  freeExportWatermark: false,
  notifyExports: true,
  notifyPublish: true,
  notifyStorage: true,
  notifyUpdates: false,
  weeklyDigest: false,
  notifySecurity: true,
  defaultBrandFileVisibility: "public",
  allowSearchIndexing: true,
  showStudioAttribution: true,
};

const TABS: { id: SettingsTab; label: string; icon: React.ElementType }[] = [
  { id: "account", label: "Account & Security", icon: Shield },
  { id: "billing", label: "Plans & Pricing", icon: CreditCard },
  { id: "workspace", label: "Workspace & Editors", icon: SlidersHorizontal },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "ai", label: "AI & Generation", icon: Sparkles },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "privacy", label: "Privacy & Data", icon: Lock },
];

const SHORTCUTS = [
  { keys: "Ctrl / Cmd + Z", action: "Undo last change" },
  { keys: "Ctrl / Cmd + Shift + Z", action: "Redo change" },
  { keys: "Ctrl / Cmd + C", action: "Copy selected layer" },
  { keys: "Ctrl / Cmd + V", action: "Paste layer on active side" },
  { keys: "Delete / Backspace", action: "Delete selected layer" },
  { keys: "Space", action: "Play / Pause in Video Editor" },
];

// ---------------------------------------------------------------------------
// Toggle Row Helper
// ---------------------------------------------------------------------------

function ToggleRow({
  title,
  description,
  checked,
  onChange,
}: {
  title: string;
  description: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}) {
  return (
    <div className="flex items-center justify-between gap-4 rounded-2xl border border-zinc-200/70 bg-white/75 px-4 py-3.5">
      <div className="min-w-0">
        <p className="text-sm font-medium text-zinc-900">{title}</p>
        <p className="mt-0.5 text-xs text-zinc-500">{description}</p>
      </div>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange(!checked)}
        className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full transition-colors ${
          checked ? "bg-zinc-950" : "bg-zinc-300"
        }`}
      >
        <span
          className={`inline-block h-4 w-4 transform rounded-full bg-white shadow-sm transition-transform ${
            checked ? "translate-x-6" : "translate-x-1"
          }`}
        />
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function SettingsWorkspace() {
  const importInputRef = useRef<HTMLInputElement | null>(null);

  const [activeTab, setActiveTab] = useState<SettingsTab>("billing");
  const [settings, setSettings] =
    useState<ArtystryDetailedSettings>(DEFAULT_SETTINGS);
  const [isLoaded, setIsLoaded] = useState(false);
  const [hasChanges, setHasChanges] = useState(false);

  // Password form state (frontend only)
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  // Sessions mock state
  const [sessions, setSessions] = useState([
    {
      id: "sess-1",
      device: "Desktop Browser · Current Session",
      location: "Active now",
      icon: "laptop",
      current: true,
    },
    {
      id: "sess-2",
      device: "Mobile Safari",
      location: "Last active 2 days ago",
      icon: "phone",
      current: false,
    },
  ]);

  const [confirmClear, setConfirmClear] = useState(false);
  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 2800);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        setSettings({ ...DEFAULT_SETTINGS, ...parsed });
      }
    } catch {
      // Ignore invalid JSON
    }
    setIsLoaded(true);
  }, []);

  const updateField = <K extends keyof ArtystryDetailedSettings>(
    key: K,
    value: ArtystryDetailedSettings[K]
  ) => {
    setSettings((prev) => ({ ...prev, [key]: value }));
    setHasChanges(true);
  };

  const handleSave = () => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
      setHasChanges(false);
      showToast("All settings saved");
    } catch {
      showToast("Could not save settings");
    }
  };

  const handleResetDefaults = () => {
    setSettings(DEFAULT_SETTINGS);
    try {
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify(DEFAULT_SETTINGS)
      );
    } catch {
      // ignore
    }
    setHasChanges(false);
    showToast("Settings reset to defaults");
  };

  const handlePasswordUpdate = (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword.length < 8) {
      showToast("Password must be at least 8 characters");
      return;
    }
    if (newPassword !== confirmPassword) {
      showToast("Passwords do not match");
      return;
    }
    setCurrentPassword("");
    setNewPassword("");
    setConfirmPassword("");
    showToast("Password update request ready (connect auth backend)");
  };

  const handleExportBackup = () => {
    const dataObj: Record<string, unknown> = {};
    LOCAL_WORKSPACE_KEYS.forEach((key) => {
      try {
        const raw = localStorage.getItem(key);
        dataObj[key] = raw ? JSON.parse(raw) : null;
      } catch {
        dataObj[key] = localStorage.getItem(key);
      }
    });

    const backup = {
      exportedAt: new Date().toISOString(),
      app: "Artystry Creative Studio",
      data: dataObj,
    };

    const blob = new Blob([JSON.stringify(backup, null, 2)], {
      type: "application/json",
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `artystry-backup-${new Date().toISOString().slice(0, 10)}.json`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast("Workspace backup exported");
  };

  const handleImportBackup = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      try {
        const parsed = JSON.parse(String(reader.result || "{}"));
        const data = parsed.data || parsed;
        let restored = 0;
        LOCAL_WORKSPACE_KEYS.forEach((key) => {
          if (data[key] !== undefined && data[key] !== null) {
            localStorage.setItem(key, JSON.stringify(data[key]));
            restored++;
          }
        });
        if (data[SETTINGS_STORAGE_KEY]) {
          setSettings({ ...DEFAULT_SETTINGS, ...data[SETTINGS_STORAGE_KEY] });
        }
        showToast(`Restored ${restored} workspace sections`);
      } catch {
        showToast("Invalid backup JSON file");
      }
    };
    reader.readAsText(file);
    e.target.value = "";
  };

  const handleClearWorkspaceData = () => {
    LOCAL_WORKSPACE_KEYS.forEach((key) => localStorage.removeItem(key));
    [
      "artystry_my_assets_seeded_v2",
      "artystry_my_projects_seeded_v1",
      "artystry_brand_kits_seeded_v1",
      "artystry_my_downloads_seeded_v1",
      "artystry_ai_history_seeded_v1",
      "artystry_documents_seeded_v1",
    ].forEach((k) => localStorage.removeItem(k));
    setSettings(DEFAULT_SETTINGS);
    setHasChanges(false);
    setConfirmClear(false);
    showToast("All local workspace data cleared");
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
        ref={importInputRef}
        type="file"
        accept="application/json,.json"
        onChange={handleImportBackup}
        className="hidden"
      />

      <main className="relative z-10 mx-auto max-w-7xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <h1 className="text-3xl font-medium tracking-tight text-zinc-950 sm:text-4xl">
              Settings
            </h1>
            <p className="mt-1.5 text-sm text-zinc-500">
              Manage account security, pricing & plans, editor defaults,
              appearance, AI preferences, and privacy controls.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/profile"
              className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-4 py-2.5 text-xs font-medium text-zinc-800 backdrop-blur-xl transition hover:bg-white/90 sm:text-sm"
            >
              <span>My Profile</span>
              <ExternalLink className="h-3.5 w-3.5" />
            </Link>

            <button
              type="button"
              onClick={handleResetDefaults}
              className="inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/65 px-4 py-2.5 text-xs font-medium text-zinc-700 backdrop-blur-xl transition hover:bg-white/90 sm:text-sm"
            >
              <RotateCcw className="h-4 w-4" />
              Reset
            </button>

            <button
              type="button"
              onClick={handleSave}
              className="inline-flex items-center gap-2 rounded-full bg-zinc-950 px-5 py-2.5 text-xs font-medium text-white shadow-sm transition hover:bg-zinc-800 sm:text-sm"
            >
              {hasChanges ? (
                <Save className="h-4 w-4" />
              ) : (
                <Check className="h-4 w-4" />
              )}
              {hasChanges ? "Save Changes" : "Saved"}
            </button>
          </div>
        </div>

        {/* Layout */}
        <div className="mt-8 grid gap-6 lg:grid-cols-[260px_1fr]">
          {/* Sidebar Navigation */}
          <nav className="flex gap-2 overflow-x-auto pb-1 lg:sticky lg:top-24 lg:flex-col lg:self-start lg:overflow-visible lg:pb-0">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`inline-flex shrink-0 items-center gap-2.5 rounded-2xl border px-4 py-2.5 text-left text-xs font-medium transition sm:text-sm ${
                    active
                      ? "border-zinc-950 bg-zinc-950 text-white shadow-sm"
                      : "border-white/80 bg-white/65 text-zinc-600 backdrop-blur-xl hover:bg-white/90 hover:text-zinc-950"
                  }`}
                >
                  <Icon className="h-4 w-4 shrink-0" />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>

          {/* Main Content Panel */}
          <div className="rounded-3xl border border-white/80 bg-white/75 p-5 shadow-[0_10px_36px_rgba(0,0,0,0.05)] backdrop-blur-xl sm:p-8">
            {!isLoaded ? (
              <div className="h-80 animate-pulse rounded-2xl bg-zinc-100/70" />
            ) : (
              <AnimatePresence mode="wait">
                {/* ACCOUNT & SECURITY */}
                {activeTab === "account" && (
                  <motion.div
                    key="account"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="space-y-7"
                  >
                    <div>
                      <h2 className="text-lg font-medium text-zinc-950">
                        Account & Security
                      </h2>
                      <p className="mt-1 text-xs text-zinc-500">
                        Manage login credentials, 2FA, and active sessions.
                        Public bio & avatar live in{" "}
                        <Link
                          href="/profile"
                          className="font-medium text-zinc-900 underline underline-offset-2"
                        >
                          My Profile
                        </Link>
                        .
                      </p>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-zinc-700">
                        Account Email
                      </label>
                      <input
                        type="email"
                        value={settings.email}
                        onChange={(e) => updateField("email", e.target.value)}
                        placeholder="you@studio.com"
                        className="w-full max-w-md rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
                      />
                    </div>

                    <form
                      onSubmit={handlePasswordUpdate}
                      className="rounded-2xl border border-zinc-200/75 bg-zinc-50/70 p-4 sm:p-5"
                    >
                      <div className="mb-3 flex items-center gap-2 text-sm font-medium text-zinc-900">
                        <KeyRound className="h-4 w-4 text-zinc-600" />
                        Change Password
                      </div>
                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          type="password"
                          value={currentPassword}
                          onChange={(e) => setCurrentPassword(e.target.value)}
                          placeholder="Current password"
                          className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-zinc-400"
                        />
                        <input
                          type="password"
                          value={newPassword}
                          onChange={(e) => setNewPassword(e.target.value)}
                          placeholder="New password (min 8 chars)"
                          className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-zinc-400"
                        />
                        <input
                          type="password"
                          value={confirmPassword}
                          onChange={(e) => setConfirmPassword(e.target.value)}
                          placeholder="Confirm new password"
                          className="rounded-xl border border-zinc-200 bg-white px-3 py-2 text-xs outline-none focus:border-zinc-400"
                        />
                      </div>
                      <button
                        type="submit"
                        className="mt-3.5 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                      >
                        Update Password
                      </button>
                    </form>

                    <div className="space-y-3">
                      <ToggleRow
                        title="Two-Factor Authentication (2FA)"
                        description="Add an extra verification step when signing in."
                        checked={settings.twoFactorEnabled}
                        onChange={(v) => updateField("twoFactorEnabled", v)}
                      />
                      <ToggleRow
                        title="New Sign-in Alerts"
                        description="Send an email when a new device accesses your account."
                        checked={settings.loginAlerts}
                        onChange={(v) => updateField("loginAlerts", v)}
                      />
                    </div>

                    <div>
                      <h3 className="mb-3 text-sm font-medium text-zinc-900">
                        Active Sessions
                      </h3>
                      <div className="space-y-2.5">
                        {sessions.map((s) => (
                          <div
                            key={s.id}
                            className="flex items-center justify-between gap-3 rounded-2xl border border-zinc-200/75 bg-white px-4 py-3"
                          >
                            <div className="flex items-center gap-3">
                              {s.icon === "phone" ? (
                                <Smartphone className="h-4 w-4 text-zinc-500" />
                              ) : (
                                <Laptop className="h-4 w-4 text-zinc-500" />
                              )}
                              <div>
                                <p className="text-xs font-medium text-zinc-900">
                                  {s.device}
                                </p>
                                <p className="text-[11px] text-zinc-500">
                                  {s.location}
                                </p>
                              </div>
                            </div>
                            {s.current ? (
                              <span className="rounded-full bg-emerald-500/12 px-2.5 py-0.5 text-[10px] font-medium text-emerald-700">
                                Active
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  setSessions((prev) =>
                                    prev.filter((x) => x.id !== s.id)
                                  );
                                  showToast("Session signed out");
                                }}
                                className="rounded-lg border border-zinc-200 px-2.5 py-1 text-[11px] font-medium text-zinc-600 hover:bg-zinc-50 hover:text-zinc-900"
                              >
                                Sign out
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* PLANS & PRICING (Shared Component) */}
                {activeTab === "billing" && (
                  <motion.div
                    key="billing"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                  >
                    <PlansPricingSection
                      variant="embedded"
                      showUsage
                      showInvoices
                      onPlanChanged={(nextPlan, nextCycle) => {
                        setSettings((prev) => ({
                          ...prev,
                          planId: nextPlan,
                          billingCycle: nextCycle,
                        }));
                      }}
                    />
                  </motion.div>
                )}

                {/* WORKSPACE & EDITORS */}
                {activeTab === "workspace" && (
                  <motion.div
                    key="workspace"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="space-y-6"
                  >
                    <div>
                      <h2 className="text-lg font-medium text-zinc-950">
                        Workspace & Editors
                      </h2>
                      <p className="mt-1 text-xs text-zinc-500">
                        Configure print precision, export formats, undo depth,
                        and editor shortcuts.
                      </p>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-700">
                          Packaging Unit
                        </label>
                        <select
                          value={settings.defaultUnit}
                          onChange={(e) =>
                            updateField(
                              "defaultUnit",
                              e.target
                                .value as ArtystryDetailedSettings["defaultUnit"]
                            )
                          }
                          className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-400"
                        >
                          <option value="mm">Millimeters (mm)</option>
                          <option value="cm">Centimeters (cm)</option>
                          <option value="in">Inches (in)</option>
                          <option value="px">Pixels (px)</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-700">
                          Default Bleed Margin
                        </label>
                        <select
                          value={settings.defaultBleedMm}
                          onChange={(e) =>
                            updateField(
                              "defaultBleedMm",
                              e.target
                                .value as ArtystryDetailedSettings["defaultBleedMm"]
                            )
                          }
                          className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-400"
                        >
                          <option value="0">No Bleed (0 mm)</option>
                          <option value="3">Standard Print (3 mm)</option>
                          <option value="5">Wide Margin (5 mm)</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-700">
                          Export Resolution (DPI)
                        </label>
                        <select
                          value={settings.defaultDpi}
                          onChange={(e) =>
                            updateField(
                              "defaultDpi",
                              e.target
                                .value as ArtystryDetailedSettings["defaultDpi"]
                            )
                          }
                          className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-400"
                        >
                          <option value="72">72 DPI (Screen / Web)</option>
                          <option value="150">150 DPI (Draft Print)</option>
                          <option value="300">300 DPI (Press Quality)</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-700">
                          Default Export Format
                        </label>
                        <select
                          value={settings.defaultExportFormat}
                          onChange={(e) =>
                            updateField(
                              "defaultExportFormat",
                              e.target
                                .value as ArtystryDetailedSettings["defaultExportFormat"]
                            )
                          }
                          className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-400"
                        >
                          <option value="PDF">PDF</option>
                          <option value="PNG">PNG</option>
                          <option value="SVG">SVG</option>
                          <option value="EPS">EPS</option>
                          <option value="MP4">MP4</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-700">
                          Auto-Save Interval
                        </label>
                        <select
                          value={settings.autoSaveIntervalSec}
                          onChange={(e) =>
                            updateField(
                              "autoSaveIntervalSec",
                              e.target
                                .value as ArtystryDetailedSettings["autoSaveIntervalSec"]
                            )
                          }
                          className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-400"
                        >
                          <option value="15">Every 15 seconds</option>
                          <option value="30">Every 30 seconds</option>
                          <option value="60">Every 60 seconds</option>
                          <option value="manual">Manual only</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-700">
                          Undo History Limit
                        </label>
                        <select
                          value={settings.undoLimit}
                          onChange={(e) =>
                            updateField(
                              "undoLimit",
                              e.target
                                .value as ArtystryDetailedSettings["undoLimit"]
                            )
                          }
                          className="w-full rounded-xl border border-zinc-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-zinc-400"
                        >
                          <option value="25">25 steps</option>
                          <option value="50">50 steps</option>
                          <option value="100">100 steps</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <ToggleRow
                        title="Show safe-zone guides by default"
                        description="Display bleed and fold margins automatically in Packaging Designer."
                        checked={settings.showSafeZoneGuides}
                        onChange={(v) => updateField("showSafeZoneGuides", v)}
                      />
                      <ToggleRow
                        title="Auto-save exports to My Assets"
                        description="Store a project copy inside My Assets after exporting."
                        checked={settings.autoSaveAssets}
                        onChange={(v) => updateField("autoSaveAssets", v)}
                      />
                      <ToggleRow
                        title="Log downloads in My Downloads"
                        description="Keep a history of exported files inside /my-downloads."
                        checked={settings.trackDownloads}
                        onChange={(v) => updateField("trackDownloads", v)}
                      />
                      <ToggleRow
                        title="Record AI Generation History"
                        description="Log prompts & generated previews into /ai-generation-history."
                        checked={settings.trackAiHistory}
                        onChange={(v) => updateField("trackAiHistory", v)}
                      />
                    </div>

                    <div className="rounded-2xl border border-zinc-200/75 bg-zinc-50/75 p-4">
                      <h3 className="mb-3 flex items-center gap-2 text-xs font-medium uppercase tracking-wider text-zinc-500">
                        <Keyboard className="h-3.5 w-3.5" />
                        Keyboard Shortcuts
                      </h3>
                      <div className="grid gap-2 sm:grid-cols-2">
                        {SHORTCUTS.map((sc) => (
                          <div
                            key={sc.keys}
                            className="flex items-center justify-between rounded-xl bg-white px-3 py-2 text-xs"
                          >
                            <span className="text-zinc-600">{sc.action}</span>
                            <kbd className="rounded-md border border-zinc-200 bg-zinc-100 px-2 py-0.5 font-mono text-[10px] font-medium text-zinc-800">
                              {sc.keys}
                            </kbd>
                          </div>
                        ))}
                      </div>
                    </div>
                  </motion.div>
                )}

                {/* APPEARANCE */}
                {activeTab === "appearance" && (
                  <motion.div
                    key="appearance"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="space-y-6"
                  >
                    <div>
                      <h2 className="text-lg font-medium text-zinc-950">
                        Appearance & Accessibility
                      </h2>
                      <p className="mt-1 text-xs text-zinc-500">
                        Customize workspace theme, language, and accessibility
                        preferences.
                      </p>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-medium text-zinc-700">
                        Preferred Workspace Theme
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            { id: "light", label: "Light Studio" },
                            { id: "dark", label: "Obsidian Dark" },
                            { id: "system", label: "Match System" },
                          ] as const
                        ).map((mode) => (
                          <button
                            key={mode.id}
                            type="button"
                            onClick={() => updateField("themeMode", mode.id)}
                            className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                              settings.themeMode === mode.id
                                ? "border-zinc-950 bg-zinc-950 text-white"
                                : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                            }`}
                          >
                            {mode.label}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div>
                      <label className="mb-1 block text-xs font-medium text-zinc-700">
                        Interface Language
                      </label>
                      <select
                        value={settings.language}
                        onChange={(e) =>
                          updateField(
                            "language",
                            e.target
                              .value as ArtystryDetailedSettings["language"]
                          )
                        }
                        className="w-full max-w-xs rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
                      >
                        <option value="en">English</option>
                        <option value="si">Sinhala</option>
                        <option value="mixed">Sinhala + English</option>
                      </select>
                    </div>

                    <div className="space-y-3">
                      <ToggleRow
                        title="Reduce motion"
                        description="Minimize panel transitions and animated overlays."
                        checked={settings.reducedMotion}
                        onChange={(v) => updateField("reducedMotion", v)}
                      />
                      <ToggleRow
                        title="High-contrast borders"
                        description="Sharpen card outlines for improved readability."
                        checked={settings.highContrast}
                        onChange={(v) => updateField("highContrast", v)}
                      />
                    </div>
                  </motion.div>
                )}

                {/* AI & GENERATION */}
                {activeTab === "ai" && (
                  <motion.div
                    key="ai"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="space-y-6"
                  >
                    <div>
                      <h2 className="text-lg font-medium text-zinc-950">
                        AI & Generation Defaults
                      </h2>
                      <p className="mt-1 text-xs text-zinc-500">
                        Default quality, style, and vector preferences across AI
                        studios.
                      </p>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-medium text-zinc-700">
                        Preferred Creative Style
                      </label>
                      <div className="flex flex-wrap gap-2">
                        {(
                          [
                            "Minimal",
                            "Editorial",
                            "Luxury",
                            "Geometric",
                            "Organic",
                          ] as const
                        ).map((style) => (
                          <button
                            key={style}
                            type="button"
                            onClick={() => updateField("defaultAiStyle", style)}
                            className={`rounded-full border px-4 py-2 text-xs font-medium transition ${
                              settings.defaultAiStyle === style
                                ? "border-zinc-950 bg-zinc-950 text-white"
                                : "border-zinc-200 bg-white text-zinc-700 hover:bg-zinc-50"
                            }`}
                          >
                            {style}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-700">
                          Generation Quality
                        </label>
                        <select
                          value={settings.aiQuality}
                          onChange={(e) =>
                            updateField(
                              "aiQuality",
                              e.target
                                .value as ArtystryDetailedSettings["aiQuality"]
                            )
                          }
                          className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
                        >
                          <option value="fast">Fast Draft (Fewer credits)</option>
                          <option value="balanced">Balanced (Recommended)</option>
                          <option value="ultra">Ultra Detail (Final export)</option>
                        </select>
                      </div>

                      <div>
                        <label className="mb-1 block text-xs font-medium text-zinc-700">
                          Default Vector Style
                        </label>
                        <select
                          value={settings.defaultVectorStyle}
                          onChange={(e) =>
                            updateField(
                              "defaultVectorStyle",
                              e.target
                                .value as ArtystryDetailedSettings["defaultVectorStyle"]
                            )
                          }
                          className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
                        >
                          <option value="monoline">Monoline Stroke</option>
                          <option value="filled">Solid Filled</option>
                          <option value="duotone">Duotone</option>
                          <option value="emblem">Badge / Emblem</option>
                        </select>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <ToggleRow
                        title="Auto-extract color palette"
                        description="Pull dominant swatches when combining items into a Brand Kit."
                        checked={settings.autoExtractPalette}
                        onChange={(v) => updateField("autoExtractPalette", v)}
                      />
                      <ToggleRow
                        title="Include subtle watermark on draft exports"
                        description="Helpful when sending preview proofs to clients."
                        checked={settings.freeExportWatermark}
                        onChange={(v) => updateField("freeExportWatermark", v)}
                      />
                    </div>
                  </motion.div>
                )}

                {/* NOTIFICATIONS */}
                {activeTab === "notifications" && (
                  <motion.div
                    key="notifications"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="space-y-4"
                  >
                    <div>
                      <h2 className="text-lg font-medium text-zinc-950">
                        Notifications & Alerts
                      </h2>
                      <p className="mt-1 text-xs text-zinc-500">
                        Control email and workspace alerts (live email delivery
                        requires backend setup).
                      </p>
                    </div>

                    <div className="space-y-3">
                      <ToggleRow
                        title="Export completion alerts"
                        description="Notify when PDF, SVG, or video renders complete."
                        checked={settings.notifyExports}
                        onChange={(v) => updateField("notifyExports", v)}
                      />
                      <ToggleRow
                        title="Brand Kit publish notifications"
                        description="Confirm when a Brand Kit goes live or changes visibility."
                        checked={settings.notifyPublish}
                        onChange={(v) => updateField("notifyPublish", v)}
                      />
                      <ToggleRow
                        title="Storage & credit threshold alerts"
                        description="Warn when you reach 80% of monthly AI credits or storage."
                        checked={settings.notifyStorage}
                        onChange={(v) => updateField("notifyStorage", v)}
                      />
                      <ToggleRow
                        title="Security & login notifications"
                        description="Alert on password changes or unfamiliar sign-ins."
                        checked={settings.notifySecurity}
                        onChange={(v) => updateField("notifySecurity", v)}
                      />
                      <ToggleRow
                        title="Weekly studio digest"
                        description="Recap recent assets, projects, and downloads."
                        checked={settings.weeklyDigest}
                        onChange={(v) => updateField("weeklyDigest", v)}
                      />
                      <ToggleRow
                        title="Product updates & templates"
                        description="News about new Artystry features and packaging dielines."
                        checked={settings.notifyUpdates}
                        onChange={(v) => updateField("notifyUpdates", v)}
                      />
                    </div>
                  </motion.div>
                )}

                {/* PRIVACY & DATA */}
                {activeTab === "privacy" && (
                  <motion.div
                    key="privacy"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -6 }}
                    className="space-y-6"
                  >
                    <div>
                      <h2 className="text-lg font-medium text-zinc-950">
                        Privacy, Sharing & Data
                      </h2>
                      <p className="mt-1 text-xs text-zinc-500">
                        Configure publishing privacy and back up or reset your
                        local workspace.
                      </p>
                    </div>

                    <div>
                      <label className="mb-2 block text-xs font-medium text-zinc-700">
                        Default Visibility for New Brand Kit Files
                      </label>
                      <div className="inline-flex rounded-xl bg-zinc-100 p-1">
                        {(["public", "private"] as const).map((vis) => (
                          <button
                            key={vis}
                            type="button"
                            onClick={() =>
                              updateField("defaultBrandFileVisibility", vis)
                            }
                            className={`rounded-lg px-4 py-1.5 text-xs font-medium capitalize transition ${
                              settings.defaultBrandFileVisibility === vis
                                ? "bg-white text-zinc-950 shadow-xs"
                                : "text-zinc-500 hover:text-zinc-800"
                            }`}
                          >
                            {vis}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="space-y-3">
                      <ToggleRow
                        title="Allow search indexing on published Brand Kits"
                        description="Let public brand showcase links appear in search results."
                        checked={settings.allowSearchIndexing}
                        onChange={(v) => updateField("allowSearchIndexing", v)}
                      />
                      <ToggleRow
                        title="Show studio attribution badge"
                        description="Display your studio name on public brand kit pages."
                        checked={settings.showStudioAttribution}
                        onChange={(v) =>
                          updateField("showStudioAttribution", v)
                        }
                      />
                    </div>

                    <div className="grid gap-4 sm:grid-cols-2">
                      <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/75 p-4">
                        <h3 className="text-sm font-medium text-zinc-900">
                          Export Workspace Backup
                        </h3>
                        <p className="mt-1 text-xs text-zinc-500">
                          Save My Assets, Projects, Brand Kits, Downloads, AI
                          History, Documents, and Settings as JSON.
                        </p>
                        <button
                          type="button"
                          onClick={handleExportBackup}
                          className="mt-3.5 inline-flex items-center gap-2 rounded-xl bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                        >
                          <Download className="h-3.5 w-3.5" />
                          Export JSON
                        </button>
                      </div>

                      <div className="rounded-2xl border border-zinc-200/80 bg-zinc-50/75 p-4">
                        <h3 className="text-sm font-medium text-zinc-900">
                          Import Workspace Backup
                        </h3>
                        <p className="mt-1 text-xs text-zinc-500">
                          Restore previously exported Artystry workspace JSON
                          into this browser.
                        </p>
                        <button
                          type="button"
                          onClick={() => importInputRef.current?.click()}
                          className="mt-3.5 inline-flex items-center gap-2 rounded-xl border border-zinc-300 bg-white px-4 py-2 text-xs font-medium text-zinc-800 hover:bg-zinc-50"
                        >
                          <Upload className="h-3.5 w-3.5" />
                          Import JSON
                        </button>
                      </div>
                    </div>

                    <div className="rounded-2xl border border-red-200/80 bg-red-50/60 p-4">
                      <h3 className="text-sm font-medium text-red-900">
                        Danger Zone
                      </h3>
                      <p className="mt-1 text-xs text-red-700/80">
                        Removes all locally saved workspace data and resets
                        every setting in this browser.
                      </p>
                      <button
                        type="button"
                        onClick={() => setConfirmClear(true)}
                        className="mt-3.5 inline-flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Clear All Local Data
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            )}
          </div>
        </div>
      </main>

      {/* Clear All Local Data Modal */}
      <AnimatePresence>
        {confirmClear && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setConfirmClear(false)}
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
                Clear All Local Data?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                This removes all locally stored workspace items and resets your
                settings in this browser.
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setConfirmClear(false)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleClearWorkspaceData}
                  className="rounded-xl bg-red-600 px-4 py-2 text-xs font-medium text-white hover:bg-red-700"
                >
                  Clear Everything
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