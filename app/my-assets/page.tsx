"use client";

import Navbar from "@/components/Navbar";
import MyAssetsWorkspace from "@/components/MyAssetsWorkspace";

export default function MyAssetsPage() {
  return (
    <div className="min-h-screen bg-[#f6f6f4] relative overflow-x-clip">
      <div className="pointer-events-none fixed inset-x-0 top-0 h-28 bg-gradient-to-b from-black/75 via-black/30 to-transparent z-20" />
      <Navbar />
      <MyAssetsWorkspace />
    </div>
  );
}