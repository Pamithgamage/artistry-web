import Navbar from "@/components/Navbar";
import ArtystryNewsWorkspace from "@/components/ArtystryNewsWorkspace";
import Footer from "@/components/Footer";

export default function ArtystryNewsPage() {
  return (
    <main className="min-h-screen bg-[#F7F6F3] text-[#111113]">
      <Navbar />
      <ArtystryNewsWorkspace />
      <Footer />
    </main>
  );
}