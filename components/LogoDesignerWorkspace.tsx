"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  ChevronLeft,
  ChevronRight,
  Trash2,
  Plus,
  ArrowUp,
  ArrowDown,
  X,
  FileText,
  Search,
} from "lucide-react";
import GeneratedLogoCard, { GeneratedLogo } from "./GeneratedLogoCard";

interface UploadedAsset {
  id: string;
  name: string;
  type: "image" | "document";
  previewUrl?: string;
}

interface Project {
  id: string;
  title: string;
  logos: GeneratedLogo[];
}

const initialProjects: Project[] = [
  {
    id: "proj-1",
    title: "Amrita Logo",
    logos: [
      {
        id: "logo-1",
        title: "Amrita Heritage Crest",
        prompt:
          "Sri Lankan traditional peacock crest logo for Amrita Arts and Development",
        description:
          "Crafted with intricate traditional Sri Lankan filigree linework inspired by classical Kandyan motifs, balanced with custom calligraphic Sinhala & English typography for timeless brand authority.",
        tags: ["Studio", "Heritage"],
        accentColor: "#6B4423",
      },
      {
        id: "logo-2",
        title: "Amrita Minimal Emblem",
        prompt: "Minimal vertical symmetrical emblem for Amrita Arts",
        description:
          "A refined minimalist vertical mark combining geometric lotus symmetry with delicate fine-line lettering—ideal for luxury stationery, social avatars, and embossed packaging.",
        tags: ["Studio", "Minimal"],
        accentColor: "#4A3B32",
      },
      {
        id: "logo-3",
        title: "Amrita Seal Mark",
        prompt: "Circular seal emblem for Amrita",
        description:
          "Designed as a bold circular seal that maintains crisp legibility at small sizes while preserving organic hand-drawn character.",
        tags: ["Foreign", "Classic"],
        accentColor: "#2F3E46",
      },
      {
        id: "logo-4",
        title: "Amrita Modern Monogram",
        prompt: "Clean modern monogram variation",
        description:
          "A contemporary monogram variation pairing negative-space geometry with warm earthy tones tailored for digital and print media.",
        tags: ["Camera", "Modern"],
        accentColor: "#3D405B",
      },
    ],
  },
  {
    id: "proj-2",
    title: "Business logo project",
    logos: [],
  },
  {
    id: "proj-3",
    title: "Harvesting Project ne..",
    logos: [],
  },
];

export default function LogoDesignerWorkspace() {
  const router = useRouter();
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const [projects, setProjects] = useState<Project[]>(initialProjects);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);

  const [prompt, setPrompt] = useState("");
  const [assets, setAssets] = useState<UploadedAsset[]>([]);
  const [referenceLogo, setReferenceLogo] = useState<GeneratedLogo | null>(
    null
  );

  const fileInputRef = useRef<HTMLInputElement>(null);
  const promptInputRef = useRef<HTMLInputElement>(null);

  const [availableTags, setAvailableTags] = useState<string[]>([
    "Studio",
    "Camera",
    "Foreign",
  ]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);
  const [isAddingTag, setIsAddingTag] = useState(false);
  const [newTagInput, setNewTagInput] = useState("");

  const [selectedLogoId, setSelectedLogoId] = useState<string | null>(null);
  const [infoLogo, setInfoLogo] = useState<GeneratedLogo | null>(null);

  const chatScrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  }, []);

  const closeOnMobile = () => {
    if (typeof window !== "undefined" && window.innerWidth < 768) {
      setIsSidebarOpen(false);
    }
  };

  const activeProject = projects.find((p) => p.id === activeProjectId) || null;
  const activeLogos = activeProject?.logos || [];

  const handleNewChat = () => {
    setActiveProjectId(null);
    setSelectedLogoId(null);
    setReferenceLogo(null);
    setPrompt("");
    setAssets([]);
    closeOnMobile();
  };

  const handleDeleteProject = (e: React.MouseEvent, id: string) => {
    e.stopPropagation();
    setProjects((prev) => prev.filter((p) => p.id !== id));
    if (activeProjectId === id) {
      setActiveProjectId(null);
      setSelectedLogoId(null);
    }
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!files.length) return;

    const newAssets: UploadedAsset[] = files.map((file) => {
      const isImage = file.type.startsWith("image/");
      return {
        id: `${file.name}-${Date.now()}-${Math.random()}`,
        name: file.name,
        type: isImage ? "image" : "document",
        previewUrl: isImage ? URL.createObjectURL(file) : undefined,
      };
    });

    setAssets((prev) => [...prev, ...newAssets].slice(0, 5));
    e.target.value = "";
  };

  const removeAsset = (id: string) => {
    setAssets((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleTag = (tag: string) => {
    setSelectedTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]
    );
  };

  const handleAddTagSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newTagInput.trim();
    if (!trimmed) return;
    if (!availableTags.includes(trimmed)) {
      setAvailableTags((prev) => [...prev, trimmed]);
    }
    if (!selectedTags.includes(trimmed)) {
      setSelectedTags((prev) => [...prev, trimmed]);
    }
    setNewTagInput("");
    setIsAddingTag(false);
  };

  const handleSelectForChange = (logo: GeneratedLogo) => {
    setReferenceLogo(logo);
    setSelectedLogoId(null);
    setTimeout(() => {
      promptInputRef.current?.focus();
    }, 50);
  };

  const handleGenerate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() && assets.length === 0 && !referenceLogo) return;

    const titleText =
      prompt.trim() ||
      (referenceLogo ? `${referenceLogo.title} Variation` : "New Logo Concept");

    const generatedBatch: GeneratedLogo[] = [1, 2, 3, 4].map((num) => ({
      id: `gen-${Date.now()}-${num}`,
      title: `${titleText.slice(0, 18)} — V${num}`,
      prompt: titleText,
      description: referenceLogo
        ? `Refined variation #${num} based on "${referenceLogo.title}" with request: "${titleText}".`
        : `Generated concept #${num} for "${titleText}". Designed with balanced proportions, crisp vector-ready geometry, and ${
            selectedTags.length > 0 ? selectedTags.join(", ") : "modern studio"
          } styling.`,
      tags: selectedTags.length > 0 ? selectedTags : ["Studio"],
      accentColor: ["#5CA9AD", "#6B4423", "#2F3E46", "#3D405B"][num - 1],
    }));

    if (activeProject) {
      setProjects((prev) =>
        prev.map((p) =>
          p.id === activeProject.id
            ? { ...p, logos: [...p.logos, ...generatedBatch] }
            : p
        )
      );
    } else {
      const newProj: Project = {
        id: `proj-${Date.now()}`,
        title: titleText.length > 22 ? `${titleText.slice(0, 20)}..` : titleText,
        logos: generatedBatch,
      };
      setProjects((prev) => [newProj, ...prev]);
      setActiveProjectId(newProj.id);
    }

    setPrompt("");
    setReferenceLogo(null);
    setTimeout(() => {
      chatScrollRef.current?.scrollTo({
        top: chatScrollRef.current.scrollHeight,
        behavior: "smooth",
      });
    }, 100);
  };

  const scrollToBottom = () => {
    chatScrollRef.current?.scrollTo({
      top: chatScrollRef.current.scrollHeight,
      behavior: "smooth",
    });
  };

  const sidebarContent = (
    <div className="w-[260px] h-full px-5 pt-4 pb-6 flex flex-col">
      <div className="flex items-center gap-2.5 mb-5">
        <button
          type="button"
          onClick={handleNewChat}
          className="flex-1 py-2.5 px-4 rounded-full glass-light text-xs font-medium text-white text-left hover:bg-white/25 transition-all cursor-pointer whitespace-nowrap"
        >
          New Chat
        </button>
        <button
          type="button"
          onClick={() => setIsSidebarOpen(false)}
          aria-label="Collapse sidebar"
          className="w-9 h-9 rounded-full glass-light flex items-center justify-center text-white/85 hover:text-white hover:bg-white/25 transition-all shrink-0 cursor-pointer"
        >
          <ChevronLeft className="w-4 h-4" />
        </button>
      </div>

      {projects.length > 0 && (
        <div className="flex-1 overflow-y-auto pr-1">
          <div className="h-px bg-white/15 mb-4" />
          <p className="text-[11px] font-medium text-white/55 mb-3 px-2">
            Recent Projects
          </p>

          <ul className="space-y-1.5">
            {projects.map((project) => {
              const isActive = project.id === activeProjectId;
              return (
                <li key={project.id}>
                  <div
                    onClick={() => {
                      setActiveProjectId(project.id);
                      setSelectedLogoId(null);
                      closeOnMobile();
                    }}
                    className={`group flex items-center justify-between px-3.5 py-2 rounded-full text-xs cursor-pointer transition-all duration-200 ${
                      isActive
                        ? "glass-light text-white"
                        : "text-white/75 hover:bg-white/10 hover:text-white"
                    }`}
                  >
                    <span className="truncate pr-2">{project.title}</span>
                    <button
                      type="button"
                      onClick={(e) => handleDeleteProject(e, project.id)}
                      aria-label={`Delete ${project.title}`}
                      className={`w-6 h-6 rounded-full flex items-center justify-center transition-all cursor-pointer shrink-0 ${
                        isActive
                          ? "bg-white/25 text-white hover:bg-red-500/80"
                          : "opacity-0 group-hover:opacity-100 bg-white/15 text-white/80 hover:bg-red-500/80 hover:text-white"
                      }`}
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </div>
  );

  return (
    <div className="relative w-full h-screen overflow-hidden bg-[#0B0B0D] text-white">
      <img
        src="/images/hero-bg.jpg"
        alt="Studio background"
        className="absolute inset-0 w-full h-full object-cover scale-105"
      />
      <div className="absolute inset-0 bg-black/70 backdrop-blur-3xl" />

      <div className="relative z-10 flex h-full pt-20">
        {/* DESKTOP Sidebar */}
        <motion.aside
          animate={{ width: isSidebarOpen ? 260 : 64 }}
          transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
          className="hidden md:block h-full shrink-0 overflow-hidden border-r border-white/10 bg-black/20"
        >
          {isSidebarOpen ? (
            sidebarContent
          ) : (
            <div className="w-[64px] h-full pt-4 flex flex-col items-center">
              <button
                type="button"
                onClick={() => setIsSidebarOpen(true)}
                aria-label="Expand sidebar"
                className="w-9 h-9 rounded-full glass-light flex items-center justify-center text-white hover:bg-white/25 transition-all cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            </div>
          )}
        </motion.aside>

        {/* MOBILE Expand Button */}
        {!isSidebarOpen && (
          <button
            type="button"
            onClick={() => setIsSidebarOpen(true)}
            aria-label="Open projects sidebar"
            className="md:hidden fixed top-20 left-5 z-30 w-9 h-9 rounded-full glass-light flex items-center justify-center text-white hover:bg-white/25 transition-all cursor-pointer shadow-lg"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        )}

        {/* MOBILE Overlay Sidebar */}
        <AnimatePresence>
          {isSidebarOpen && (
            <>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
                onClick={() => setIsSidebarOpen(false)}
                className="md:hidden fixed inset-0 z-40 bg-black/55 backdrop-blur-sm"
              />
              <motion.aside
                initial={{ x: "-100%" }}
                animate={{ x: 0 }}
                exit={{ x: "-100%" }}
                transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                className="md:hidden fixed top-20 left-3 bottom-3 z-50 w-[260px] rounded-3xl glass-dark overflow-hidden"
              >
                {sidebarContent}
              </motion.aside>
            </>
          )}
        </AnimatePresence>

        {/* Right Main Area */}
        <div className="relative flex-1 flex flex-col h-full overflow-hidden">
          <div
            ref={chatScrollRef}
            className="flex-1 overflow-y-auto px-5 md:px-12 pb-72"
          >
            {activeLogos.length === 0 ? (
              <div className="h-full min-h-[380px] flex flex-col items-center justify-center text-center">
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                >
                  <h1 className="text-2xl md:text-3xl font-normal text-white tracking-tight">
                    Hello, USER1
                  </h1>
                  <p className="mt-1.5 text-lg md:text-2xl font-light text-white/85">
                    Take The First Step For Your Business.
                  </p>
                </motion.div>
              </div>
            ) : (
              <div className="max-w-3xl mx-auto pt-8 pb-12 grid grid-cols-1 sm:grid-cols-2 gap-6">
                {activeLogos.map((logo, idx) => (
                  <GeneratedLogoCard
                    key={logo.id}
                    logo={logo}
                    index={idx}
                    isSelected={selectedLogoId === logo.id}
                    onSelect={() =>
                      setSelectedLogoId(
                        selectedLogoId === logo.id ? null : logo.id
                      )
                    }
                    onChangeClick={handleSelectForChange}
                    onFinalizeClick={() => router.push("/logo-studio")}
                    onDownloadClick={(item) =>
                      alert(`Downloading ${item.title}...`)
                    }
                    onInfoClick={(item) => setInfoLogo(item)}
                  />
                ))}
              </div>
            )}
          </div>

          {/* Bottom Docked Search Bar */}
          <div className="pointer-events-none absolute inset-x-0 bottom-0 z-20">
            <div className="pointer-events-none absolute inset-x-0 -top-28 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent backdrop-blur-md [mask-image:linear-gradient(to_bottom,transparent_0%,black_42%,black_100%)]" />

            <div className="pointer-events-auto relative px-5 md:px-6 pb-6 pt-2">
              {activeLogos.length > 0 && (
                <button
                  type="button"
                  onClick={scrollToBottom}
                  aria-label="Scroll to bottom"
                  className="absolute right-5 md:right-10 -top-12 w-9 h-9 rounded-full glass-light text-white flex items-center justify-center hover:bg-white/30 transition-all cursor-pointer shadow-lg"
                >
                  <ArrowDown className="w-4 h-4" />
                </button>
              )}

              {/* "Change" click කරහම chat bar එක උඩින් පෙනෙන පොඩි Logo Preview එක */}
              <AnimatePresence>
                {referenceLogo && (
                  <motion.div
                    initial={{ opacity: 0, y: 10, scale: 0.96 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: 8, scale: 0.96 }}
                    transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
                    className="max-w-2xl mx-auto mb-2.5 flex items-center"
                  >
                    <div className="inline-flex items-center gap-3 px-3 py-2 rounded-2xl glass-light border border-white/30 shadow-lg">
                      <div className="w-11 h-11 rounded-xl bg-white flex items-center justify-center overflow-hidden shrink-0 shadow-sm">
                        {referenceLogo.imageUrl ? (
                          <img
                            src={referenceLogo.imageUrl}
                            alt={referenceLogo.title}
                            className="w-full h-full object-contain p-1"
                          />
                        ) : (
                          <span
                            className="font-serif text-lg font-bold"
                            style={{ color: referenceLogo.accentColor }}
                          >
                            {referenceLogo.title.charAt(0).toUpperCase()}
                          </span>
                        )}
                      </div>

                      <div className="pr-1">
                        <p className="text-[10px] uppercase tracking-wider text-teal-300 font-medium">
                          Changing Logo
                        </p>
                        <p className="text-xs text-white font-medium truncate max-w-[180px]">
                          {referenceLogo.title}
                        </p>
                      </div>

                      <button
                        type="button"
                        onClick={() => setReferenceLogo(null)}
                        aria-label="Remove selected logo"
                        className="w-6 h-6 rounded-full bg-black/50 hover:bg-black/80 text-white flex items-center justify-center transition-colors cursor-pointer"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>

              {/* Search Bar */}
              <form
                onSubmit={handleGenerate}
                className="max-w-2xl mx-auto rounded-[28px] glass-light px-5 md:px-6 py-4 text-left transition-all duration-300 focus-within:border-white/50 focus-within:bg-white/20"
              >
                <input
                  ref={promptInputRef}
                  type="text"
                  value={prompt}
                  onChange={(e) => setPrompt(e.target.value)}
                  placeholder={
                    referenceLogo
                      ? `Describe changes for ${referenceLogo.title}...`
                      : "Describe Your Logo"
                  }
                  className="w-full bg-transparent text-white placeholder-white/75 text-sm md:text-base outline-none mb-5"
                />

                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept="image/*,.pdf,.doc,.docx,.txt"
                      multiple
                      onChange={handleFileChange}
                      className="hidden"
                    />

                    <button
                      type="button"
                      onClick={() => fileInputRef.current?.click()}
                      title="Upload reference image or document"
                      className="w-9 h-9 rounded-full bg-white/30 hover:bg-white/45 border border-white/35 flex items-center justify-center text-white transition-all cursor-pointer"
                    >
                      <Plus className="w-4 h-4" />
                    </button>

                    {assets.length > 0 && (
                      <div className="flex items-center gap-2">
                        {assets.map((asset) => (
                          <div key={asset.id} className="relative group">
                            <div className="w-9 h-9 rounded-full bg-neutral-200 border border-white/70 overflow-hidden flex items-center justify-center">
                              {asset.type === "image" && asset.previewUrl ? (
                                <img
                                  src={asset.previewUrl}
                                  alt={asset.name}
                                  className="w-full h-full object-cover"
                                />
                              ) : (
                                <FileText className="w-4 h-4 text-neutral-700" />
                              )}
                            </div>

                            <button
                              type="button"
                              onClick={() => removeAsset(asset.id)}
                              className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-black/90 text-white hidden group-hover:flex items-center justify-center cursor-pointer"
                            >
                              <X className="w-2.5 h-2.5" />
                            </button>

                            <div className="pointer-events-none opacity-0 group-hover:opacity-100 transition-opacity absolute left-1/2 -translate-x-1/2 bottom-full mb-2 px-2.5 py-1 rounded-lg bg-black/90 text-white text-[11px] whitespace-nowrap z-30">
                              {asset.name}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  <button
                    type="submit"
                    aria-label="Generate Logo"
                    className="w-9 h-9 rounded-full bg-[#5CA9AD] hover:bg-[#4e999d] border border-white/30 flex items-center justify-center text-white transition-all cursor-pointer shadow-md"
                  >
                    <ArrowUp className="w-4 h-4" />
                  </button>
                </div>
              </form>

              {/* Tags */}
              <div className="max-w-2xl mx-auto mt-3.5 flex flex-wrap items-center gap-2">
                {availableTags.map((tag) => {
                  const active = selectedTags.includes(tag);
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => toggleTag(tag)}
                      className={`px-4 py-1.5 rounded-full text-xs transition-all cursor-pointer border ${
                        active
                          ? "bg-white text-neutral-900 border-white font-medium shadow-sm"
                          : "glass-light text-white/85 border-white/25 hover:bg-white/25"
                      }`}
                    >
                      {tag}
                    </button>
                  );
                })}

                {!isAddingTag ? (
                  <button
                    type="button"
                    onClick={() => setIsAddingTag(true)}
                    className="inline-flex items-center gap-1.5 px-4 py-1.5 rounded-full text-xs glass-light text-white/90 hover:bg-white/25 transition-all cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    <span>Add Tags</span>
                  </button>
                ) : (
                  <form
                    onSubmit={handleAddTagSubmit}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full glass-light border border-white/40"
                  >
                    <Search className="w-3 h-3 text-white/70" />
                    <input
                      type="text"
                      autoFocus
                      value={newTagInput}
                      onChange={(e) => setNewTagInput(e.target.value)}
                      placeholder="Type tag & Enter"
                      className="w-28 bg-transparent text-xs text-white placeholder-white/60 outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        setIsAddingTag(false);
                        setNewTagInput("");
                      }}
                      className="text-white/60 hover:text-white cursor-pointer"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </form>
                )}
              </div>

              <div className="text-center mt-3">
                <a
                  href="#prompt-guide"
                  className="text-[11px] text-white/70 underline underline-offset-4 hover:text-white transition-colors"
                >
                  Exactly how to write the prompt
                </a>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Glass Info Modal */}
      <AnimatePresence>
        {infoLogo && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setInfoLogo(null)}
            className="fixed inset-0 z-50 bg-black/55 backdrop-blur-sm flex items-center justify-center p-6"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.94, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 12 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-3xl glass-dark p-7 text-white relative"
            >
              <button
                type="button"
                onClick={() => setInfoLogo(null)}
                aria-label="Close info"
                className="absolute top-5 right-5 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer transition-colors"
              >
                <X className="w-4 h-4" />
              </button>

              <p className="text-[11px] uppercase tracking-[0.2em] text-teal-300/90 mb-1.5">
                Logo Details
              </p>
              <h3 className="text-xl font-medium text-white mb-3">
                {infoLogo.title}
              </h3>

              <p className="text-sm text-white/80 leading-relaxed mb-5">
                {infoLogo.description}
              </p>

              <div className="flex flex-wrap gap-2">
                {infoLogo.tags.map((tag) => (
                  <span
                    key={tag}
                    className="px-3 py-1 rounded-full text-[11px] bg-white/10 border border-white/15 text-white/85"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}