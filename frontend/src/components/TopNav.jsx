import React, { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { FiSearch } from "react-icons/fi";
import { useSceneStore } from "@/store/sceneStore";
import { cn } from "@/lib/utils";

const NAV_LEFT = [
  { label: "WORK", path: "/work" },
  { label: "BLOG", path: "/blog" },
  { label: "RESUME", path: "/resume" },
];

const ALL_MOBILE_LINKS = [
  { label: "HOME", path: "/" },
  { label: "WORK", path: "/work" },
  { label: "BLOG", path: "/blog" },
  { label: "RESUME", path: "/resume" },
  { label: "CONTACT", path: "/contact" },
];

/**
 * Fixed 56px Lenis-style 12-column Header with gradient-masked frosted backdrop,
 * centered SK contrast square emblem, animated `.dr-link` underlines, Command Palette (⌘K),
 * and full-screen mobile Panchang menu.
 */
export default function TopNav({ onOpenCommand }) {
  const location = useLocation();
  const isMenuOpen = useSceneStore((s) => s.isMenuOpen);
  const setIsMenuOpen = useSceneStore((s) => s.setIsMenuOpen);

  useEffect(() => {
    setIsMenuOpen(false);
  }, [location.pathname, setIsMenuOpen]);

  const isRouteActive = (path) => {
    if (path === "/") return location.pathname === "/";
    if (path === "/work") {
      return location.pathname === "/work" || location.pathname === "/projects";
    }
    return location.pathname === path || location.pathname.startsWith(`${path}/`);
  };

  return (
    <>
      {/* Gradient-masked frosted backdrop sibling */}
      <div
        aria-hidden="true"
        className="dr-header-backdrop pointer-events-none fixed top-0 left-0 right-0 z-30 h-[calc(var(--header-height)+18px)]"
      />

      <header className="fixed top-0 left-0 right-0 z-40 h-[var(--header-height)] flex items-center">
        {/* Desktop 12-column grid */}
        <nav
          aria-label="Primary Navigation"
          className="dr-desktop-only dr-layout-grid items-center h-full"
        >
          {/* Col 1-5: Left navigation links */}
          <div className="col-span-5 flex items-center gap-6">
            {NAV_LEFT.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={cn(
                    "dr-link dr-cta whitespace-nowrap transition-colors duration-200",
                    active
                      ? "dr-link--always text-[var(--color-contrast)]"
                      : "text-[var(--color-secondary)] hover:text-[var(--color-contrast)]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          {/* Col 6-7: Centered SK contrast square emblem */}
          <div className="col-span-2 flex items-center justify-center">
            <Link
              to="/"
              aria-label="Santusht Kotai Home"
              className="size-9 rounded-[4px] bg-[var(--color-contrast)] p-1.5 flex items-center justify-center transition-transform duration-300 ease-[var(--ease-out-expo)] hover:scale-105 motion-safe:active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-secondary)]"
            >
              <svg
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
                className="w-full h-full"
                aria-hidden="true"
              >
                {/* Geometric S + K interlocking emblem matching Lenis square badge weight */}
                <path
                  d="M4 6H15V10.5H8.5V14H15V26H4V21.5H10.5V18H4V6Z"
                  fill="#000000"
                />
                <path
                  d="M17.5 6H22V14L27.5 6H31L24.8 15.6L31 26H27L22 17.6V26H17.5V6Z"
                  fill="#000000"
                />
              </svg>
            </Link>
          </div>

          {/* Col 8-12: Right utilities (⌘K Search + Contact) */}
          <div className="col-span-5 flex items-center justify-end gap-6">
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Open command menu"
              className="inline-flex items-center gap-2 dr-cta text-[var(--color-secondary)] hover:text-[var(--color-contrast)] transition-colors duration-200 cursor-pointer whitespace-nowrap"
            >
              <FiSearch className="text-sm" />
              <span>SEARCH</span>
              <kbd className="font-mono text-[10px] px-1.5 py-0.5 rounded-[4px] border border-current/25 opacity-75 leading-none">
                ⌘K
              </kbd>
            </button>

            <Link
              to="/contact"
              className={cn(
                "dr-link dr-cta whitespace-nowrap transition-colors duration-200",
                isRouteActive("/contact")
                  ? "dr-link--always text-[var(--color-contrast)]"
                  : "text-[var(--color-secondary)] hover:text-[var(--color-contrast)]"
              )}
            >
              CONTACT
            </Link>
          </div>
        </nav>

        {/* Mobile 6-column header */}
        <div className="dr-mobile-only dr-layout-grid items-center h-full">
          <div className="col-span-2 flex items-center">
            <button
              type="button"
              onClick={onOpenCommand}
              aria-label="Open command menu"
              className="size-10 flex items-center justify-start text-[var(--color-secondary)] cursor-pointer"
            >
              <FiSearch className="text-lg" />
            </button>
          </div>

          <div className="col-span-2 flex items-center justify-center">
            <Link
              to="/"
              aria-label="Santusht Kotai Home"
              className="size-9 rounded-[4px] bg-[var(--color-contrast)] p-1.5 flex items-center justify-center"
            >
              <svg viewBox="0 0 32 32" fill="none" className="w-full h-full" aria-hidden="true">
                <path d="M4 6H15V10.5H8.5V14H15V26H4V21.5H10.5V18H4V6Z" fill="#000000" />
                <path d="M17.5 6H22V14L27.5 6H31L24.8 15.6L31 26H27L22 17.6V26H17.5V6Z" fill="#000000" />
              </svg>
            </Link>
          </div>

          <div className="col-span-2 flex items-center justify-end">
            <button
              type="button"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label={isMenuOpen ? "Close navigation menu" : "Open navigation menu"}
              aria-expanded={isMenuOpen}
              className="size-11 flex flex-col items-center justify-center gap-1.5 cursor-pointer"
            >
              <span
                className={cn(
                  "block w-6 h-[2px] bg-[var(--color-secondary)] transition-transform duration-300 ease-[var(--ease-out-expo)]",
                  isMenuOpen ? "translate-y-[4px] rotate-45" : ""
                )}
              />
              <span
                className={cn(
                  "block w-6 h-[2px] bg-[var(--color-secondary)] transition-transform duration-300 ease-[var(--ease-out-expo)]",
                  isMenuOpen ? "-translate-y-[4px] -rotate-45" : ""
                )}
              />
            </button>
          </div>
        </div>
      </header>

      {/* Full-screen mobile menu overlay */}
      {isMenuOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Mobile Navigation"
          className="dr-mobile-only fixed inset-0 z-35 bg-[var(--color-primary)] text-[var(--color-secondary)] flex flex-col justify-between px-[var(--safe)] pt-[calc(var(--header-height)+40px)] pb-10 overflow-y-auto"
        >
          <div className="flex flex-col gap-6">
            {ALL_MOBILE_LINKS.map((item) => {
              const active = isRouteActive(item.path);
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  onClick={() => setIsMenuOpen(false)}
                  className={cn(
                    "dr-h3 tracking-tight transition-colors duration-200",
                    active ? "text-[var(--color-contrast)]" : "text-[var(--color-secondary)]"
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </div>

          <div className="flex flex-col gap-4 border-t border-current/15 pt-6">
            <button
              type="button"
              onClick={() => {
                setIsMenuOpen(false);
                onOpenCommand();
              }}
              className="dr-p-s text-left text-[var(--color-contrast)] flex items-center gap-2 cursor-pointer"
            >
              <FiSearch />
              <span>SEARCH EVERYTHING (⌘K)</span>
            </button>
            <div className="flex items-center gap-5 dr-p-xs opacity-70">
              <a href="https://github.com/santusht06" target="_blank" rel="noopener noreferrer">
                GITHUB
              </a>
              <a
                href="https://www.linkedin.com/in/santusht-kotai-8a4454323"
                target="_blank"
                rel="noopener noreferrer"
              >
                LINKEDIN
              </a>
              <a href="mailto:santushtkotai1221@gmail.com">EMAIL</a>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
