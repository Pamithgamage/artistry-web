import Navbar from "@/components/Navbar";
import VideoEditorWorkspace from "@/components/VideoEditorWorkspace";

export default function VideoEditorPage() {
  return (
    <div className="min-h-screen bg-[#0c0a09]">
      <Navbar />
      <VideoEditorWorkspace />
    </div>
  );
}