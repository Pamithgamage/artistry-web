import Navbar from "@/components/Navbar";
import PlansPricingSection from "@/components/PlansPricingSection";

export default function PricingPage() {
  return (
    <>
      <Navbar />
      <div className="relative min-h-screen bg-[#f8f9fb] text-zinc-900 overflow-x-hidden">
        {/* Top black fade behind fixed <Navbar /> */}
        <div
          className="pointer-events-none fixed inset-x-0 top-0 z-20 h-36 bg-gradient-to-b from-black/75 via-black/35 to-transparent"
          aria-hidden="true"
        />

        {/* Ambient glows */}
        <div
          className="pointer-events-none fixed -top-24 left-1/4 h-96 w-96 rounded-full bg-emerald-200/25 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none fixed top-56 right-1/5 h-80 w-80 rounded-full bg-slate-300/30 blur-3xl"
          aria-hidden="true"
        />

        <main className="relative z-10 mx-auto max-w-6xl px-4 pb-24 pt-32 sm:px-6 lg:px-8">
          <PlansPricingSection variant="page" />
        </main>
      </div>
    </>
  );
}