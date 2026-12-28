"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Check, Zap, Crown, Building2, ChevronDown } from "lucide-react";

// ---------------------------------------------------------------------------
// Types & Constants
// ---------------------------------------------------------------------------

export type PlanId = "free" | "pro" | "studio";
export type BillingCycle = "monthly" | "annual";

export interface PlanDefinition {
  id: PlanId;
  name: string;
  icon: React.ElementType;
  monthlyPrice: number;
  annualPrice: number;
  tagline: string;
  badge?: string;
  features: string[];
}

export const PLANS: PlanDefinition[] = [
  {
    id: "free",
    name: "Free",
    icon: Zap,
    monthlyPrice: 0,
    annualPrice: 0,
    tagline: "For exploring Artystry tools and drafts.",
    features: [
      "50 AI credits / month",
      "1 GB local & cloud workspace",
      "Up to 2 Brand Kits",
      "Standard PNG & PDF exports",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    icon: Crown,
    monthlyPrice: 19,
    annualPrice: 15,
    tagline: "For independent designers & growing brands.",
    badge: "Most Popular",
    features: [
      "1,000 AI credits / month",
      "25 GB workspace storage",
      "Unlimited Brand Kits & Projects",
      "Print-ready PDF, SVG & EPS exports",
      "AI Background Remover & Vector Generator",
    ],
  },
  {
    id: "studio",
    name: "Studio",
    icon: Building2,
    monthlyPrice: 49,
    annualPrice: 39,
    tagline: "For creative agencies and multi-brand teams.",
    features: [
      "5,000 AI credits / month",
      "200 GB shared storage",
      "Up to 10 team seats",
      "4K video exports & priority rendering",
      "Custom domains for published Brand Kits",
    ],
  },
];

const SAMPLE_INVOICES = [
  {
    id: "INV-2026-12",
    date: "Dec 1, 2026",
    plan: "Pro Plan (Monthly)",
    amount: "$19.00",
    status: "Paid",
  },
  {
    id: "INV-2026-11",
    date: "Nov 1, 2026",
    plan: "Pro Plan (Monthly)",
    amount: "$19.00",
    status: "Paid",
  },
];

const FAQS = [
  {
    q: "Can I switch or cancel my plan anytime?",
    a: "Yes. Upgrades take effect immediately and downgrades apply at the end of your current billing cycle.",
  },
  {
    q: "Do unused AI credits roll over?",
    a: "Monthly AI credits refresh at the start of each billing cycle. Top-up credit packs can be added when live billing is enabled.",
  },
  {
    q: "What file formats are included for packaging print?",
    a: "Pro and Studio plans include print-ready PDF, SVG, and EPS dieline exports with bleed and safe-zone margins.",
  },
];

const SETTINGS_STORAGE_KEY = "artystry_settings";

// ---------------------------------------------------------------------------
// Props
// ---------------------------------------------------------------------------

interface PlansPricingSectionProps {
  variant?: "page" | "embedded";
  showUsage?: boolean;
  showInvoices?: boolean;
  onPlanChanged?: (planId: PlanId, cycle: BillingCycle) => void;
}

// ---------------------------------------------------------------------------
// Component
// ---------------------------------------------------------------------------

export default function PlansPricingSection({
  variant = "page",
  showUsage = false,
  showInvoices = false,
  onPlanChanged,
}: PlansPricingSectionProps) {
  const [planId, setPlanId] = useState<PlanId>("pro");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("monthly");
  const [pendingPlan, setPendingPlan] = useState<PlanId | null>(null);
  const [openFaq, setOpenFaq] = useState<number | null>(0);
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
        if (parsed.planId) setPlanId(parsed.planId);
        if (parsed.billingCycle) setBillingCycle(parsed.billingCycle);
      }
    } catch {
      // Ignore parse errors
    }
  }, []);

  const persistBilling = (nextPlan: PlanId, nextCycle: BillingCycle) => {
    try {
      const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
      const parsed = raw ? JSON.parse(raw) : {};
      localStorage.setItem(
        SETTINGS_STORAGE_KEY,
        JSON.stringify({ ...parsed, planId: nextPlan, billingCycle: nextCycle })
      );
    } catch {
      // Ignore quota errors
    }
    onPlanChanged?.(nextPlan, nextCycle);
  };

  const handleCycleChange = (nextCycle: BillingCycle) => {
    setBillingCycle(nextCycle);
    persistBilling(planId, nextCycle);
  };

  const handleConfirmPlanChange = () => {
    if (!pendingPlan) return;
    setPlanId(pendingPlan);
    persistBilling(pendingPlan, billingCycle);
    setPendingPlan(null);
    showToast(`Switched to ${pendingPlan.toUpperCase()} plan (preview)`);
  };

  const activePlan = PLANS.find((p) => p.id === planId) || PLANS[1];

  return (
    <div className="space-y-7">
      {/* Header Row & Cycle Toggle */}
      <div
        className={`flex flex-col gap-4 ${
          variant === "page"
            ? "items-center text-center"
            : "sm:flex-row sm:items-center sm:justify-between"
        }`}
      >
        {variant === "embedded" ? (
          <div>
            <h2 className="text-lg font-medium text-zinc-950">
              Plans & Pricing
            </h2>
            <p className="mt-1 text-xs text-zinc-500">
              Current plan:{" "}
              <span className="font-medium text-zinc-900">
                {activePlan.name}
              </span>{" "}
              ({billingCycle})
            </p>
          </div>
        ) : (
          <div className="max-w-2xl">
            <h1 className="text-3xl font-medium tracking-tight text-zinc-950 sm:text-5xl">
              Plans & Pricing
            </h1>
            <p className="mt-3 text-sm text-zinc-500 sm:text-base">
              Simple, transparent plans for solo designers, packaging brands,
              and creative studios.
            </p>
          </div>
        )}

        <div className="inline-flex items-center rounded-full border border-zinc-200/80 bg-zinc-100/90 p-1 backdrop-blur-md">
          {(["monthly", "annual"] as const).map((cycle) => {
            const active = billingCycle === cycle;
            return (
              <button
                key={cycle}
                type="button"
                onClick={() => handleCycleChange(cycle)}
                className={`rounded-full px-4 py-1.5 text-xs font-medium capitalize transition ${
                  active
                    ? "bg-white text-zinc-950 shadow-xs"
                    : "text-zinc-500 hover:text-zinc-900"
                }`}
              >
                {cycle}
                {cycle === "annual" ? " · Save 20%" : ""}
              </button>
            );
          })}
        </div>
      </div>

      {/* Usage Meters (Optional) */}
      {showUsage && (
        <div className="grid gap-3 rounded-2xl border border-zinc-200/75 bg-zinc-50/75 p-4 sm:grid-cols-3">
          {[
            {
              label: "AI Credits",
              used: "340",
              limit:
                planId === "free"
                  ? "50"
                  : planId === "pro"
                  ? "1,000"
                  : "5,000",
              pct: planId === "free" ? 100 : planId === "pro" ? 34 : 7,
            },
            {
              label: "Workspace Storage",
              used: "4.2 GB",
              limit:
                planId === "free"
                  ? "1 GB"
                  : planId === "pro"
                  ? "25 GB"
                  : "200 GB",
              pct: planId === "free" ? 100 : planId === "pro" ? 17 : 2,
            },
            {
              label: "Published Brand Kits",
              used: "1",
              limit: planId === "free" ? "2" : "Unlimited",
              pct: planId === "free" ? 50 : 12,
            },
          ].map((meter) => (
            <div key={meter.label} className="space-y-1.5">
              <div className="flex justify-between text-[11px]">
                <span className="font-medium text-zinc-700">{meter.label}</span>
                <span className="text-zinc-500">
                  {meter.used} / {meter.limit}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-zinc-200/80">
                <div
                  className="h-full rounded-full bg-zinc-950 transition-all"
                  style={{ width: `${Math.min(100, meter.pct)}%` }}
                />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Tier Cards */}
      <div className="grid gap-5 lg:grid-cols-3">
        {PLANS.map((plan) => {
          const Icon = plan.icon;
          const isCurrent = planId === plan.id;
          const price =
            billingCycle === "annual" ? plan.annualPrice : plan.monthlyPrice;

          return (
            <div
              key={plan.id}
              className={`relative flex flex-col rounded-3xl border p-6 transition ${
                isCurrent
                  ? "border-zinc-950 bg-zinc-950 text-white shadow-xl"
                  : "border-white/80 bg-white/80 text-zinc-900 shadow-[0_10px_32px_rgba(0,0,0,0.05)] backdrop-blur-xl hover:-translate-y-0.5 hover:border-zinc-300"
              }`}
            >
              <div className="flex items-center justify-between">
                <div
                  className={`flex h-10 w-10 items-center justify-center rounded-xl ${
                    isCurrent
                      ? "bg-white/15 text-white"
                      : "bg-zinc-100 text-zinc-800"
                  }`}
                >
                  <Icon className="h-5 w-5" />
                </div>

                {isCurrent ? (
                  <span className="rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-medium text-white">
                    Current Plan
                  </span>
                ) : (
                  plan.badge && (
                    <span className="rounded-full border border-emerald-500/20 bg-emerald-500/10 px-2.5 py-0.5 text-[10px] font-medium text-emerald-700">
                      {plan.badge}
                    </span>
                  )
                )}
              </div>

              <h3 className="mt-5 text-xl font-medium">{plan.name}</h3>
              <p
                className={`mt-1 text-xs leading-relaxed ${
                  isCurrent ? "text-white/70" : "text-zinc-500"
                }`}
              >
                {plan.tagline}
              </p>

              <div className="mt-5 flex items-baseline gap-1">
                <span className="text-4xl font-medium tracking-tight">
                  ${price}
                </span>
                <span
                  className={`text-xs ${
                    isCurrent ? "text-white/60" : "text-zinc-400"
                  }`}
                >
                  / month
                </span>
              </div>
              {billingCycle === "annual" && price > 0 && (
                <p
                  className={`mt-1 text-[11px] ${
                    isCurrent ? "text-emerald-300" : "text-emerald-600"
                  }`}
                >
                  Billed ${price * 12} yearly
                </p>
              )}

              <ul className="mt-6 space-y-2.5 text-xs">
                {plan.features.map((feat) => (
                  <li key={feat} className="flex items-start gap-2">
                    <Check
                      className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                        isCurrent ? "text-emerald-400" : "text-emerald-600"
                      }`}
                    />
                    <span
                      className={
                        isCurrent ? "text-white/85" : "text-zinc-600"
                      }
                    >
                      {feat}
                    </span>
                  </li>
                ))}
              </ul>

              <button
                type="button"
                disabled={isCurrent}
                onClick={() => setPendingPlan(plan.id)}
                className={`mt-auto pt-6 w-full`}
              >
                <span
                  className={`flex w-full items-center justify-center rounded-xl py-2.5 text-xs font-medium transition ${
                    isCurrent
                      ? "cursor-default bg-white/15 text-white/75"
                      : "bg-zinc-950 text-white hover:bg-zinc-800"
                  }`}
                >
                  {isCurrent ? "Active Plan" : `Switch to ${plan.name}`}
                </span>
              </button>
            </div>
          );
        })}
      </div>

      {/* Billing History (Optional) */}
      {showInvoices && (
        <div>
          <h3 className="mb-3 text-sm font-medium text-zinc-900">
            Billing History
          </h3>
          <div className="overflow-x-auto rounded-2xl border border-zinc-200/75 bg-white">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-zinc-200/70 bg-zinc-50 text-zinc-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Invoice</th>
                  <th className="px-4 py-3 font-medium">Date</th>
                  <th className="px-4 py-3 font-medium">Plan</th>
                  <th className="px-4 py-3 font-medium">Amount</th>
                  <th className="px-4 py-3 font-medium">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100">
                {SAMPLE_INVOICES.map((inv) => (
                  <tr key={inv.id} className="hover:bg-zinc-50/70">
                    <td className="px-4 py-3 font-mono text-zinc-800">
                      {inv.id}
                    </td>
                    <td className="px-4 py-3 text-zinc-500">{inv.date}</td>
                    <td className="px-4 py-3 text-zinc-700">{inv.plan}</td>
                    <td className="px-4 py-3 font-medium text-zinc-900">
                      {inv.amount}
                    </td>
                    <td className="px-4 py-3">
                      <span className="rounded-full bg-emerald-500/12 px-2 py-0.5 text-[10px] font-medium text-emerald-700">
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* FAQ (Only on standalone Pricing page) */}
      {variant === "page" && (
        <div className="mx-auto max-w-3xl pt-8">
          <h2 className="mb-4 text-center text-xl font-medium tracking-tight text-zinc-950">
            Frequently Asked Questions
          </h2>
          <div className="space-y-2.5">
            {FAQS.map((item, idx) => {
              const open = openFaq === idx;
              return (
                <div
                  key={item.q}
                  className="overflow-hidden rounded-2xl border border-white/80 bg-white/75 backdrop-blur-xl"
                >
                  <button
                    type="button"
                    onClick={() => setOpenFaq(open ? null : idx)}
                    className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left text-sm font-medium text-zinc-900"
                  >
                    <span>{item.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-zinc-500 transition-transform ${
                        open ? "rotate-180" : ""
                      }`}
                    />
                  </button>
                  {open && (
                    <div className="border-t border-zinc-200/60 px-5 py-3.5 text-xs leading-relaxed text-zinc-600">
                      {item.a}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Plan Switch Confirmation Modal */}
      <AnimatePresence>
        {pendingPlan && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setPendingPlan(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/45 p-4 backdrop-blur-sm"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 12 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-sm rounded-3xl border border-white/80 bg-white/95 p-6 shadow-2xl backdrop-blur-xl"
            >
              <h3 className="text-base font-medium text-zinc-950">
                Switch to {pendingPlan.toUpperCase()} Plan?
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-zinc-500">
                This updates your plan preview locally. Live checkout and
                subscription billing require connecting a payment provider (e.g.
                Stripe).
              </p>
              <div className="mt-6 flex justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setPendingPlan(null)}
                  className="rounded-xl border border-zinc-200 px-4 py-2 text-xs font-medium text-zinc-700 hover:bg-zinc-50"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleConfirmPlanChange}
                  className="rounded-xl bg-zinc-950 px-4 py-2 text-xs font-medium text-white hover:bg-zinc-800"
                >
                  Confirm Switch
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