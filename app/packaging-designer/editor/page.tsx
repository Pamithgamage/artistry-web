"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import Navbar from "@/components/Navbar";
import PackagingDesignerWorkspace from "@/components/PackagingDesignerWorkspace";
import type { PackagingTypeId } from "@/lib/packaging-data";

function EditorLoader() {
  const searchParams = useSearchParams();
  const typeParam = (searchParams.get("type") || "box") as PackagingTypeId;

  return <PackagingDesignerWorkspace initialType={typeParam} />;
}

export default function PackagingDesignerEditorPage() {
  return (
    <div className="min-h-screen bg-[#f6f6f4] relative">
      {/* Keep top black fade BEHIND Navbar so Navbar stays crisp and clickable */}
      <div className="pointer-events-none fixed inset-x-0 top-0 h-28 bg-gradient-to-b from-black/80 via-black/35 to-transparent z-20" />
      <Navbar />
      <Suspense
        fallback={
          <div className="min-h-screen flex items-center justify-center text-sm text-slate-500">
            Loading Packaging Editor...
          </div>
        }
      >
        <EditorLoader />
      </Suspense>
    </div>
  );
}