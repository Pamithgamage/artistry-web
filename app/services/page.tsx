import Navbar from "@/components/Navbar";
import ServicesWorkspace from "@/components/ServicesWorkspace";
import Footer from "@/components/Footer";

export default function ServicesPage() {
  return (
    <main className="min-h-screen bg-[#F7F6F3] text-[#111113]">
      <Navbar />
      <ServicesWorkspace />
      <Footer />
    </main>
  );
}