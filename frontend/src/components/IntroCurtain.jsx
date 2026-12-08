import { useEffect, useState } from "react";
import { useSceneStore } from "@/store/sceneStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const INTRO_LETTERS = ["S", "A", "N", "T", "U", "S", "H", "T"];

/**
 * Desktop-only pink curtain preloader inspired by Lenis Intro.
 * Staggers geometric wordmark glyphs upward, then wipes smoothly offscreen
 * to reveal the dark WebGL Hero. Runs once per session and respects reduced motion.
 */
export default function IntroCurtain() {
  const reducedMotion = useReducedMotion();
  const introDone = useSceneStore((s) => s.introDone);
  const setIntroDone = useSceneStore((s) => s.setIntroDone);

  const [phase, setPhase] = useState(() => {
    if (typeof window === "undefined") return "done";
    if (window.innerWidth < 800) return "done";
    try {
      if (sessionStorage.getItem("sk_intro_seen") === "1") return "done";
    } catch {
      // Ignore storage access errors
    }
    return "entering";
  });

  useEffect(() => {
    if (reducedMotion || phase === "done") {
      setIntroDone(true);
      setPhase("done");
      return;
    }

    const t1 = setTimeout(() => setPhase("leaving"), 620);
    const t2 = setTimeout(() => {
      setPhase("done");
      setIntroDone(true);
      try {
        sessionStorage.setItem("sk_intro_seen", "1");
      } catch {
        // Ignore
      }
    }, 1320);

    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [reducedMotion, phase, setIntroDone]);

  if (introDone || phase === "done" || reducedMotion) return null;

  return (
    <div
      aria-hidden="true"
      className={`dr-desktop-only fixed inset-0 z-[990] flex items-center justify-center bg-[var(--color-contrast)] text-black pointer-events-none transition-transform duration-[700ms] ease-[var(--ease-out-expo)] ${
        phase === "leaving" ? "-translate-y-full" : "translate-y-0"
      }`}
    >
      <div
        className={`w-full px-[var(--safe)] flex items-center justify-between overflow-hidden transition-transform duration-[700ms] ease-[var(--ease-out-expo)] ${
          phase === "leaving" ? "translate-y-[32vh]" : "translate-y-0"
        }`}
      >
        {INTRO_LETTERS.map((ch, i) => (
          <span
            key={i}
            className="inline-block font-display uppercase leading-[0.86] text-[clamp(84px,13.5vw,210px)] tracking-tight select-none transition-transform duration-[650ms] ease-[var(--ease-out-expo)]"
            style={{
              transitionDelay: `${i * 42}ms`,
              transform: phase === "entering" ? "translateY(0%)" : "translateY(-10%)",
            }}
          >
            {ch}
          </span>
        ))}
      </div>
    </div>
  );
}
