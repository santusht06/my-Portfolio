import React from "react";
import { Link } from "react-router-dom";
import { FiArrowUpRight } from "react-icons/fi";
import ActionPill from "./ActionPill";
import { profileData } from "@/data/portfolioData";

/**
 * Full-viewport Lenis-inspired Footer (`Section 6` on Home, clean architectural footer on subpages).
 * Adapts automatically to active theme (`light` on Home end, `dark` on subpages).
 */
export default function Footer({ fullViewport = false }) {
  const links = [
    { label: "GITHUB", href: "https://github.com/santusht06", external: true },
    {
      label: "LINKEDIN",
      href: "https://www.linkedin.com/in/santusht-kotai-8a4454323",
      external: true,
    },
    { label: "EMAIL", href: `mailto:${profileData.email}`, external: false },
    { label: "WORK", to: "/work" },
    { label: "BLOG", to: "/blog" },
    { label: "RESUME", to: "/resume" },
    { label: "FAQ", href: "/#faq" },
  ];

  return (
    <footer
      className={`relative z-10 w-full ${
        fullViewport
          ? "min-h-[100svh] flex flex-col justify-between pt-[calc(var(--header-height)+40px)] pb-10"
          : "pt-20 pb-10 mt-20 border-t border-current/10"
      }`}
    >
      <div className="dr-layout-grid flex-1 content-between gap-y-12">
        {/* Top-left mega headline */}
        <div className="col-span-full md:col-span-7">
          <h2 className={fullViewport ? "dr-vh-h1" : "dr-h2"}>
            <span className="block text-[var(--color-secondary)]">READY TO</span>
            <span className="block text-[var(--color-contrast)]">SHIP AT SCALE</span>
          </h2>
        </div>

        {/* Bottom-right headline (sits cleanly across Model 2 forearm on Home) */}
        <div className="col-span-full md:col-start-5 md:col-span-8 self-end text-left md:text-right">
          <p className={fullViewport ? "dr-vh-h1" : "dr-h3"}>
            <span className="block text-[var(--color-secondary)]">BACKEND, CLOUD</span>
            <span className="block text-[var(--color-secondary)]">&amp; SYSTEMS WORK</span>
          </p>
        </div>

        {/* Action CTA */}
        <div className="col-span-full md:col-span-5 self-end">
          <ActionPill
            to="/contact"
            label="GET IN TOUCH"
            hoverLabel="START A PROJECT"
            icon={<FiArrowUpRight />}
          />
        </div>
      </div>

      {/* Bottom utility strip */}
      <div className="dr-layout-block mt-12 pt-6 border-t border-current/15 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex flex-wrap items-center gap-x-6 gap-y-2 dr-p-xs">
          {links.map((item) =>
            item.to ? (
              <Link
                key={item.label}
                to={item.to}
                className="dr-link text-[var(--color-secondary)] hover:text-[var(--color-contrast)] transition-colors"
              >
                {item.label}
              </Link>
            ) : (
              <a
                key={item.label}
                href={item.href}
                target={item.external ? "_blank" : undefined}
                rel={item.external ? "noopener noreferrer" : undefined}
                className="dr-link text-[var(--color-secondary)] hover:text-[var(--color-contrast)] transition-colors"
              >
                {item.label}
              </a>
            )
          )}
        </div>

        <p className="dr-p-xs text-[var(--color-muted)]">
          © 2026 {profileData.name.toUpperCase()} · INDORE, INDIA
        </p>
      </div>
    </footer>
  );
}
