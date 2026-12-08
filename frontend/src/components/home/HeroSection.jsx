import { useEffect, useRef } from "react";
import { FiArrowUpRight, FiFileText } from "react-icons/fi";
import ActionPill from "@/components/ActionPill";
import { useSceneStore } from "@/store/sceneStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const HERO_CHARS = ["S", "A", "N", "T", "U", "S", "H", "T"];

/**
 * Section 1: Full-viewport 100svh Dark Hero.
 * Mirrors lenis.dev's giant geometric display wordmark, right-aligned Panchang
 * subhead, bottom-left scroll hint, uppercase H1 bio line, and dual ActionPills.
 */
export default function HeroSection() {
  const introDone = useSceneStore((s) => s.introDone);
  const reducedMotion = useReducedMotion();
  const scrollHintRef = useRef(null);

  // Fade out scroll hint cleanly when user scrolls > 10px without triggering React re-renders
  useEffect(() => {
    const el = scrollHintRef.current;
    if (!el) return;

    const unsub = useSceneStore.subscribe((state) => {
      if (!scrollHintRef.current) return;
      const hidden = state.scrollRef.scroll > 10;
      scrollHintRef.current.style.opacity = hidden ? "0" : "1";
      scrollHintRef.current.style.transform = hidden ? "translateY(20%)" : "translateY(0%)";
    });

    // Also attach native scroll listener for reduced-motion / keyboard scroll updates
    const onScroll = () => {
      if (!scrollHintRef.current) return;
      const hidden = window.scrollY > 10;
      scrollHintRef.current.style.opacity = hidden ? "0" : "1";
      scrollHintRef.current.style.transform = hidden ? "translateY(20%)" : "translateY(0%)";
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      unsub();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  const lettersVisible = introDone || reducedMotion;

  return (
    <section
      aria-label="Hero"
      className="relative min-h-[100svh] w-full flex flex-col justify-between pt-[calc(var(--header-height)+18px)] pb-6 md:pb-8 mb-24 md:mb-56"
    >
      {/* Top Display Wordmark + Panchang Subhead */}
      <div className="dr-layout-block pt-2 md:pt-4">
        <div
          aria-hidden="true"
          className="w-full flex items-baseline justify-between overflow-hidden select-none"
        >
          {HERO_CHARS.map((ch, idx) => (
            <span
              key={idx}
              className="inline-block font-display uppercase text-[var(--color-contrast)] leading-[0.82] tracking-[-0.02em] text-[clamp(48px,18vw,270px)] transition-transform duration-[1100ms] ease-[var(--ease-out-expo)] motion-reduce:transition-none"
              style={{
                transitionDelay: `${idx * 45}ms`,
                transform: lettersVisible ? "translateY(0%)" : "translateY(110%)",
              }}
            >
              {ch}
            </span>
          ))}
        </div>

        <div className="dr-layout-grid !px-0 mt-3 md:mt-5">
          <p className="col-start-2 col-span-5 md:col-start-6 md:col-span-7 dr-h3 text-right text-[var(--color-secondary)]">
            SYSTEMS ENGINEER
          </p>
        </div>
      </div>

      {/* Bottom 12-Column Bar (Scroll Hint + H1 Summary + Dual CTAs) */}
      <div className="dr-layout-grid items-end gap-y-6 mt-auto pt-12">
        {/* Col 1-2: Scroll Hint (Desktop only) */}
        <div
          ref={scrollHintRef}
          className="dr-desktop-only md:col-span-2 flex items-end gap-3 transition-[opacity,transform] duration-500 ease-[var(--ease-out-expo)]"
        >
          <span
            aria-hidden="true"
            className="block w-[2px] h-11 bg-[var(--color-contrast)] dr-scroll-line"
          />
          <span className="font-display uppercase text-[20px] leading-[1] tracking-tight text-[var(--color-secondary)]">
            SCROLL
            <br />
            TO EXPLORE
          </span>
        </div>

        {/* Col 3-6: Primary SEO H1 */}
        <div className="col-span-full md:col-start-3 md:col-span-4">
          <h1 className="dr-p-s text-[var(--color-secondary)] leading-[1.35]">
            <span className="sr-only">Santusht Kotai - </span>
            BACKEND &amp; DISTRIBUTED SYSTEMS
            <br />
            <span className="text-[var(--color-muted)]">INDORE, INDIA · </span>
            <a
              href="https://github.com/santusht06"
              target="_blank"
              rel="noopener noreferrer"
              className="dr-link dr-link--always text-[var(--color-secondary)] hover:text-[var(--color-contrast)] transition-colors"
            >
              GITHUB.COM/SANTUSHT06
            </a>
          </h1>
        </div>

        {/* Col 7-9: Resume CTA */}
        <div className="col-span-3 md:col-start-7 md:col-span-3 flex md:justify-end">
          <ActionPill
            to="/resume"
            label="RESUME"
            hoverLabel="VIEW CV"
            icon={<FiFileText />}
            className="w-full md:w-auto"
          />
        </div>

        {/* Col 10-12: Projects CTA */}
        <div className="col-span-3 md:col-start-10 md:col-span-3 flex md:justify-end">
          <ActionPill
            to="/work"
            label="PROJECTS"
            hoverLabel="EXPLORE WORK"
            icon={<FiArrowUpRight />}
            className="w-full md:w-auto"
          />
        </div>
      </div>
    </section>
  );
}
