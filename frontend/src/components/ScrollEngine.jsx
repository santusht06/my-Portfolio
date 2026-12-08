import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import Lenis from "lenis";
import Snap from "lenis/snap";
import Tempus from "tempus";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";
import { advance } from "@react-three/fiber";
import { useSceneStore } from "@/store/sceneStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger, SplitText);

/**
 * Unified Tempus + Lenis + GSAP ScrollTrigger + R3F loop coordinator.
 * All three engines step off one deterministic Tempus rAF callback.
 * When prefers-reduced-motion: reduce is active, Lenis and Snap are omitted
 * so native browser scrolling runs cleanly without vestibular-triggering inertia.
 */
export default function ScrollEngine({ progressBarRef }) {
  const location = useLocation();
  const reducedMotion = useReducedMotion();
  const setLenis = useSceneStore((s) => s.setLenis);
  const setReducedMotion = useSceneStore((s) => s.setReducedMotion);
  const lenisRef = useRef(null);

  useEffect(() => {
    setReducedMotion(reducedMotion);
  }, [reducedMotion, setReducedMotion]);

  // Detach GSAP's internal ticker so Tempus drives GSAP, Lenis, and R3F in strict order
  useEffect(() => {
    gsap.ticker.remove(gsap.updateRoot);
    gsap.ticker.lagSmoothing(0);

    const removeGsap = Tempus.add(
      (state) => {
        gsap.updateRoot(state.time / 1000);
      },
      { order: 1, label: "gsap" }
    );

    const removeR3f = Tempus.add(
      (state) => {
        // R3F frameloop="never" expects timestamp in seconds for clock delta / <Float>
        advance(state.time / 1000);
      },
      { order: 2, label: "r3f" }
    );

    return () => {
      removeGsap?.();
      removeR3f?.();
      gsap.ticker.add(gsap.updateRoot);
    };
  }, []);

  // Instantiate Lenis + Snap on Tempus order 0 (unless reduced-motion is preferred)
  useEffect(() => {
    if (reducedMotion) {
      setLenis(null);
      lenisRef.current = null;

      const onNativeScroll = () => {
        const doc = document.documentElement;
        const max = Math.max(1, doc.scrollHeight - window.innerHeight);
        const y = window.scrollY || doc.scrollTop || 0;
        const progress = Math.min(1, Math.max(0, y / max));
        const store = useSceneStore.getState();
        store.scrollRef.scroll = y;
        store.scrollRef.progress = progress;
        store.scrollRef.velocity = 0;
        if (progressBarRef?.current) {
          progressBarRef.current.style.transform = `scaleX(${progress})`;
        }
        ScrollTrigger.update();
      };

      onNativeScroll();
      window.addEventListener("scroll", onNativeScroll, { passive: true });
      return () => window.removeEventListener("scroll", onNativeScroll);
    }

    const lenis = new Lenis({
      lerp: 0.125,
      smoothWheel: true,
      wheelMultiplier: 1,
      touchMultiplier: 1.5,
      autoRaf: false,
      anchors: true,
    });

    lenisRef.current = lenis;
    setLenis(lenis);

    const snap = new Snap(lenis, {
      type: "proximity",
      distanceThreshold: "50%",
      debounce: 250,
    });

    const handleScroll = (instance) => {
      const store = useSceneStore.getState();
      store.scrollRef.scroll = instance.scroll;
      store.scrollRef.progress = instance.progress || 0;
      store.scrollRef.velocity = instance.velocity || 0;

      if (progressBarRef?.current) {
        progressBarRef.current.style.transform = `scaleX(${instance.progress || 0})`;
      }

      ScrollTrigger.update();
    };

    lenis.on("scroll", handleScroll);

    const removeLenis = Tempus.add(
      (state) => {
        lenis.raf(state.time);
      },
      { order: 0, label: "lenis" }
    );

    const onResize = () => {
      lenis.resize();
      snap.resize();
      ScrollTrigger.refresh();
    };
    window.addEventListener("resize", onResize);

    return () => {
      removeLenis?.();
      window.removeEventListener("resize", onResize);
      lenis.off("scroll", handleScroll);
      snap.destroy();
      lenis.destroy();
      lenisRef.current = null;
      setLenis(null);
    };
  }, [reducedMotion, setLenis, progressBarRef]);

  // Reset scroll cleanly on route changes, honoring hash anchors (e.g. /#faq)
  useEffect(() => {
    const targetHash = location.hash;
    if (targetHash) {
      const el = document.querySelector(targetHash);
      if (el) {
        if (lenisRef.current) {
          lenisRef.current.scrollTo(el, { offset: -72, immediate: reducedMotion });
        } else {
          el.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth" });
        }
        return;
      }
    }

    if (lenisRef.current) {
      lenisRef.current.scrollTo(0, { immediate: true, force: true });
    }
    window.scrollTo({ top: 0, left: 0, behavior: "instant" });

    const store = useSceneStore.getState();
    store.scrollRef.scroll = 0;
    store.scrollRef.progress = 0;
    if (progressBarRef?.current) {
      progressBarRef.current.style.transform = "scaleX(0)";
    }

    // Recalculate Lenis bounds and ScrollTrigger positions after route DOM mounts
    const rafId = requestAnimationFrame(() => {
      lenisRef.current?.resize();
      ScrollTrigger.refresh();
    });
    return () => cancelAnimationFrame(rafId);
  }, [location.pathname, location.hash, reducedMotion, progressBarRef]);

  return null;
}
