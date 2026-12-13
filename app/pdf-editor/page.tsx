import Navbar from "@/components/Navbar";
import PdfEditorWorkspace from "@/components/PdfEditorWorkspace";

export default function PdfEditorPage() {
  return (
    <main className="min-h-screen bg-white">
      <Navbar />
      <PdfEditorWorkspace />
    </main>
  );
}