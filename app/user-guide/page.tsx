import Navbar from "@/components/Navbar";
import UserGuideWorkspace from "@/components/UserGuideWorkspace";
import Footer from "@/components/Footer";

export default function UserGuidePage() {
  return (
    <main className="min-h-screen bg-[#F7F6F3] text-[#111113]">
      <Navbar />
      <UserGuideWorkspace />
      <Footer />
    </main>
  );
}