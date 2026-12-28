"use client";

import Link from "next/link";

const FOOTER_COLUMNS = [
  {
    title: "Services",
    links: [
      { label: "All Services", href: "/services" },
      { label: "Logo Designer", href: "/logo-designer" },
      { label: "Brand Identity Designer", href: "/brand-identity-designer" },
      { label: "Social Media Designer", href: "/social-media-designer" },
      { label: "Packaging Designer", href: "/packaging-designer" },
      { label: "PDF Editor", href: "/pdf-editor" },
    ],
  },
  {
    title: "Resources",
    links: [
      { label: "User Guide", href: "/user-guide" },
      { label: "Prompt Guide", href: "/prompt-guide" },
      { label: "Artystry News", href: "/news" },
      { label: "Latest Updates", href: "/updates" },
      { label: "Brand Kits", href: "/brand-kits" },
    ],
  },
  {
    title: "Company & Support",
    links: [
      { label: "Plans & Pricing", href: "/pricing" },
      { label: "My Projects", href: "/my-projects" },
      { label: "Help & Support", href: "/help" },
      { label: "Report Issues", href: "/report-issues" },
      { label: "Settings", href: "/settings" },
    ],
  },
];

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-neutral-200/80 bg-neutral-50/70 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-14 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-10">
        {/* Brand Column */}
        <div className="sm:col-span-2">
          <Link href="/" className="inline-block mb-3.5">
            <img
              src="/images/logo.png"
              alt="Artystry Logo"
              className="h-8 w-auto object-contain invert"
            />
          </Link>
          <p className="text-xs text-neutral-500 max-w-xs leading-relaxed">
            Transforming ideas into meaningful creative solutions through
            imagination, innovation, and technology.
          </p>

          <div className="mt-5 flex flex-wrap items-center gap-2">
            <Link
              href="/services"
              className="rounded-full bg-neutral-900 px-4 py-1.5 text-[11px] font-medium text-white transition hover:bg-neutral-700"
            >
              Explore Services
            </Link>
            <Link
              href="/user-guide"
              className="rounded-full border border-neutral-300/80 bg-white/80 px-4 py-1.5 text-[11px] font-medium text-neutral-800 transition hover:bg-white"
            >
              User Guide
            </Link>
          </div>
        </div>

        {/* Navigation Columns */}
        {FOOTER_COLUMNS.map((column) => (
          <div key={column.title}>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-3.5">
              {column.title}
            </h4>
            <ul className="space-y-2.5 text-xs text-neutral-600">
              {column.links.map((link) => (
                <li key={link.href}>
                  <Link
                    href={link.href}
                    className="hover:text-neutral-950 transition-colors"
                  >
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-neutral-200/70">
        <div className="max-w-7xl mx-auto px-6 md:px-10 py-5 flex flex-col sm:flex-row items-center justify-between gap-3 text-[11px] text-neutral-500">
          <p>© 2026 Artystry. All rights reserved.</p>
          <div className="flex items-center gap-5">
            <Link
              href="/profile"
              className="hover:text-neutral-900 transition-colors"
            >
              Profile
            </Link>
            <Link
              href="/help"
              className="hover:text-neutral-900 transition-colors"
            >
              Support
            </Link>
            <Link
              href="/report-issues"
              className="hover:text-neutral-900 transition-colors"
            >
              Report Issue
            </Link>
          </div>
        </div>
      </div>
    </footer>
  );
}