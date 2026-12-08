import { useEffect, useRef } from "react";
import { FiFileText } from "react-icons/fi";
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
        {/* Staggered blackletter wordmark: odd letters ride high, even letters drop,
            echoing lenis.dev's interlocking L-E-N-I-S logotype. */}
        <div
          aria-hidden="true"
          className="dr-wordmark w-full flex justify-between select-none font-blackletter uppercase text-[var(--color-contrast)]"
        >
          {HERO_CHARS.map((ch, idx) => (
            <span key={idx} className="dr-wordmark__slot" data-low={idx % 2 === 1 || undefined}>
              <span
                className="dr-wordmark__char"
                style={{
                  transitionDelay: `${idx * 75}ms`,
                  transform: lettersVisible ? "translateY(0%)" : "translateY(105%)",
                }}
              >
                {ch}
              </span>
            </span>
          ))}
        </div>

        <div className="dr-layout-grid !px-0 mt-3 md:mt-5">
          <p className="col-start-2 col-span-5 md:col-start-6 md:col-span-7 dr-h3 text-right text-[var(--color-secondary)]">
            BACKENDS THAT SLAP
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
            BACKEND &amp; DISTRIBUTED SYSTEMS, BUILT DIFFERENT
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
        <div className="col-span-full md:col-start-7 md:col-span-3 flex dr-hero-cta" data-in={lettersVisible || undefined}>
          <ActionPill to="/resume" label="RESUME" icon={<FiFileText />} className="w-full" />
        </div>

        {/* Col 10-12: Contact CTA */}
        <div className="col-span-full md:col-start-10 md:col-span-3 flex dr-hero-cta" data-in={lettersVisible || undefined}>
          <ActionPill to="/contact" label="HIT ME UP" className="w-full" />
        </div>
      </div>
    </section>
  );
}
