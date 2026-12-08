import React, { useEffect, useRef } from "react";
import SEOHead from "@/components/SEOHead";
import Footer from "@/components/Footer";
import HeroSection from "@/components/home/HeroSection";
import PhilosophySection from "@/components/home/PhilosophySection";
import SystemsShowcaseSection from "@/components/home/SystemsShowcaseSection";
import ZoomPortalSection from "@/components/home/ZoomPortalSection";
import ManifestoCardsSection from "@/components/home/ManifestoCardsSection";
import { useSceneStore } from "@/store/sceneStore";

/**
 * 6-Section Lenis-Inspired 3D Homepage:
 * 1. Hero (Dark, 100svh)
 * 2. Sticky 2-Col Engineering Narrative
 * 3. Parallax Intro + Horizontal Scroll-Pinned Systems Showcase
 * 4. Zoom-Portal Theme Inversion (#000000 -> #efefef)
 * 5. Light Manifesto + 7 Pinned Diagonal Cards + #faq
 * 6. Full-Viewport Typographic Footer
 *
 * Dynamically measures DOM offsets into Zustand so the 9 WebGL 3D keyframes
 * remain synchronized across all viewport sizes.
 */
export default function HomeView() {
  const philosophyRef = useRef(null);
  const showcaseRef = useRef(null);
  const zoomRef = useRef(null);
  const portalEndRef = useRef(null);
  const lightStartRef = useRef(null);
  const manifestoRef = useRef(null);
  const cardsTrackRef = useRef(null);

  useEffect(() => {
    // Same ten thresholds lenis.dev registers (website/pages/home), mapped onto
    // our sections, so its original arm keyframes line up 1:1.
    const measureThresholds = () => {
      const rect = (el) => {
        if (!el) return { top: 0, height: 0 };
        const r = el.getBoundingClientRect();
        return { top: r.top + window.scrollY, height: r.height };
      };
      const vh = window.innerHeight || 816;
      const why = rect(philosophyRef.current);
      const cards = rect(showcaseRef.current);
      const white = rect(manifestoRef.current?.closest("section") ?? manifestoRef.current);
      const features = rect(cardsTrackRef.current);
      const inUse = rect(document.getElementById("faq") ?? document.querySelector("footer"));
      const limit = document.documentElement.scrollHeight - vh;

      // Keep them strictly increasing so the rig never divides by zero.
      const raw = [
        0,
        why.top - vh / 2,
        why.top - vh / 2 + why.height,
        cards.top - vh / 2,
        cards.top - vh / 2 + cards.height,
        cards.top - vh / 2 + cards.height + vh,
        white.top - vh,
        features.top,
        inUse.top,
        limit,
      ];
      for (let i = 1; i < raw.length; i++) raw[i] = Math.max(raw[i], raw[i - 1] + 1);
      const [top, whyStart, whyEnd, cardsStart, cardsEnd, redEnd, lightStart, featuresTop, inUseTop, end] = raw;

      useSceneStore.getState().setThresholds({
        top,
        whyStart,
        whyEnd,
        cardsStart,
        cardsEnd,
        redEnd,
        lightStart,
        features: featuresTop,
        inUse: inUseTop,
        end,
      });
    };

    const rafId = requestAnimationFrame(measureThresholds);
    const ro = new ResizeObserver(measureThresholds);
    ro.observe(document.body);
    window.addEventListener("resize", measureThresholds);
    // Late layout shifts (webfonts, lazy images) move every section: re-measure.
    window.addEventListener("load", measureThresholds);
    document.fonts?.ready.then(measureThresholds);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", measureThresholds);
      window.removeEventListener("load", measureThresholds);
    };
  }, []);

  return (
    <div className="relative w-full">
      <SEOHead canonical="/" />

      <HeroSection />
      <PhilosophySection sectionRef={philosophyRef} />
      <SystemsShowcaseSection sectionRef={showcaseRef} />
      <ZoomPortalSection
        sectionRef={zoomRef}
        portalEndRef={portalEndRef}
        lightStartRef={lightStartRef}
      />
      <ManifestoCardsSection
        manifestoRef={manifestoRef}
        cardsTrackRef={cardsTrackRef}
      />
      <Footer fullViewport />
    </div>
  );
}
