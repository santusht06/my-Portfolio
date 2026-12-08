import React, { useState, useEffect, useRef, lazy, Suspense } from "react";
import { Outlet, useLocation } from "react-router-dom";
import TopNav from "./TopNav";
import CommandPalette from "./CommandPalette";
import ScrollEngine from "./ScrollEngine";
import IntroCurtain from "./IntroCurtain";
import CustomCursor from "./CustomCursor";
import { useSceneStore } from "@/store/sceneStore";

// Code-split heavy Three.js / R3F bundle so initial routes and crawlers load fast
const ScrollSceneCanvas = lazy(() => import("../webgl/ScrollSceneCanvas"));

export default function PortfolioLayout() {
  const [isCommandOpen, setIsCommandOpen] = useState(false);
  const progressBarRef = useRef(null);
  const location = useLocation();
  const isHome = location.pathname === "/";
  const theme = useSceneStore((s) => s.theme);
  const setTheme = useSceneStore((s) => s.setTheme);

  // Subpages lock cleanly to the dark obsidian + coral-pink Lenis theme
  const activeTheme = isHome ? theme : "dark";

  useEffect(() => {
    if (!isHome) {
      setTheme("dark");
    }
  }, [isHome, setTheme]);

  // Global Command / Ctrl + K shortcut
  useEffect(() => {
    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setIsCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  return (
    <div
      data-theme={activeTheme}
      className="relative min-h-[100svh] w-full max-w-full overflow-x-clip bg-[var(--color-primary)] text-[var(--color-secondary)]"
    >
      {/* Unified Tempus + Lenis + GSAP ScrollTrigger engine */}
      <ScrollEngine progressBarRef={progressBarRef} />

      {/* Top 4px scroll progress indicator (hidden on touch devices) */}
      <div
        ref={progressBarRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 right-0 z-50 h-[3px] origin-left bg-[var(--color-contrast)] [@media(hover:none)]:hidden"
        style={{ transform: "scaleX(0)" }}
      />

      {/* Fixed 3D WebGL Canvas & GLSL Particle Field */}
      <Suspense fallback={null}>
        <ScrollSceneCanvas isHome={isHome} />
      </Suspense>

      {/* Desktop Intro Curtain */}
      <IntroCurtain />

      {/* Minimal Ring Cursor */}
      <CustomCursor />

      {/* Fixed 56px Masked Frosted Header */}
      <TopNav onOpenCommand={() => setIsCommandOpen(true)} />

      {/* Active Route View */}
      <main className="relative z-10 w-full min-h-[100svh]">
        <Suspense fallback={null}>
          <Outlet />
        </Suspense>
      </main>

      {/* Global Command Palette (⌘K) */}
      <CommandPalette isOpen={isCommandOpen} onClose={() => setIsCommandOpen(false)} />
    </div>
  );
}
