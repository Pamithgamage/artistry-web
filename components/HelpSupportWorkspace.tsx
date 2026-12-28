"use client";

import React, { useState, useEffect, useMemo } from "react";
import Link from "next/link";
import { motion, AnimatePresence } from "framer-motion";
import {
  Search,
  Package,
  Palette,
  Sparkles,
  Download,
  CreditCard,
  Shield,
  ChevronDown,
  Send,
  LifeBuoy,
  CheckCircle2,
  ArrowRight,
  Clock,
} from "lucide-react";

// ---------------------------------------------------------------------------
// Types & Data
// ---------------------------------------------------------------------------

type HelpCategory =
  | "all"
  | "packaging"
  | "brands"
  | "ai"
  | "exports"
  | "billing"
  | "account";

interface HelpArticle {
  id: string;
  category: Exclude<HelpCategory, "all">;
  question: string;
  answer: string;
}

interface SupportTicket {
  id: string;
  subject: string;
  category: string;
  email: string;
  message: string;
  createdAt: string;
  status: "Open" | "Received";
}

const TICKETS_STORAGE_KEY = "artystry_support_tickets";

const CATEGORIES: {
  id: Exclude<HelpCategory, "all">;
  title: string;
  description: string;
  icon: React.ElementType;
}[] = [
  {
    id: "packaging",
    title: "Packaging Designer",
    description: "Sides, gradients, SVG vectors, crop & shortcuts",
    icon: Package,
  },
  {
    id: "brands",
    title: "Brand Kits & Projects",
    description: "Combine assets, publish brands & file privacy",
    icon: Palette,
  },
  {
    id: "ai",
    title: "AI Tools & Prompts",
    description: "Logo generation, vector prompts & AI History",
    icon: Sparkles,
  },
  {
    id: "exports",
    title: "Exports & Downloads",
    description: "PDF, SVG, PNG, EPS & My Downloads log",
    icon: Download,
  },
  {
    id: "billing",
    title: "Plans & Pricing",
    description: "Upgrades, annual savings & invoices",
    icon: CreditCard,
  },
  {
    id: "account",
    title: "Account & Local Data",
    description: "Backups, JSON restore, 2FA & privacy",
    icon: Shield,
  },
];

const HELP_ARTICLES: HelpArticle[] = [
  {
    id: "pkg-1",
    category: "packaging",
    question: "How do I edit only one side of a box in Packaging Designer?",
    answer:
      "Click directly on any panel in the Full Dieline (or click the side tabs like Top Flap, Front, Left Side, Right Side, Back). That side opens immediately in the single-side editor, where colors, gradients, text, and layers apply specifically to that panel.",
  },
  {
    id: "pkg-2",
    category: "packaging",
    question: "How do the gradient options work across sides?",
    answer:
      "When no layer is selected, open the background panel to choose from 4 gradient modes: Selected Side Only, All Sides (Repeat on Each), All Sides (Unified Continuous), or Selected Sides Group (Individual or Unified).",
  },
  {
    id: "pkg-3",
    category: "packaging",
    question: "What keyboard shortcuts work in Packaging Designer?",
    answer:
      "Use Ctrl/Cmd + Z to undo, Ctrl/Cmd + Shift + Z (or Ctrl + Y) to redo, Ctrl/Cmd + C to copy a layer, Ctrl/Cmd + V to paste onto the same or another side, and Delete/Backspace to remove a selected layer. You can also right-click any layer for Copy, Paste, and Delete.",
  },
  {
    id: "pkg-4",
    category: "packaging",
    question: "Can I recolor uploaded SVG vectors?",
    answer:
      "Yes. Upload any .svg file or generate a vector using a prompt. Select the vector layer to change its Fill Color, Stroke Color, and Blur adjustment without affecting side background colors.",
  },
  {
    id: "brand-1",
    category: "brands",
    question: "How do I combine My Assets items into a Brand Kit?",
    answer:
      "Open My Projects, create or open a project, and click 'Add from My Assets' to attach your packagings and brand identity documents. Then click 'Create Brand Kit', enter any custom name, review the combined color palette, and save it to Brand Kits.",
  },
  {
    id: "brand-2",
    category: "brands",
    question: "Can I make one file private inside a published Brand Kit?",
    answer:
      "Yes. Inside /brand-kits, every file under a brand has its own Public / Private toggle. You can keep internal files Private while publishing the rest with your caption and brand story.",
  },
  {
    id: "ai-1",
    category: "ai",
    question: "Where can I find my previously generated AI logos and prompts?",
    answer:
      "Open AI Generation History (/ai-generation-history) to browse past generations, filter by tool, star favorites, copy prompts, rename entries, and re-download outputs directly.",
  },
  {
    id: "exp-1",
    category: "exports",
    question: "Why aren't all exported files appearing in My Downloads?",
    answer:
      "Ensure 'Log downloads in My Downloads' is turned on under Settings → Workspace & Editors. Any download triggered from Documents, AI Generation History, or integrated workspaces will automatically appear in /my-downloads.",
  },
  {
    id: "bill-1",
    category: "billing",
    question: "Can I switch between Monthly and Annual billing?",
    answer:
      "Yes. Go to Plans & Pricing (/pricing) or Settings → Plans & Pricing and toggle between Monthly and Annual billing (20% savings). Both pages stay synchronized automatically.",
  },
  {
    id: "acc-1",
    category: "account",
    question: "How do I back up my workspace data?",
    answer:
      "Open Settings → Privacy & Data and click 'Export JSON' to download a backup of your My Assets, Projects, Brand Kits, Downloads, AI History, Documents, and Settings. You can restore it anytime using 'Import JSON'.",
  },
];

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function HelpSupportWorkspace() {
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategory, setActiveCategory] = useState<HelpCategory>("all");
  const [openArticleId, setOpenArticleId] = useState<string | null>("pkg-1");

  // Support ticket form
  const [subject, setSubject] = useState("");
  const [ticketCategory, setTicketCategory] = useState("Packaging Designer");
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [tickets, setTickets] = useState<SupportTicket[]>([]);

  const [toast, setToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => {
      setToast((prev) => (prev === msg ? null : prev));
    }, 3000);
  };

  useEffect(() => {
    try {
      const raw = localStorage.getItem(TICKETS_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) setTickets(parsed);
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  const filteredArticles = useMemo(() => {
    return HELP_ARTICLES.filter((article) => {
      if (activeCategory !== "all" && article.category !== activeCategory) {
        return false;
      }
      if (!searchQuery.trim()) return true;
      const q = searchQuery.toLowerCase();
      return (
        article.question.toLowerCase().includes(q) ||
        article.answer.toLowerCase().includes(q)
      );
    });
  }, [activeCategory, searchQuery]);

  const handleSubmitTicket = (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;

    const newTicket: SupportTicket = {
      id: `SUP-${Math.floor(1000 + Math.random() * 9000)}`,
      subject: subject.trim(),
      category: ticketCategory,
      email: email.trim(),
      message: message.trim(),
      createdAt: new Date().toISOString(),
      status: "Received",
    };

    const next = [newTicket, ...tickets];
    setTickets(next);
    try {
      localStorage.setItem(TICKETS_STORAGE_KEY, JSON.stringify(next));
    } catch {
      // ignore
    }

    setSubject("");
    setMessage("");
    showToast(`Support request ${newTicket.id} saved`);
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
        className="pointer-events-none fixed -top-24 left-1/3 h-96 w-96 rounded-full bg-emerald-200/20 blur-3xl"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed top-56 right-1/5 h-80 w-80 rounded-full bg-sky-200/20 blur-3xl"
        aria-hidden="true"
      />

      <main className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-28 sm:px-6 lg:px-8">
        {/* Hero Header */}
        <div className="mx-auto max-w-2xl text-center">
          <div className="mb-4 inline-flex items-center gap-1.5 rounded-full border border-white/80 bg-white/70 px-3.5 py-1 text-xs font-medium text-zinc-700 shadow-xs backdrop-blur-xl">
            <LifeBuoy className="h-3.5 w-3.5 text-emerald-600" />
            Artystry Help Center
          </div>

          <h1 className="text-3xl font-medium tracking-tight text-zinc-950 sm:text-5xl">
            Help & Support
          </h1>
          <p className="mt-3 text-sm text-zinc-500 sm:text-base">
            Find answers about Packaging Designer, Brand Kits, AI tools,
            exports, billing, or send our team a support request.
          </p>

          {/* Search */}
          <div className="relative mx-auto mt-7 max-w-xl">
            <Search className="pointer-events-none absolute left-4 top-1/2 h-4 w-4 -translate-y-1/2 text-zinc-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search help articles (e.g. gradient, brand kit, backup, SVG)..."
              className="w-full rounded-full border border-white/85 bg-white/80 py-3.5 pl-11 pr-5 text-sm text-zinc-900 placeholder:text-zinc-400 shadow-[0_10px_32px_rgba(0,0,0,0.06)] backdrop-blur-xl outline-none transition focus:border-zinc-400 focus:bg-white"
            />
          </div>
        </div>

        {/* Category Cards */}
        <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {CATEGORIES.map((cat) => {
            const Icon = cat.icon;
            const active = activeCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setActiveCategory(active ? "all" : cat.id)
                }
                className={`flex items-start gap-3.5 rounded-3xl border p-5 text-left transition ${
                  active
                    ? "border-zinc-950 bg-zinc-950 text-white shadow-lg"
                    : "border-white/80 bg-white/75 text-zinc-900 shadow-[0_8px_28px_rgba(0,0,0,0.04)] backdrop-blur-xl hover:-translate-y-0.5 hover:bg-white/95"
                }`}
              >
                <div
                  className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl ${
                    active
                      ? "bg-white/15 text-white"
                      : "bg-zinc-100 text-zinc-800"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h2 className="text-sm font-medium">{cat.title}</h2>
                  <p
                    className={`mt-1 text-xs leading-relaxed ${
                      active ? "text-white/70" : "text-zinc-500"
                    }`}
                  >
                    {cat.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* FAQs Accordion */}
        <section className="mt-12">
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
            <h2 className="text-xl font-medium tracking-tight text-zinc-950">
              {activeCategory === "all"
                ? "Frequently Asked Questions"
                : `${
                    CATEGORIES.find((c) => c.id === activeCategory)?.title || ""
                  } Help`}
            </h2>
            {activeCategory !== "all" && (
              <button
                type="button"
                onClick={() => setActiveCategory("all")}
                className="text-xs font-medium text-zinc-600 underline underline-offset-4 hover:text-zinc-950"
              >
                Show all topics
              </button>
            )}
          </div>

          {filteredArticles.length === 0 ? (
            <div className="rounded-3xl border border-white/80 bg-white/70 px-6 py-12 text-center text-sm text-zinc-500 backdrop-blur-xl">
              No help articles matched your search. Submit a support request
              below and we&apos;ll help you out.
            </div>
          ) : (
            <div className="space-y-2.5">
              {filteredArticles.map((article) => {
                const isOpen = openArticleId === article.id;
                return (
                  <div
                    key={article.id}
                    className="overflow-hidden rounded-2xl border border-white/80 bg-white/75 shadow-[0_4px_18px_rgba(0,0,0,0.03)] backdrop-blur-xl"
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setOpenArticleId(isOpen ? null : article.id)
                      }
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-zinc-900"
                    >
                      <span>{article.question}</span>
                      <ChevronDown
                        className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
                          isOpen ? "rotate-180" : ""
                        }`}
                      />
                    </button>
                    {isOpen && (
                      <div className="border-t border-zinc-200/60 px-5 py-4 text-xs leading-relaxed text-zinc-600 sm:text-sm">
                        {article.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* Contact Support & Quick Links */}
        <section className="mt-14 grid gap-6 lg:grid-cols-[1.4fr_1fr]">
          {/* Contact Form */}
          <form
            onSubmit={handleSubmitTicket}
            className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-[0_10px_36px_rgba(0,0,0,0.05)] backdrop-blur-xl sm:p-7"
          >
            <h2 className="text-lg font-medium text-zinc-950">
              Contact Support
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Describe the issue or feature request and we&apos;ll log it right
              away (connect backend email API for live replies).
            </p>

            <div className="mt-5 grid gap-4 sm:grid-cols-2">
              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Category
                </label>
                <select
                  value={ticketCategory}
                  onChange={(e) => setTicketCategory(e.target.value)}
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
                >
                  {CATEGORIES.map((c) => (
                    <option key={c.id} value={c.title}>
                      {c.title}
                    </option>
                  ))}
                  <option value="Bug Report">Bug Report</option>
                  <option value="Feature Request">Feature Request</option>
                </select>
              </div>

              <div>
                <label className="mb-1 block text-xs font-medium text-zinc-700">
                  Your Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@studio.com"
                  className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
                />
              </div>
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Subject *
              </label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Short summary of your issue..."
                className="w-full rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
              />
            </div>

            <div className="mt-4">
              <label className="mb-1 block text-xs font-medium text-zinc-700">
                Message *
              </label>
              <textarea
                rows={4}
                required
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Tell us what happened, which tool you were using, and any details..."
                className="w-full resize-none rounded-xl border border-zinc-200 bg-white px-3.5 py-2.5 text-sm outline-none focus:border-zinc-400"
              />
            </div>

            <button
              type="submit"
              className="mt-5 inline-flex items-center gap-2 rounded-full bg-zinc-950 px-6 py-2.5 text-xs font-medium text-white shadow-sm transition hover:bg-zinc-800 sm:text-sm"
            >
              <Send className="h-4 w-4" />
              Submit Request
            </button>
          </form>

          {/* Right Column: Quick Links + Recent Requests */}
          <div className="space-y-6">
            <div className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-[0_10px_32px_rgba(0,0,0,0.04)] backdrop-blur-xl">
              <h3 className="text-sm font-medium text-zinc-950">
                Quick Shortcuts
              </h3>
              <div className="mt-4 space-y-2">
                {[
                  { label: "Packaging Designer", href: "/packaging-designer" },
                  { label: "My Assets", href: "/my-assets" },
                  { label: "Brand Kits", href: "/brand-kits" },
                  { label: "Plans & Pricing", href: "/pricing" },
                  { label: "Workspace Settings", href: "/settings" },
                ].map((link) => (
                  <Link
                    key={link.href}
                    href={link.href}
                    className="flex items-center justify-between rounded-2xl border border-zinc-200/70 bg-white/80 px-4 py-2.5 text-xs font-medium text-zinc-800 transition hover:bg-zinc-50 hover:text-zinc-950"
                  >
                    <span>{link.label}</span>
                    <ArrowRight className="h-3.5 w-3.5 text-zinc-400" />
                  </Link>
                ))}
              </div>
            </div>

            <div className="rounded-3xl border border-white/80 bg-white/75 p-6 shadow-[0_10px_32px_rgba(0,0,0,0.04)] backdrop-blur-xl">
              <h3 className="text-sm font-medium text-zinc-950">
                Recent Support Requests
              </h3>
              {tickets.length === 0 ? (
                <p className="mt-3 text-xs text-zinc-500">
                  No submitted requests yet.
                </p>
              ) : (
                <div className="mt-3 space-y-2.5">
                  {tickets.slice(0, 4).map((t) => (
                    <div
                      key={t.id}
                      className="rounded-2xl border border-zinc-200/70 bg-white p-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-mono text-[10px] font-medium text-zinc-500">
                          {t.id}
                        </span>
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                          <CheckCircle2 className="h-2.5 w-2.5" />
                          {t.status}
                        </span>
                      </div>
                      <p className="mt-1 text-xs font-medium text-zinc-900">
                        {t.subject}
                      </p>
                      <p className="mt-1 flex items-center gap-1 text-[10px] text-zinc-400">
                        <Clock className="h-3 w-3" />
                        {new Date(t.createdAt).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </section>
      </main>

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