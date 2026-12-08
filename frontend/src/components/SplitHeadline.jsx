import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Masked line-by-line typography reveal inspired by Lenis SplitText sections.
 * Waits for web fonts (`document.fonts.ready`), wraps lines in overflow-hidden
 * containers, and animates translateY(105% -> 0%) on viewport intersection.
 */
export default function SplitHeadline({
  children,
  as = "h2",
  className = "",
  stagger = 0.16,
  duration = 1.1,
  immediate = false,
  ...rest
}) {
  const elRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const el = elRef.current;
    if (!el || reducedMotion) return;

    let splitInstance = null;
    let ctx = null;
    let cancelled = false;

    const run = async () => {
      try {
        if (document.fonts?.ready) {
          await document.fonts.ready;
        }
      } catch {
        // Proceed if fonts API rejects
      }
      if (cancelled || !elRef.current) return;

      ctx = gsap.context(() => {
        splitInstance = SplitText.create(elRef.current, {
          type: "lines",
          linesClass: "dr-split-line",
          mask: "lines",
        });

        const animProps = {
          yPercent: 0,
          duration,
          stagger,
          ease: "expo.out",
        };

        gsap.set(splitInstance.lines, { yPercent: 105 });

        if (immediate) {
          gsap.to(splitInstance.lines, { ...animProps, delay: 0.15 });
        } else {
          gsap.to(splitInstance.lines, {
            ...animProps,
            scrollTrigger: {
              trigger: elRef.current,
              start: "top 86%",
              once: true,
            },
          });
        }
      }, elRef);
    };

    run();

    return () => {
      cancelled = true;
      ctx?.revert();
      splitInstance?.revert();
    };
  }, [reducedMotion, stagger, duration, immediate]);

  return React.createElement(as, { ref: elRef, className, ...rest }, children);
}
