import { useEffect, useRef } from "react";
import gsap from "gsap";
import { useReducedMotion } from "@/hooks/useReducedMotion";

/**
 * Minimal Lenis-style 40px coral-pink ring cursor (desktop hover pointers only).
 * Shrinks to scale(0.5) on interactive targets; skipped under reduced motion.
 */
export default function CustomCursor() {
  const cursorRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)").matches;
    if (!finePointer || !cursorRef.current) return;

    const el = cursorRef.current;
    gsap.set(el, { xPercent: -50, yPercent: -50, opacity: 0, scale: 1 });

    const xTo = gsap.quickTo(el, "x", { duration: 0.45, ease: "expo.out" });
    const yTo = gsap.quickTo(el, "y", { duration: 0.45, ease: "expo.out" });

    let isVisible = false;

    const onMove = (e) => {
      if (!isVisible) {
        isVisible = true;
        gsap.to(el, { opacity: 0.45, duration: 0.25, ease: "power2.out" });
      }
      xTo(e.clientX);
      yTo(e.clientY);

      const interactive = e.target?.closest?.(
        'a, button, input, textarea, select, label, [role="button"], [data-cursor="pointer"]'
      );
      if (interactive) {
        gsap.to(el, { scale: 0.5, opacity: 0.9, duration: 0.25, ease: "expo.out", overwrite: "auto" });
      } else {
        gsap.to(el, { scale: 1, opacity: 0.45, duration: 0.25, ease: "expo.out", overwrite: "auto" });
      }
    };

    const onLeave = () => {
      isVisible = false;
      gsap.to(el, { opacity: 0, duration: 0.2 });
    };

    window.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("mouseleave", onLeave);

    return () => {
      window.removeEventListener("pointermove", onMove);
      document.removeEventListener("mouseleave", onLeave);
    };
  }, [reducedMotion]);

  if (reducedMotion) return null;

  return (
    <div
      ref={cursorRef}
      aria-hidden="true"
      className="pointer-events-none fixed top-0 left-0 z-[999] size-10 rounded-full border-2 border-[var(--color-contrast)] opacity-0 [@media(hover:none)]:hidden"
    />
  );
}
