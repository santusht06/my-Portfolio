import React, { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useSceneStore } from "@/store/sceneStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

function clamp(min, val, max) {
  return Math.max(min, Math.min(val, max));
}

function mapRange(inMin, inMax, value, outMin, outMax) {
  if (inMax === inMin) return outMin;
  return outMin + ((value - inMin) * (outMax - outMin)) / (inMax - inMin);
}

/**
 * Section 4: Zoom-Portal Theme Inversion (`#000000` -> `#efefef`).
 * Scrubs stage zoom + split text separation, scales center "ENTER SANTUSHT",
 * and floods the viewport via a horizontal center wipe curtain.
 */
export default function ZoomPortalSection({ sectionRef, portalEndRef, lightStartRef }) {
  const stageRef = useRef(null);
  const topTitleRef = useRef(null);
  const bottomTitleRef = useRef(null);
  const centerTitleRef = useRef(null);
  const curtainRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const container = sectionRef?.current;
    if (!container) return;

    if (reducedMotion) {
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            useSceneStore.getState().setTheme("light");
          }
        },
        { threshold: 0.4 }
      );
      obs.observe(container);
      return () => obs.disconnect();
    }

    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: container,
        start: "top top",
        end: "bottom bottom",
        scrub: true,
        onUpdate: (self) => {
          const p = self.progress;
          const p1 = clamp(0, mapRange(0, 0.58, p, 0, 1), 1);
          const p2 = clamp(0, mapRange(0.54, 0.96, p, 0, 1), 1);

          if (stageRef.current) {
            stageRef.current.style.transform = `scale(${1 + p1 * 2.4})`;
          }
          if (topTitleRef.current) {
            topTitleRef.current.style.transform = `translateY(${-p1 * 125}%)`;
          }
          if (bottomTitleRef.current) {
            bottomTitleRef.current.style.transform = `translateY(${p1 * 125}%)`;
          }
          if (centerTitleRef.current) {
            const centerScale = 0.25 + p1 * 5.2;
            const centerOpacity = clamp(0, p1 * 2.2, 1);
            centerTitleRef.current.style.transform = `translate(-50%, -50%) scale(${centerScale})`;
            centerTitleRef.current.style.opacity = `${centerOpacity}`;
          }
          if (curtainRef.current) {
            curtainRef.current.style.transform = `translateX(-50%) scaleX(${p2})`;
          }

          const currentTheme = useSceneStore.getState().theme;
          if (p2 >= 0.95 && currentTheme !== "light") {
            useSceneStore.getState().setTheme("light");
          } else if (p2 < 0.88 && currentTheme !== "dark") {
            useSceneStore.getState().setTheme("dark");
          }
        },
      });
    }, container);

    return () => ctx.revert();
  }, [sectionRef, reducedMotion]);

  if (reducedMotion) {
    return (
      <section
        ref={sectionRef}
        aria-label="Transition to Engineering Principles"
        className="relative w-full py-24 bg-[#efefef] text-black"
      >
        <div ref={portalEndRef} />
        <div ref={lightStartRef} />
        <div className="dr-layout-block text-center space-y-4">
          <p className="dr-h3 text-[var(--color-contrast)]">BUILDING SYSTEMS THAT</p>
          <p className="dr-h1 text-black">RUN SILENTLY</p>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Zoom Portal Transition"
      className="relative w-full h-[260svh] md:h-[420svh]"
    >
      {/* Hidden threshold markers measured for 3D keyframe synchronization */}
      <div
        ref={portalEndRef}
        aria-hidden="true"
        className="pointer-events-none absolute top-[55%] left-0 h-px w-px"
      />
      <div
        ref={lightStartRef}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-[12%] left-0 h-px w-px"
      />

      <div className="sticky top-0 h-[100svh] w-full overflow-hidden flex flex-col justify-between px-[var(--safe)] py-[calc(var(--header-height)+24px)]">
        {/* Horizontal white wipe curtain flooding from center */}
        <div
          ref={curtainRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 w-[105vw] bg-[#efefef] origin-center z-20 will-change-transform"
          style={{ transform: "translateX(-50%) scaleX(0)" }}
        />

        {/* Scaling typography stage */}
        <div
          ref={stageRef}
          className="relative z-10 w-full h-full flex flex-col justify-between will-change-transform"
        >
          <div ref={topTitleRef} className="will-change-transform">
            <h2 className="dr-vh-h2 text-[var(--color-contrast)]">
              BUILDING
              <br />
              SYSTEMS THAT
            </h2>
          </div>

          <div
            ref={centerTitleRef}
            className="pointer-events-none absolute top-1/2 left-1/2 text-center w-[90vw] md:w-auto md:whitespace-nowrap will-change-transform"
            style={{ transform: "translate(-50%, -50%) scale(0.25)", opacity: 0 }}
          >
            <p className="dr-vh-h3 text-[var(--color-secondary)]">
              ENTER
              <br />
              SANTUSHT
            </p>
          </div>

          <div ref={bottomTitleRef} className="self-end text-right will-change-transform">
            <h2 className="dr-vh-h2 text-[var(--color-secondary)]">RUN SILENTLY</h2>
          </div>
        </div>
      </div>
    </section>
  );
}
