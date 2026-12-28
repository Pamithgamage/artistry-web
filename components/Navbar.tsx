"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Menu,
  X,
  FolderKanban,
  Layers,
  Palette,
  FileText,
  History,
  Download,
  Settings,
  CreditCard,
  HelpCircle,
  AlertCircle,
  User,
} from "lucide-react";

const sidebarSections = [
  {
    title: "Workspace",
    items: [
      { label: "My projects", icon: FolderKanban, href: "/my-projects" },
      { label: "My Assets", icon: Layers, href: "/my-assets" },
      { label: "Brand Kits", icon: Palette, href: "/brand-kits" },
    ],
  },
  {
    title: "Tools",
    items: [
      { label: "Documents", icon: FileText, href: "/documents" },
      {
        label: "AI Generation History",
        icon: History,
        href: "/ai-generation-history",
      },
      { label: "My Downloads", icon: Download, href: "/my-downloads" },
    ],
  },
  {
    title: "Account",
    items: [
      { label: "Settings", icon: Settings, href: "/settings" },
      { label: "Plans & Pricing", icon: CreditCard, href: "/pricing" },
      { label: "Help & Support", icon: HelpCircle, href: "/help" },
      { label: "Report Issues", icon: AlertCircle, href: "/report-issues" },
    ],
  },
];

export default function Navbar() {
  const [isOpen, setIsOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);
  const pathname = usePathname();

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    handleScroll();
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      {/* Fixed Top Bar with Scroll Black Glass Highlight */}
      <header
        className={`fixed top-0 left-0 right-0 z-40 pointer-events-none px-6 md:px-10 flex items-center justify-between transition-all duration-500 ease-out ${
          isScrolled
            ? "py-3.5 bg-gradient-to-b from-black/75 via-black/50 to-black/30 backdrop-blur-xl border-b border-white/10 shadow-[0_8px_30px_rgba(0,0,0,0.22)]"
            : "py-5 bg-transparent border-b border-transparent"
        }`}
      >
        {/* Left: Glass Menu Icon */}
        <button
          onClick={() => setIsOpen(true)}
          aria-label="Open menu"
          className="pointer-events-auto glass-light w-11 h-11 rounded-full flex items-center justify-center text-white hover:bg-white/35 transition-all duration-300 shadow-lg cursor-pointer"
        >
          <Menu className="w-5 h-5 drop-shadow" />
        </button>

        {/* Center: Fixed Logo Image Only */}
        <Link
          href="/"
          className="pointer-events-auto absolute left-1/2 -translate-x-1/2 flex items-center justify-center transition-transform duration-300 hover:scale-[1.03]"
        >
          <img
            src="/images/logo.png"
            alt="Artystry Logo"
            className={`w-auto object-contain drop-shadow-md transition-all duration-300 ${
              isScrolled ? "h-8 md:h-9" : "h-9 md:h-10"
            }`}
          />
        </Link>

        {/* Right spacer */}
        <div className="w-11" />
      </header>

      {/* Slide-out Glass Sidebar */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              onClick={() => setIsOpen(false)}
              className="fixed inset-0 z-50 bg-black/40 backdrop-blur-sm"
            />

            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="fixed top-3 left-3 bottom-3 z-50 w-72 rounded-3xl glass-dark text-white flex flex-col justify-between p-6 overflow-y-auto"
            >
              <div>
                <div className="flex items-center justify-between pb-5 mb-5 border-b border-white/15">
                  <span className="text-sm font-semibold tracking-wider uppercase text-white/90">
                    SideBar
                  </span>
                  <button
                    onClick={() => setIsOpen(false)}
                    aria-label="Close menu"
                    className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                <nav className="space-y-6">
                  {sidebarSections.map((section) => (
                    <div key={section.title}>
                      <p className="text-[11px] font-medium uppercase tracking-[0.15em] text-white/50 mb-2.5 px-2">
                        -{section.title}-
                      </p>
                      <ul className="space-y-1">
                        {section.items.map((item) => {
                          const Icon = item.icon;
                          const isActive = pathname === item.href;
                          return (
                            <li key={item.label}>
                              <Link
                                href={item.href}
                                onClick={() => setIsOpen(false)}
                                className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm transition-all duration-200 ${
                                  isActive
                                    ? "bg-white/20 text-white font-medium shadow-sm"
                                    : "text-white/85 hover:text-white hover:bg-white/15"
                                }`}
                              >
                                <Icon
                                  className={`w-4 h-4 ${
                                    isActive ? "text-white" : "text-white/70"
                                  }`}
                                />
                                <span>{item.label}</span>
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    </div>
                  ))}
                </nav>
              </div>

              <div className="pt-5 mt-6 border-t border-white/15">
                <Link
                  href="/profile"
                  onClick={() => setIsOpen(false)}
                  className={`flex items-center gap-3 px-3 py-2.5 rounded-2xl transition-all duration-200 ${
                    pathname === "/profile"
                      ? "bg-white/25 ring-1 ring-white/30"
                      : "bg-white/10 hover:bg-white/20"
                  }`}
                >
                  <div className="w-8 h-8 rounded-full bg-teal-500/30 border border-white/30 flex items-center justify-center">
                    <User className="w-4 h-4 text-white" />
                  </div>
                  <div className="flex flex-col">
                    <span className="text-sm font-medium">Profile</span>
                    <span className="text-[11px] text-white/60">
                      Manage account
                    </span>
                  </div>
                </Link>
              </div>
            </motion.aside>
          </>
        )}
      </AnimatePresence>
    </>
  );
}