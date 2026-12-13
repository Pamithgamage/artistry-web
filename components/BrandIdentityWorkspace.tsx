"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
    Sparkles,
    Info,
    ExternalLink,
    Trash2,
    ArrowUp,
    Edit3,
    Download,
    FolderPlus,
    BookmarkPlus,
    FileText,
    CreditCard,
    Mail,
    Receipt,
    BadgeCheck,
    X,
    Check,
    ChevronLeft,
    ChevronRight,
    ZoomIn,
    ZoomOut,
    FileCheck2,
} from "lucide-react";

interface LogoProject {
    id: string;
    name: string;
    tagline: string;
    accentColor: string;
    secondaryColor: string;
    fontName: string;
    description: string;
    email: string;
    phone: string;
    website: string;
    address: string;
}

type DeliverableType =
    | "brand-guideline"
    | "letterhead"
    | "business-card"
    | "invoice"
    | "id-card";

interface BrandIdentityProject {
    id: string;
    title: string;
    logoId: string;
    deliverable: DeliverableType;
    instruction: string;
    date: string;
}

const DELIVERABLES: {
    id: DeliverableType;
    label: string;
    subtitle: string;
    icon: React.ComponentType<{ className?: string }>;
}[] = [
        {
            id: "brand-guideline",
            label: "Brand Guideline Document",
            subtitle: "Colors, Typography & Logo Rules",
            icon: FileText,
        },
        {
            id: "letterhead",
            label: "Letterheads",
            subtitle: "Official A4 Stationery Sheet",
            icon: Mail,
        },
        {
            id: "business-card",
            label: "Business Card Design",
            subtitle: "Print-Ready Front & Back",
            icon: CreditCard,
        },
        {
            id: "invoice",
            label: "Invoice & Quotation Design",
            subtitle: "Itemized Billing Template",
            icon: Receipt,
        },
        {
            id: "id-card",
            label: "ID Cards",
            subtitle: "Staff Pass & Lanyard Spec",
            icon: BadgeCheck,
        },
    ];

const INITIAL_LOGOS: LogoProject[] = [
    {
        id: "proj-amrita",
        name: "AMRITA",
        tagline: "Arts & Development",
        accentColor: "#6B4423",
        secondaryColor: "#F5EBE0",
        fontName: "Frank Ruhl Libre",
        description:
            "Heritage Sri Lankan filigree emblem paired with refined serif typography for cultural & architectural branding.",
        email: "hello@amrita.lk",
        phone: "+94 77 234 5678",
        website: "www.amrita.lk",
        address: "No. 42, Ward Place, Colombo 07",
    },
    {
        id: "proj-ceylon",
        name: "CEYLON ROAST",
        tagline: "Artisan Coffee Studio",
        accentColor: "#0F3D3E",
        secondaryColor: "#E6F4F1",
        fontName: "Plus Jakarta Sans",
        description:
            "Minimalist geometric crest built for specialty coffee packaging, digital menus, and merchandise.",
        email: "studio@ceylonroast.com",
        phone: "+94 11 456 7890",
        website: "www.ceylonroast.com",
        address: "18 Galle Face Terrace, Colombo 03",
    },
    {
        id: "proj-kandy",
        name: "LANKA CRAFT",
        tagline: "Handcrafted Living",
        accentColor: "#1F2937",
        secondaryColor: "#F3F4F6",
        fontName: "Frank Ruhl Libre",
        description:
            "Timeless monochrome studio mark crafted for bespoke interior goods and artisan exports.",
        email: "care@lankacraft.lk",
        phone: "+94 71 987 6543",
        website: "www.lankacraft.lk",
        address: "75 Peradeniya Rd, Kandy",
    },
];

const INITIAL_BRAND_PROJECTS: BrandIdentityProject[] = [
    {
        id: "bp-1",
        title: "Amrita — Invoice",
        logoId: "proj-amrita",
        deliverable: "invoice",
        instruction: "Clean minimalist billing sheet",
        date: "Dec 06",
    },
    {
        id: "bp-2",
        title: "Ceylon Roast — Letterhead",
        logoId: "proj-ceylon",
        deliverable: "letterhead",
        instruction: "Official A4 executive stationery",
        date: "Dec 04",
    },
    {
        id: "bp-3",
        title: "Amrita — Brand Guideline",
        logoId: "proj-amrita",
        deliverable: "brand-guideline",
        instruction: "Full typography and color spec",
        date: "Dec 02",
    },
    {
        id: "bp-4",
        title: "Lanka Craft — Business Card",
        logoId: "proj-kandy",
        deliverable: "business-card",
        instruction: "Matte dark front & minimal back",
        date: "Nov 29",
    },
];

export default function BrandIdentityWorkspace() {
    const router = useRouter();
    const [isSidebarOpen, setIsSidebarOpen] = useState(true);

    // Saved Logos in My Projects
    const [logos, setLogos] = useState<LogoProject[]>(INITIAL_LOGOS);
    const [selectedLogoId, setSelectedLogoId] = useState<string | null>(
        INITIAL_LOGOS[0].id
    );
    const [infoProject, setInfoProject] = useState<LogoProject | null>(null);

    // Saved Brand Identity Projects in Sidebar (Invoices, Letterheads, etc.)
    const [brandProjects, setBrandProjects] = useState<BrandIdentityProject[]>(
        INITIAL_BRAND_PROJECTS
    );
    const [activeBrandProjectId, setActiveBrandProjectId] = useState<
        string | null
    >("bp-3");

    const [selectedDeliverable, setSelectedDeliverable] =
        useState<DeliverableType>("brand-guideline");
    const [prompt, setPrompt] = useState<string>("");
    const [appliedInstruction, setAppliedInstruction] = useState<string>("");
    const [isGenerating, setIsGenerating] = useState<boolean>(false);
    const [isGenerated, setIsGenerated] = useState<boolean>(true);
    const [showPromptGuide, setShowPromptGuide] = useState<boolean>(false);

    const [pdfZoom, setPdfZoom] = useState<number>(100);
    const [isEditing, setIsEditing] = useState<boolean>(false);
    const [savedToast, setSavedToast] = useState<string>("");

    useEffect(() => {
        if (window.innerWidth < 768) {
            setIsSidebarOpen(false);
        }
    }, []);

    const selectedProject = logos.find((p) => p.id === selectedLogoId) || null;
    const activeDeliverable =
        DELIVERABLES.find((d) => d.id === selectedDeliverable) || DELIVERABLES[0];

    const handleDeleteLogo = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setLogos((prev) => {
            const next = prev.filter((p) => p.id !== id);
            if (selectedLogoId === id) {
                setSelectedLogoId(next[0]?.id || null);
            }
            return next;
        });
    };

    const handleDeleteBrandProject = (e: React.MouseEvent, id: string) => {
        e.stopPropagation();
        setBrandProjects((prev) => prev.filter((bp) => bp.id !== id));
        if (activeBrandProjectId === id) {
            setActiveBrandProjectId(null);
        }
    };

    const handleSelectBrandProject = (bp: BrandIdentityProject) => {
        setActiveBrandProjectId(bp.id);
        setSelectedLogoId(bp.logoId);
        setSelectedDeliverable(bp.deliverable);
        setAppliedInstruction(bp.instruction);
        triggerAILoading();
    };

    const handleNewBrandKit = () => {
        setActiveBrandProjectId(null);
        setPrompt("");
        setAppliedInstruction("");
        setIsGenerated(false);
    };

    const handleUpdateProjectField = (
        field: keyof LogoProject,
        value: string
    ) => {
        if (!selectedProject) return;
        setLogos((prev) =>
            prev.map((p) =>
                p.id === selectedProject.id ? { ...p, [field]: value } : p
            )
        );
    };

    // Premium AI Loading Trigger
    const triggerAILoading = () => {
        setIsGenerating(true);
        setIsGenerated(false);
        setSavedToast("");
        setTimeout(() => {
            setIsGenerating(false);
            setIsGenerated(true);
        }, 1350);
    };

    const handleCreate = (e: React.FormEvent) => {
        e.preventDefault();
        if (!selectedProject) return;
        const instruction = prompt.trim();
        setAppliedInstruction(instruction);

        const shortLabel = activeDeliverable.label.replace(" Document", "").replace(" Design", "");
        const newEntry: BrandIdentityProject = {
            id: `bp-${Date.now()}`,
            title: `${selectedProject.name} — ${shortLabel}`,
            logoId: selectedProject.id,
            deliverable: selectedDeliverable,
            instruction,
            date: "Just now",
        };

        setBrandProjects((prev) => [newEntry, ...prev]);
        setActiveBrandProjectId(newEntry.id);
        triggerAILoading();
    };

    const handleDownloadPDF = () => {
        window.print();
    };

    const triggerSave = (destination: "My Assets" | "Brand Kits") => {
        setSavedToast(`✓ Saved to ${destination}`);
        setTimeout(() => setSavedToast(""), 3000);
    };

    const pdfFilename = selectedProject
        ? `${selectedProject.name.replace(/\s+/g, "_")}_${activeDeliverable.label.replace(
            /\s+/g,
            "_"
        )}.pdf`
        : "Brand_Document.pdf";

    return (
        <div className="relative w-full min-h-screen bg-[#0B0B0D] text-white overflow-x-hidden">
            {/* Background Image + Dark Glass Overlay */}
            <img
                src="/images/hero-bg.jpg"
                alt="Studio background"
                className="fixed inset-0 w-full h-full object-cover scale-105"
            />
            <div className="fixed inset-0 bg-black/75 backdrop-blur-3xl" />

            <div className="relative z-10 flex min-h-screen pt-20">
                {/* DESKTOP Collapsible Sidebar: Brand Identity Projects (Invoices, Letterheads, etc.) */}
                <motion.aside
                    animate={{ width: isSidebarOpen ? 260 : 64 }}
                    transition={{ duration: 0.32, ease: [0.22, 1, 0.36, 1] }}
                    className="hidden md:block shrink-0 overflow-hidden border-r border-white/10 bg-black/25"
                >
                    {isSidebarOpen ? (
                        <div className="w-[260px] h-full px-5 pt-4 pb-6 flex flex-col">
                            <div className="flex items-center gap-2.5 mb-5">
                                <button
                                    type="button"
                                    onClick={handleNewBrandKit}
                                    className="flex-1 py-2.5 px-4 rounded-full glass-light text-xs font-medium text-white text-left hover:bg-white/25 transition-all cursor-pointer whitespace-nowrap"
                                >
                                    + New Brand Kit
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

                            <div className="h-px bg-white/15 mb-4" />
                            <p className="text-[11px] font-medium text-white/55 mb-3 px-2">
                                Recent Brand Projects
                            </p>

                            {brandProjects.length === 0 ? (
                                <p className="text-xs text-white/45 px-2">
                                    No brand identity projects yet
                                </p>
                            ) : (
                                <ul className="space-y-1.5 overflow-y-auto pr-1">
                                    {brandProjects.map((bp) => {
                                        const isActive = bp.id === activeBrandProjectId;
                                        return (
                                            <li key={bp.id}>
                                                <div
                                                    onClick={() => handleSelectBrandProject(bp)}
                                                    className={`group flex items-center justify-between px-3.5 py-2.5 rounded-2xl text-xs cursor-pointer transition-all ${isActive
                                                            ? "glass-light text-white"
                                                            : "text-white/75 hover:bg-white/10 hover:text-white"
                                                        }`}
                                                >
                                                    <div className="min-w-0 pr-2">
                                                        <p className="truncate font-medium">{bp.title}</p>
                                                        <p className="text-[10px] text-white/45">
                                                            {bp.date}
                                                        </p>
                                                    </div>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => handleDeleteBrandProject(e, bp.id)}
                                                        className="opacity-0 group-hover:opacity-100 w-6 h-6 rounded-full bg-white/15 hover:bg-red-500/80 flex items-center justify-center transition-all cursor-pointer shrink-0"
                                                    >
                                                        <Trash2 className="w-3 h-3" />
                                                    </button>
                                                </div>
                                            </li>
                                        );
                                    })}
                                </ul>
                            )}
                        </div>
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

                {/* MAIN WORKSPACE */}
                <main className="flex-1 px-5 md:px-10 py-6 space-y-8 max-w-6xl mx-auto w-full">
                    <div className="text-center pt-2">
                        <h1 className="text-2xl md:text-3xl font-normal text-white tracking-tight">
                            Brand Identity Designer
                        </h1>
                        <p className="mt-1.5 text-sm md:text-base font-light text-white/75">
                            Select a logo from My Projects to craft print-ready brand assets.
                        </p>
                    </div>

                    {/* SECTION 1: My Projects (Saved Logos) */}
                    <section className="rounded-3xl glass-dark p-6 space-y-4">
                        <div className="flex items-center justify-between">
                            <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/60">
                                My Projects — Saved Logos
                            </h2>
                        </div>

                        {logos.length === 0 ? (
                            <div className="py-10 px-6 rounded-2xl border border-dashed border-white/20 bg-white/[0.03] text-center space-y-4">
                                <p className="text-sm text-white/75">
                                    No logo projects found in My Projects.
                                </p>
                                <button
                                    type="button"
                                    onClick={() => router.push("/logo-designer")}
                                    className="inline-flex items-center gap-2 px-6 py-2.5 rounded-full bg-[#5CA9AD] hover:bg-[#4e999d] text-white text-xs font-medium shadow-lg cursor-pointer transition-colors"
                                >
                                    <Sparkles className="w-4 h-4" />
                                    <span>Make Your Logo Now</span>
                                </button>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                {logos.map((proj) => {
                                    const isSelected = proj.id === selectedLogoId;
                                    return (
                                        <div
                                            key={proj.id}
                                            onClick={() => setSelectedLogoId(proj.id)}
                                            className={`rounded-2xl p-4 cursor-pointer transition-all border ${isSelected
                                                    ? "bg-white/15 border-[#5CA9AD] ring-2 ring-[#5CA9AD]/35 shadow-[0_0_25px_rgba(92,169,173,0.2)]"
                                                    : "bg-white/[0.05] hover:bg-white/10 border-white/15"
                                                }`}
                                        >
                                            <div className="flex items-center gap-3.5 mb-3.5">
                                                <div
                                                    style={{
                                                        backgroundColor: proj.secondaryColor,
                                                        color: proj.accentColor,
                                                    }}
                                                    className="w-12 h-12 rounded-xl flex items-center justify-center font-serif text-lg font-bold shrink-0"
                                                >
                                                    {proj.name.charAt(0)}
                                                </div>
                                                <div className="min-w-0">
                                                    <h3 className="text-sm font-medium text-white truncate">
                                                        {proj.name}
                                                    </h3>
                                                    <p className="text-[11px] text-white/60 truncate">
                                                        {proj.tagline}
                                                    </p>
                                                </div>
                                            </div>

                                            <div
                                                className="flex items-center justify-between gap-2 pt-3 border-t border-white/10"
                                                onClick={(e) => e.stopPropagation()}
                                            >
                                                <button
                                                    type="button"
                                                    onClick={() => router.push("/logo-studio")}
                                                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-full bg-white/10 hover:bg-white/25 text-[11px] text-white transition-colors cursor-pointer"
                                                >
                                                    <ExternalLink className="w-3 h-3" />
                                                    <span>Open in Logo Studio</span>
                                                </button>

                                                <div className="flex items-center gap-1">
                                                    <button
                                                        type="button"
                                                        onClick={() => setInfoProject(proj)}
                                                        title="Logo Info"
                                                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-white/25 flex items-center justify-center text-white/85 cursor-pointer"
                                                    >
                                                        <Info className="w-3.5 h-3.5" />
                                                    </button>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => handleDeleteLogo(e, proj.id)}
                                                        title="Delete"
                                                        className="w-7 h-7 rounded-full bg-white/10 hover:bg-red-500/80 flex items-center justify-center text-white/85 cursor-pointer"
                                                    >
                                                        <Trash2 className="w-3.5 h-3.5" />
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    );
                                })}
                            </div>
                        )}
                    </section>

                    {selectedProject && (
                        <>
                            {/* SECTION 2: Larger, Highlighted "Select Brand Material" Cards */}
                            <section className="space-y-4">
                                <h2 className="text-xs font-semibold uppercase tracking-[0.18em] text-white/65 px-1">
                                    Select Brand Material
                                </h2>

                                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
                                    {DELIVERABLES.map((item) => {
                                        const Icon = item.icon;
                                        const active = selectedDeliverable === item.id;
                                        return (
                                            <button
                                                key={item.id}
                                                type="button"
                                                onClick={() => {
                                                    setSelectedDeliverable(item.id);
                                                    triggerAILoading();
                                                }}
                                                className={`text-left p-5 rounded-3xl transition-all duration-300 cursor-pointer border flex flex-col justify-between min-h-[140px] ${active
                                                        ? "bg-[#5CA9AD]/20 border-[#5CA9AD] ring-2 ring-[#5CA9AD]/40 shadow-[0_0_32px_rgba(92,169,173,0.28)] -translate-y-1"
                                                        : "glass-light border-white/15 hover:bg-white/20 hover:-translate-y-0.5"
                                                    }`}
                                            >
                                                <div
                                                    className={`w-10 h-10 rounded-2xl flex items-center justify-center mb-3 ${active
                                                            ? "bg-[#5CA9AD] text-white"
                                                            : "bg-white/15 text-white/85"
                                                        }`}
                                                >
                                                    <Icon className="w-5 h-5" />
                                                </div>
                                                <div>
                                                    <h3 className="text-sm font-medium text-white leading-snug">
                                                        {item.label}
                                                    </h3>
                                                    <p className="mt-1 text-[11px] text-white/60 leading-snug">
                                                        {item.subtitle}
                                                    </p>
                                                </div>
                                            </button>
                                        );
                                    })}
                                </div>
                            </section>

                            {/* SECTION 3: Glass Prompt Search Bar + "Exactly how to write the prompt" */}
                            <section className="max-w-2xl mx-auto w-full space-y-3">
                                <form
                                    onSubmit={handleCreate}
                                    className="rounded-[28px] glass-light px-6 py-4 text-left transition-all duration-300 focus-within:border-white/55 focus-within:bg-white/20"
                                >
                                    <input
                                        type="text"
                                        value={prompt}
                                        onChange={(e) => setPrompt(e.target.value)}
                                        placeholder={`Describe instructions for your ${activeDeliverable.label}...`}
                                        className="w-full bg-transparent text-white placeholder-white/70 text-sm md:text-base outline-none mb-4"
                                    />

                                    <div className="flex items-center justify-between">
                                        <span className="text-[11px] text-white/55">
                                            Selected:{" "}
                                            <strong className="text-white">
                                                {selectedProject.name}
                                            </strong>{" "}
                                            &bull; {activeDeliverable.label}
                                        </span>

                                        <button
                                            type="submit"
                                            aria-label="Create document"
                                            className="w-10 h-10 rounded-full bg-[#5CA9AD] hover:bg-[#4e999d] border border-white/30 flex items-center justify-center text-white transition-all cursor-pointer shadow-md"
                                        >
                                            <ArrowUp className="w-4 h-4" />
                                        </button>
                                    </div>
                                </form>

                                <div className="text-center">
                                    <button
                                        type="button"
                                        onClick={() => setShowPromptGuide(true)}
                                        className="text-xs text-white/75 underline underline-offset-4 hover:text-white transition-colors cursor-pointer"
                                    >
                                        Exactly how to write the prompt
                                    </button>
                                </div>
                            </section>

                            {/* SECTION 4: Premium Glass AI Loading OR PDF Preview */}
                            <AnimatePresence mode="wait">
                                {isGenerating ? (
                                    <motion.section
                                        key="ai-loader"
                                        initial={{ opacity: 0, y: 12 }}
                                        animate={{ opacity: 1, y: 0 }}
                                        exit={{ opacity: 0, y: -8 }}
                                        transition={{ duration: 0.3 }}
                                        className="rounded-3xl glass-dark border border-white/15 p-10 md:p-16 flex flex-col items-center justify-center text-center space-y-6 shadow-2xl min-h-[380px]"
                                    >
                                        {/* Premium AI Glowing Glass Orb */}
                                        <div className="relative w-20 h-20 flex items-center justify-center">
                                            <motion.div
                                                animate={{ rotate: 360 }}
                                                transition={{
                                                    repeat: Infinity,
                                                    duration: 3,
                                                    ease: "linear",
                                                }}
                                                className="absolute inset-0 rounded-full border-2 border-transparent border-t-[#5CA9AD] border-r-teal-300/60"
                                            />
                                            <motion.div
                                                animate={{ scale: [1, 1.15, 1], opacity: [0.6, 1, 0.6] }}
                                                transition={{
                                                    repeat: Infinity,
                                                    duration: 2,
                                                    ease: "easeInOut",
                                                }}
                                                className="w-12 h-12 rounded-full bg-[#5CA9AD]/25 backdrop-blur-xl border border-white/30 flex items-center justify-center shadow-[0_0_30px_rgba(92,169,173,0.45)]"
                                            >
                                                <Sparkles className="w-5 h-5 text-teal-200" />
                                            </motion.div>
                                        </div>

                                        <div className="space-y-1.5">
                                            <p className="text-sm font-medium text-white tracking-wide">
                                                Crafting {activeDeliverable.label}...
                                            </p>
                                            <p className="text-xs text-white/55">
                                                Synthesizing brand colors, typography & print-ready PDF
                                                layout
                                            </p>
                                        </div>

                                        {/* Glass Shimmer Skeleton Bars */}
                                        <div className="w-full max-w-sm space-y-2.5 pt-2">
                                            <motion.div
                                                animate={{ opacity: [0.25, 0.55, 0.25] }}
                                                transition={{ repeat: Infinity, duration: 1.5 }}
                                                className="h-2.5 rounded-full bg-white/20 w-full"
                                            />
                                            <motion.div
                                                animate={{ opacity: [0.2, 0.5, 0.2] }}
                                                transition={{
                                                    repeat: Infinity,
                                                    duration: 1.5,
                                                    delay: 0.2,
                                                }}
                                                className="h-2.5 rounded-full bg-white/15 w-4/5 mx-auto"
                                            />
                                        </div>
                                    </motion.section>
                                ) : (
                                    isGenerated && (
                                        <motion.section
                                            key="pdf-preview"
                                            initial={{ opacity: 0, y: 16 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            className="rounded-3xl glass-dark overflow-hidden border border-white/15 shadow-2xl"
                                        >
                                            {/* PDF Viewer Toolbar */}
                                            <div className="px-5 py-3.5 bg-black/50 border-b border-white/10 flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex items-center gap-2.5">
                                                    <FileCheck2 className="w-4 h-4 text-[#5CA9AD]" />
                                                    <span className="text-xs font-mono text-white/90 truncate max-w-[220px] sm:max-w-none">
                                                        {pdfFilename}
                                                    </span>
                                                    <span className="text-[10px] px-2 py-0.5 rounded bg-white/10 text-white/70">
                                                        PDF Preview
                                                    </span>
                                                </div>

                                                <div className="flex items-center gap-2">
                                                    {savedToast && (
                                                        <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-teal-500/20 border border-teal-400/40 text-teal-200 text-[11px]">
                                                            <Check className="w-3 h-3" />
                                                            {savedToast}
                                                        </span>
                                                    )}

                                                    <div className="flex items-center gap-1 bg-white/10 rounded-full px-2 py-1">
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setPdfZoom((z) => Math.max(70, z - 10))
                                                            }
                                                            className="p-1 hover:text-[#5CA9AD] cursor-pointer"
                                                        >
                                                            <ZoomOut className="w-3.5 h-3.5" />
                                                        </button>
                                                        <span className="text-[11px] font-mono px-1.5">
                                                            {pdfZoom}%
                                                        </span>
                                                        <button
                                                            type="button"
                                                            onClick={() =>
                                                                setPdfZoom((z) => Math.min(130, z + 10))
                                                            }
                                                            className="p-1 hover:text-[#5CA9AD] cursor-pointer"
                                                        >
                                                            <ZoomIn className="w-3.5 h-3.5" />
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>

                                            {/* PDF Paper Viewport */}
                                            <div className="p-6 md:p-10 bg-neutral-900/70 max-h-[680px] overflow-auto flex flex-col items-center gap-8">
                                                <div
                                                    style={{
                                                        transform: `scale(${pdfZoom / 100})`,
                                                        transformOrigin: "top center",
                                                    }}
                                                    className="transition-transform duration-200 w-full max-w-[680px] space-y-8"
                                                >
                                                    {selectedDeliverable === "brand-guideline" && (
                                                        <>
                                                            <div className="bg-white text-neutral-900 rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.45)] aspect-[1/1.414] p-10 md:p-12 flex flex-col justify-between">
                                                                <div className="flex justify-between items-center border-b border-neutral-200 pb-4">
                                                                    <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
                                                                        Brand Identity System &bull; Page 01
                                                                    </span>
                                                                    <span className="text-[10px] font-mono text-neutral-400">
                                                                        {selectedProject.website}
                                                                    </span>
                                                                </div>

                                                                <div className="my-auto text-center space-y-6">
                                                                    <div
                                                                        style={{
                                                                            backgroundColor:
                                                                                selectedProject.secondaryColor,
                                                                            color: selectedProject.accentColor,
                                                                        }}
                                                                        className="w-28 h-28 mx-auto rounded-3xl flex items-center justify-center font-serif text-5xl font-bold border border-black/10"
                                                                    >
                                                                        {selectedProject.name.charAt(0)}
                                                                    </div>
                                                                    <div>
                                                                        <h3
                                                                            style={{
                                                                                color: selectedProject.accentColor,
                                                                            }}
                                                                            className="font-serif text-4xl font-bold tracking-wider"
                                                                        >
                                                                            {selectedProject.name}
                                                                        </h3>
                                                                        <p className="text-xs uppercase tracking-[0.25em] text-neutral-500 mt-2">
                                                                            {selectedProject.tagline}
                                                                        </p>
                                                                    </div>
                                                                    <p className="text-xs text-neutral-600 max-w-md mx-auto leading-relaxed">
                                                                        {selectedProject.description}
                                                                    </p>
                                                                    {appliedInstruction && (
                                                                        <p className="text-[11px] italic text-teal-700">
                                                                            Custom Direction: &ldquo;
                                                                            {appliedInstruction}&rdquo;
                                                                        </p>
                                                                    )}
                                                                </div>

                                                                <div
                                                                    style={{
                                                                        backgroundColor:
                                                                            selectedProject.accentColor,
                                                                    }}
                                                                    className="h-2 w-full rounded-full"
                                                                />
                                                            </div>

                                                            <div className="bg-white text-neutral-900 rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.45)] aspect-[1/1.414] p-10 md:p-12 flex flex-col justify-between">
                                                                <div className="flex justify-between items-center border-b border-neutral-200 pb-4">
                                                                    <span className="text-[10px] font-mono uppercase tracking-widest text-neutral-400">
                                                                        Color & Typography &bull; Page 02
                                                                    </span>
                                                                    <span className="text-[10px] font-mono text-neutral-400">
                                                                        {selectedProject.name}
                                                                    </span>
                                                                </div>

                                                                <div className="space-y-8 my-auto">
                                                                    <div>
                                                                        <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-3">
                                                                            01. Brand Color Palette
                                                                        </h4>
                                                                        <div className="grid grid-cols-3 gap-4">
                                                                            <div className="p-3 rounded-xl border border-neutral-200">
                                                                                <div
                                                                                    style={{
                                                                                        backgroundColor:
                                                                                            selectedProject.accentColor,
                                                                                    }}
                                                                                    className="h-16 rounded-lg mb-2"
                                                                                />
                                                                                <p className="text-xs font-semibold">
                                                                                    Primary
                                                                                </p>
                                                                                <p className="text-[11px] font-mono text-neutral-500">
                                                                                    {selectedProject.accentColor}
                                                                                </p>
                                                                            </div>
                                                                            <div className="p-3 rounded-xl border border-neutral-200">
                                                                                <div
                                                                                    style={{
                                                                                        backgroundColor:
                                                                                            selectedProject.secondaryColor,
                                                                                    }}
                                                                                    className="h-16 rounded-lg mb-2 border border-black/5"
                                                                                />
                                                                                <p className="text-xs font-semibold">
                                                                                    Secondary
                                                                                </p>
                                                                                <p className="text-[11px] font-mono text-neutral-500">
                                                                                    {selectedProject.secondaryColor}
                                                                                </p>
                                                                            </div>
                                                                            <div className="p-3 rounded-xl border border-neutral-200">
                                                                                <div className="h-16 rounded-lg mb-2 bg-neutral-900" />
                                                                                <p className="text-xs font-semibold">
                                                                                    Obsidian
                                                                                </p>
                                                                                <p className="text-[11px] font-mono text-neutral-500">
                                                                                    #171717
                                                                                </p>
                                                                            </div>
                                                                        </div>
                                                                    </div>

                                                                    <div>
                                                                        <h4 className="text-xs font-semibold uppercase tracking-widest text-neutral-400 mb-3">
                                                                            02. Primary Typography
                                                                        </h4>
                                                                        <div className="p-5 rounded-xl bg-neutral-50 border border-neutral-200">
                                                                            <p className="font-serif text-3xl text-neutral-900 mb-1">
                                                                                Aa Bb Cc — {selectedProject.fontName}
                                                                            </p>
                                                                            <p className="text-xs text-neutral-500">
                                                                                Used for brand headlines, editorial
                                                                                titles, and official stationery.
                                                                            </p>
                                                                        </div>
                                                                    </div>
                                                                </div>

                                                                <p className="text-[10px] text-neutral-400 text-center">
                                                                    &copy;{" "}
                                                                    {selectedProject.name} Brand Standards
                                                                </p>
                                                            </div>
                                                        </>
                                                    )}

                                                    {selectedDeliverable === "letterhead" && (
                                                        <div className="bg-white text-neutral-900 rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.45)] aspect-[1/1.414] p-12 flex flex-col justify-between">
                                                            <div
                                                                className="flex justify-between items-start border-b-2 pb-5"
                                                                style={{
                                                                    borderColor: selectedProject.accentColor,
                                                                }}
                                                            >
                                                                <div>
                                                                    <h3
                                                                        style={{
                                                                            color: selectedProject.accentColor,
                                                                        }}
                                                                        className="font-serif text-2xl font-bold"
                                                                    >
                                                                        {selectedProject.name}
                                                                    </h3>
                                                                    <p className="text-[11px] text-neutral-500">
                                                                        {selectedProject.tagline}
                                                                    </p>
                                                                </div>
                                                                <div className="text-right text-[10px] text-neutral-500 space-y-0.5">
                                                                    <p>{selectedProject.address}</p>
                                                                    <p>{selectedProject.email}</p>
                                                                    <p>{selectedProject.phone}</p>
                                                                </div>
                                                            </div>

                                                            <div className="my-auto space-y-4 text-xs text-neutral-600 leading-relaxed">
                                                                <p className="font-semibold text-neutral-900">
                                                                    Date: December 07, 2026
                                                                </p>
                                                                <p>Dear Valued Partner,</p>
                                                                <p>
                                                                    Thank you for collaborating with{" "}
                                                                    <strong>{selectedProject.name}</strong>. This
                                                                    official letterhead template is calibrated for
                                                                    A4 print production with balanced margins and
                                                                    brand typography.
                                                                </p>
                                                                {appliedInstruction && (
                                                                    <p className="italic text-neutral-500">
                                                                        Note: {appliedInstruction}
                                                                    </p>
                                                                )}
                                                                <p className="pt-8 font-medium text-neutral-900">
                                                                    Sincerely, <br />
                                                                    Executive Team — {selectedProject.name}
                                                                </p>
                                                            </div>

                                                            <div className="pt-4 border-t border-neutral-200 flex justify-between text-[10px] text-neutral-400">
                                                                <span>{selectedProject.website}</span>
                                                                <span>{selectedProject.email}</span>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {selectedDeliverable === "business-card" && (
                                                        <div className="bg-white text-neutral-900 rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-10 space-y-8">
                                                            <div className="flex justify-between items-center border-b border-neutral-200 pb-3">
                                                                <span className="text-[10px] font-mono uppercase text-neutral-400">
                                                                    Print Sheet &bull; 3.5 × 2 in (300 DPI)
                                                                </span>
                                                                <span className="text-[10px] font-mono text-neutral-400">
                                                                    Front & Back
                                                                </span>
                                                            </div>

                                                            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                                                                <div
                                                                    style={{
                                                                        backgroundColor:
                                                                            selectedProject.accentColor,
                                                                    }}
                                                                    className="aspect-[1.75/1] rounded-xl p-6 text-white flex flex-col justify-between shadow-lg"
                                                                >
                                                                    <span className="font-serif text-2xl font-bold">
                                                                        {selectedProject.name}
                                                                    </span>
                                                                    <span className="text-[10px] uppercase tracking-[0.22em] text-white/75">
                                                                        {selectedProject.tagline}
                                                                    </span>
                                                                </div>

                                                                <div className="aspect-[1.75/1] rounded-xl bg-neutral-50 border border-neutral-200 p-6 flex flex-col justify-between shadow-lg">
                                                                    <div>
                                                                        <p className="text-sm font-semibold">
                                                                            {selectedProject.name}
                                                                        </p>
                                                                        <p className="text-[10px] text-neutral-500">
                                                                            {selectedProject.tagline}
                                                                        </p>
                                                                    </div>
                                                                    <div className="text-[10px] text-neutral-600 space-y-0.5">
                                                                        <p>{selectedProject.email}</p>
                                                                        <p>{selectedProject.phone}</p>
                                                                        <p>{selectedProject.website}</p>
                                                                    </div>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}

                                                    {selectedDeliverable === "invoice" && (
                                                        <div className="bg-white text-neutral-900 rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.45)] aspect-[1/1.414] p-12 flex flex-col justify-between">
                                                            <div className="flex justify-between items-start">
                                                                <div>
                                                                    <h3
                                                                        style={{
                                                                            color: selectedProject.accentColor,
                                                                        }}
                                                                        className="font-serif text-2xl font-bold"
                                                                    >
                                                                        {selectedProject.name}
                                                                    </h3>
                                                                    <p className="text-[11px] text-neutral-500">
                                                                        {selectedProject.address}
                                                                    </p>
                                                                </div>
                                                                <div className="text-right">
                                                                    <p className="text-lg font-bold tracking-wider">
                                                                        INVOICE
                                                                    </p>
                                                                    <p className="text-xs text-neutral-400">
                                                                        #INV-2026-014
                                                                    </p>
                                                                </div>
                                                            </div>

                                                            <div className="my-auto">
                                                                <table className="w-full text-xs border-collapse">
                                                                    <thead>
                                                                        <tr className="border-b-2 border-neutral-900 text-left">
                                                                            <th className="py-2">Item Description</th>
                                                                            <th className="py-2 text-right">Qty</th>
                                                                            <th className="py-2 text-right">Total</th>
                                                                        </tr>
                                                                    </thead>
                                                                    <tbody className="divide-y divide-neutral-200">
                                                                        <tr>
                                                                            <td className="py-3">
                                                                                Complete Brand Identity System
                                                                            </td>
                                                                            <td className="py-3 text-right">1</td>
                                                                            <td className="py-3 text-right">
                                                                                $650.00
                                                                            </td>
                                                                        </tr>
                                                                        <tr>
                                                                            <td className="py-3">
                                                                                Print Stationery & Guidelines 
                                                                            </td>
                                                                            <td className="py-3 text-right">1</td>
                                                                            <td className="py-3 text-right">
                                                                                $250.00
                                                                            </td>
                                                                        </tr>
                                                                    </tbody>
                                                                </table>
                                                                <div className="mt-6 flex justify-end">
                                                                    <div className="text-right">
                                                                        <p className="text-xs text-neutral-500">
                                                                            Grand Total
                                                                        </p>
                                                                        <p
                                                                            style={{
                                                                                color: selectedProject.accentColor,
                                                                            }}
                                                                            className="text-2xl font-bold"
                                                                        >
                                                                            $900.00
                                                                        </p>
                                                                    </div>
                                                                </div>
                                                            </div>

                                                            <p className="text-[10px] text-neutral-400 border-t border-neutral-200 pt-4">
                                                                Thank you for your business &bull;{" "}
                                                                {selectedProject.website}
                                                            </p>
                                                        </div>
                                                    )}

                                                    {selectedDeliverable === "id-card" && (
                                                        <div className="bg-white text-neutral-900 rounded-sm shadow-[0_20px_50px_rgba(0,0,0,0.45)] p-10 flex flex-col items-center gap-6">
                                                            <span className="text-[10px] font-mono uppercase text-neutral-400 self-start">
                                                                CR80 Standard Badge &bull; 2.125 × 3.375 in
                                                            </span>
                                                            <div className="w-64 rounded-2xl border border-neutral-200 overflow-hidden shadow-xl text-center">
                                                                <div
                                                                    style={{
                                                                        backgroundColor:
                                                                            selectedProject.accentColor,
                                                                    }}
                                                                    className="h-24 flex items-center justify-center text-white font-serif text-xl font-bold"
                                                                >
                                                                    {selectedProject.name}
                                                                </div>
                                                                <div className="p-6 space-y-2">
                                                                    <div className="w-16 h-16 mx-auto -mt-14 rounded-full bg-neutral-200 border-4 border-white shadow" />
                                                                    <p className="text-sm font-semibold">
                                                                        Creative Lead
                                                                    </p>
                                                                    <p className="text-[11px] text-neutral-500">
                                                                        Staff ID: ART-2026-08
                                                                    </p>
                                                                    <p className="text-[10px] text-neutral-400 pt-2">
                                                                        {selectedProject.website}
                                                                    </p>
                                                                </div>
                                                            </div>
                                                        </div>
                                                    )}
                                                </div>
                                            </div>

                                            {/* Inline Quick Editor ("Edit This") */}
                                            <AnimatePresence>
                                                {isEditing && (
                                                    <motion.div
                                                        initial={{ opacity: 0, height: 0 }}
                                                        animate={{ opacity: 1, height: "auto" }}
                                                        exit={{ opacity: 0, height: 0 }}
                                                        className="overflow-hidden border-t border-white/10"
                                                    >
                                                        <div className="p-5 bg-black/40 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-3">
                                                            <div>
                                                                <label className="text-[11px] text-white/60 block mb-1">
                                                                    Brand Name
                                                                </label>
                                                                <input
                                                                    type="text"
                                                                    value={selectedProject.name}
                                                                    onChange={(e) =>
                                                                        handleUpdateProjectField(
                                                                            "name",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    className="w-full px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white outline-none"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-[11px] text-white/60 block mb-1">
                                                                    Tagline
                                                                </label>
                                                                <input
                                                                    type="text"
                                                                    value={selectedProject.tagline}
                                                                    onChange={(e) =>
                                                                        handleUpdateProjectField(
                                                                            "tagline",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    className="w-full px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white outline-none"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-[11px] text-white/60 block mb-1">
                                                                    Email
                                                                </label>
                                                                <input
                                                                    type="text"
                                                                    value={selectedProject.email}
                                                                    onChange={(e) =>
                                                                        handleUpdateProjectField(
                                                                            "email",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    className="w-full px-3 py-1.5 rounded-xl bg-white/10 border border-white/20 text-xs text-white outline-none"
                                                                />
                                                            </div>
                                                            <div>
                                                                <label className="text-[11px] text-white/60 block mb-1">
                                                                    Accent Color
                                                                </label>
                                                                <input
                                                                    type="color"
                                                                    value={selectedProject.accentColor}
                                                                    onChange={(e) =>
                                                                        handleUpdateProjectField(
                                                                            "accentColor",
                                                                            e.target.value
                                                                        )
                                                                    }
                                                                    className="w-full h-8 rounded-xl border border-white/20 cursor-pointer bg-transparent"
                                                                />
                                                            </div>
                                                        </div>
                                                    </motion.div>
                                                )}
                                            </AnimatePresence>

                                            {/* Bottom Action Bar */}
                                            <div className="px-6 py-4 bg-black/50 border-t border-white/10 flex flex-wrap items-center justify-between gap-3">
                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => router.push("/pdf-editor")}
                                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full text-xs font-medium glass-light text-white hover:bg-white/25 border border-white/20 cursor-pointer transition-all"
                                                    >
                                                        <Edit3 className="w-3.5 h-3.5" />
                                                        <span>Edit PDF</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={handleDownloadPDF}
                                                        className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#5CA9AD] hover:bg-[#4e999d] text-white text-xs font-medium shadow-md cursor-pointer transition-colors"
                                                    >
                                                        <Download className="w-3.5 h-3.5" />
                                                        <span>Download PDF</span>
                                                    </button>
                                                </div>

                                                <div className="flex flex-wrap items-center gap-2.5">
                                                    <button
                                                        type="button"
                                                        onClick={() => triggerSave("My Assets")}
                                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full glass-light hover:bg-white/25 text-xs font-medium text-white cursor-pointer transition-colors"
                                                    >
                                                        <FolderPlus className="w-3.5 h-3.5 text-[#5CA9AD]" />
                                                        <span>Save to My Assets</span>
                                                    </button>

                                                    <button
                                                        type="button"
                                                        onClick={() => triggerSave("Brand Kits")}
                                                        className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white text-neutral-900 hover:bg-neutral-200 text-xs font-medium cursor-pointer transition-colors"
                                                    >
                                                        <BookmarkPlus className="w-3.5 h-3.5 text-[#5CA9AD]" />
                                                        <span>Save to Brand Kits</span>
                                                    </button>
                                                </div>
                                            </div>
                                        </motion.section>
                                    )
                                )}
                            </AnimatePresence>
                        </>
                    )}
                </main>
            </div>

            {/* Logo Info Glass Modal */}
            <AnimatePresence>
                {infoProject && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setInfoProject(null)}
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 10 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md rounded-3xl glass-dark p-6 text-white relative"
                        >
                            <button
                                type="button"
                                onClick={() => setInfoProject(null)}
                                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                            <p className="text-[11px] uppercase tracking-[0.18em] text-[#5CA9AD] font-semibold mb-1">
                                Logo Info
                            </p>
                            <h3 className="text-lg font-medium">{infoProject.name}</h3>
                            <p className="text-xs text-white/60 mb-4">
                                {infoProject.tagline} &bull; {infoProject.fontName}
                            </p>
                            <p className="text-xs text-white/80 leading-relaxed mb-4">
                                {infoProject.description}
                            </p>
                            <div className="flex items-center gap-2 text-xs font-mono text-white/75">
                                <span
                                    style={{ backgroundColor: infoProject.accentColor }}
                                    className="w-4 h-4 rounded-full inline-block border border-white/30"
                                />
                                <span>{infoProject.accentColor}</span>
                            </div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            {/* Prompt Writing Guide Modal */}
            <AnimatePresence>
                {showPromptGuide && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setShowPromptGuide(false)}
                        className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm flex items-center justify-center p-6"
                    >
                        <motion.div
                            initial={{ opacity: 0, scale: 0.94, y: 10 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.94, y: 10 }}
                            onClick={(e) => e.stopPropagation()}
                            className="w-full max-w-md rounded-3xl glass-dark p-6 text-white relative space-y-3"
                        >
                            <button
                                type="button"
                                onClick={() => setShowPromptGuide(false)}
                                className="absolute top-4 right-4 w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
                            >
                                <X className="w-4 h-4" />
                            </button>
                            <p className="text-[11px] uppercase tracking-[0.18em] text-[#5CA9AD] font-semibold">
                                Prompt Guide
                            </p>
                            <h3 className="text-base font-medium">
                                Exactly how to write the prompt
                            </h3>
                            <ul className="text-xs text-white/80 space-y-2 leading-relaxed list-disc pl-4">
                                <li>
                                    Mention the tone or style (e.g.{" "}
                                    <em>minimalist, luxury, editorial</em>).
                                </li>
                                <li>
                                    Specify details to include (e.g.{" "}
                                    <em>QR code, tax number, Sri Lankan motif border</em>).
                                </li>
                                <li>
                                    Example:{" "}
                                    <em>
                                        &ldquo;Clean minimalist layout with thin gold divider and QR
                                        code on the back&rdquo;
                                    </em>
                                </li>
                            </ul>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>
        </div>
    );
}