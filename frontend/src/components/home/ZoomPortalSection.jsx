import React, { useEffect, useRef } from "react";
import Tempus from "tempus";
import { useSceneStore } from "@/store/sceneStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const clamp01 = (v) => Math.max(0, Math.min(1, v));
const mapRange = (a, b, v) => (b === a ? 0 : (v - a) / (b - a));

/**
 * Section 4 — the "ENTER" zoom portal, rebuilt on lenis.dev's own maths
 * (MIT, darkroomengineering/lenis @ website/pages/home: `.solution`).
 *
 *   progress  = scroll from (top + 0.5vh) to (bottom - 1vh)
 *   progress1 = progress / 0.6        → stage zooms ×4, top lines lift away,
 *                                       "ENTER SANTUSHT" grows into one glyph stem
 *   progress2 = (progress - 0.545) / 0.455 → white column widens to fill the screen
 *   progress2 === 1                   → page flips to the light theme
 *
 * Lenis zooms into the "I" of LENIS. SANTUSHT has no I, so we zoom into the
 * stem of its central T: the glyph is measured at rest, the scale origin is
 * pinned to the stem, and the stem is driven to the viewport centre until it
 * is exactly as wide as the white column the wipe starts from.
 */
const STEM_COLUMN = 0.26; // final stem width as a fraction of viewport width

export default function ZoomPortalSection({ sectionRef, portalEndRef, lightStartRef }) {
  const innerRef = useRef(null);
  const stageRef = useRef(null);
  const firstRef = useRef(null);
  const enterRef = useRef(null);
  const stemRef = useRef(null);
  const curtainRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    const section = sectionRef?.current;
    if (!section) return;

    if (reducedMotion) {
      const obs = new IntersectionObserver(
        ([entry]) => entry.isIntersecting && useSceneStore.getState().setTheme("light"),
        { threshold: 0.4 }
      );
      obs.observe(section);
      return () => obs.disconnect();
    }

    // Geometry measured at rest (no transforms applied), refreshed on resize.
    const geo = { top: 0, height: 1, vw: 1, vh: 1, origin: [0, 0], center: [0, 0], sMax: 20 };
    const measure = () => {
      const enter = enterRef.current;
      const stem = stemRef.current;
      if (!enter || !stem) return;
      const prev = enter.style.transform;
      enter.style.transform = "none";
      const er = enter.getBoundingClientRect();
      const tr = stem.getBoundingClientRect();
      // Relative to the sticky stage, which fills the viewport once pinned.
      const ir = innerRef.current?.getBoundingClientRect() ?? { left: 0, top: 0 };
      enter.style.transform = prev;

      geo.top = section.getBoundingClientRect().top + window.scrollY;
      geo.height = section.offsetHeight;
      geo.vw = window.innerWidth;
      geo.vh = window.innerHeight;
      // Stem of a T: horizontally centred in its box, vertically we pin low on
      // the stem's middle so it spans the full height and the crossbar leaves the top.
      geo.origin = [tr.left - er.left + tr.width / 2, tr.top - er.top + tr.height * 0.55];
      geo.center = [er.left - ir.left + geo.origin[0], er.top - ir.top + geo.origin[1]];
      const fontSize = parseFloat(getComputedStyle(stem).fontSize) || 40;
      const stemWidth = fontSize * 0.19; // Panchang 700 vertical stem ≈ 0.19em
      geo.sMax = (geo.vw * STEM_COLUMN) / stemWidth;
      enter.style.transformOrigin = `${geo.origin[0]}px ${geo.origin[1]}px`;
    };

    let last = -1;
    const update = () => {
      const scroll = useSceneStore.getState().scrollRef.scroll || window.scrollY;
      if (scroll === last) return;
      last = scroll;

      const start = geo.top + geo.vh * 0.5;
      const end = geo.top + geo.height - geo.vh;
      const progress = clamp01(mapRange(start, end, scroll));
      const p1 = clamp01(progress / 0.6);
      const p2 = clamp01(mapRange(0.545, 1, progress));

      if (stageRef.current) stageRef.current.style.transform = `scale(${1 + p1 * 3})`;
      if (firstRef.current) firstRef.current.style.transform = `translateY(${-p1 * 100}%)`;

      if (enterRef.current) {
        // Ease in so the word reads at a legible size before the dive.
        const s = Math.max(0.0001, Math.pow(p1, 2.2) * geo.sMax + p1 * 0.9);
        const tx = (geo.vw / 2 - geo.center[0]) * p1;
        const ty = (geo.vh / 2 - geo.center[1]) * p1;
        enterRef.current.style.transform = `translate3d(${tx}px, ${ty}px, 0) scale(${s})`;
        enterRef.current.style.opacity = `${clamp01(p1 * 2)}`;
        // Grey → chalk white, fully #efefef before it becomes the column
        const c = Math.round(90 + 149 * clamp01(p1 / 0.8));
        enterRef.current.style.color = `rgb(${c}, ${c}, ${c})`;
      }

      if (curtainRef.current) {
        curtainRef.current.style.transform = `translateX(-50%) scaleX(${Math.max(STEM_COLUMN * 0.9 * (p1 >= 1 ? 1 : 0), p2)})`;
      }
      if (innerRef.current) {
        innerRef.current.style.backgroundColor = progress >= 1 ? "#efefef" : "";
      }

      const store = useSceneStore.getState();
      const next = p2 >= 1 ? "light" : "dark";
      if (store.theme !== next) store.setTheme(next);
    };

    measure();
    document.fonts?.ready.then(() => {
      measure();
      last = -1;
    });
    const onResize = () => {
      measure();
      last = -1;
    };
    window.addEventListener("resize", onResize);
    const remove = Tempus.add(update, { order: 3, label: "zoom-portal" });

    return () => {
      remove?.();
      window.removeEventListener("resize", onResize);
    };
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
          <p className="dr-h3 text-[var(--color-contrast)]">BUILDING SYSTEMS THAT SCALE</p>
          <p className="dr-h1 text-black">WHILE YOU SLEEP</p>
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      aria-label="Zoom Portal Transition"
      className="relative w-full h-[500svh] md:h-[1000vh] text-[#efefef]"
    >
      {/* Markers measured by HomeView for the arm's keyframes */}
      <div ref={portalEndRef} aria-hidden="true" className="pointer-events-none absolute top-[48%] left-0 h-px w-px" />
      <div ref={lightStartRef} aria-hidden="true" className="pointer-events-none absolute bottom-[4%] left-0 h-px w-px" />

      <div ref={innerRef} className="sticky top-0 h-[100svh] w-full overflow-hidden">
        {/* Zooming stage: the two headline blocks */}
        <div
          ref={stageRef}
          className="relative h-full w-full flex flex-col justify-between px-[var(--safe)] pt-[calc(var(--header-height)+16px)] pb-[4vh] will-change-transform"
        >
          <h2 ref={firstRef} className="dr-vh-h1 will-change-transform">
            BUILDING SYSTEMS
            <br />
            <span className="text-[var(--color-contrast)]">THAT SCALE</span>
          </h2>
          <h2 className="dr-vh-h1 text-right">WHILE YOU SLEEP</h2>
        </div>

        {/* "ENTER SANTUSHT": centred at rest, dives into the stem of the middle T */}
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center">
          <p
            ref={enterRef}
            className="dr-vh-h3 text-center"
            style={{ opacity: 0, transform: "scale(0.0001)", color: "rgb(90,90,90)" }}
          >
            ENTER
            <br />
            SAN<span ref={stemRef}>T</span>USHT
          </p>
        </div>

        {/* White column → full-screen wipe */}
        <div
          ref={curtainRef}
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-1/2 w-full bg-[#efefef] will-change-transform"
          style={{ transform: "translateX(-50%) scaleX(0)" }}
        />
      </div>
    </section>
  );
}
