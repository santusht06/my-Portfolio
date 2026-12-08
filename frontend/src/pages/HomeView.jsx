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
    const measureThresholds = () => {
      const getTop = (el) => (el ? el.getBoundingClientRect().top + window.scrollY : 0);
      const getBottom = (el) =>
        el ? el.getBoundingClientRect().bottom + window.scrollY : 0;

      const vh = window.innerHeight || 816;
      const whyStart = Math.max(200, getTop(philosophyRef.current) - vh * 0.25);
      const whyEnd = Math.max(whyStart + 400, getBottom(philosophyRef.current) - vh * 0.7);
      const cardsStart = Math.max(whyEnd + 200, getTop(showcaseRef.current) - vh * 0.2);
      const cardsEnd = Math.max(cardsStart + 400, getBottom(showcaseRef.current) - vh * 0.6);
      const portalEnd = Math.max(cardsEnd + 200, getTop(portalEndRef.current));
      const lightStart = Math.max(portalEnd + 100, getTop(lightStartRef.current));
      const manifesto = Math.max(lightStart + 100, getTop(manifestoRef.current) - vh * 0.2);
      const maxScroll = Math.max(
        manifesto + 600,
        document.documentElement.scrollHeight - vh
      );

      useSceneStore.getState().setThresholds({
        top: 0,
        whyStart,
        whyEnd,
        cardsStart,
        cardsEnd,
        portalEnd,
        lightStart,
        manifesto,
        end: maxScroll,
      });
    };

    const rafId = requestAnimationFrame(measureThresholds);
    const ro = new ResizeObserver(measureThresholds);
    ro.observe(document.body);
    window.addEventListener("resize", measureThresholds);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      window.removeEventListener("resize", measureThresholds);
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
