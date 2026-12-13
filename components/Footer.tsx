"use client";

export default function Footer() {
  return (
    <footer className="mt-12 border-t border-neutral-200/80 bg-neutral-50/70 backdrop-blur-md">
      <div className="max-w-7xl mx-auto px-6 md:px-10 py-12 grid grid-cols-1 md:grid-cols-4 gap-8">
        <div className="md:col-span-2">
          <div className="mb-3">
            <img
              src="/images/logo.png"
              alt="Artystry Logo"
              className="h-8 w-auto object-contain invert"
            />
          </div>
          <p className="text-xs text-neutral-500 max-w-xs leading-relaxed">
            Transforming ideas into meaningful creative solutions through
            imagination, innovation, and technology.
          </p>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-3">
            Platform
          </h4>
          <ul className="space-y-2 text-xs text-neutral-600">
            <li>
              <a href="#" className="hover:text-neutral-900 transition-colors">
                Brand Identity Designer
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-neutral-900 transition-colors">
                Social Media Designer
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-neutral-900 transition-colors">
                Video Creator
              </a>
            </li>
          </ul>
        </div>

        <div>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-neutral-900 mb-3">
            Company
          </h4>
          <ul className="space-y-2 text-xs text-neutral-600">
            <li>
              <a href="#" className="hover:text-neutral-900 transition-colors">
                Plans & Pricing
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-neutral-900 transition-colors">
                Help & Support
              </a>
            </li>
            <li>
              <a href="#" className="hover:text-neutral-900 transition-colors">
                Privacy Policy
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-neutral-200/70 py-5 px-6 text-center text-[11px] text-neutral-500">
        © 2027 Artystry. All rights reserved.
      </div>
    </footer>
  );
}