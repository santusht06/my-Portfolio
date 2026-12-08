import { useEffect, useRef, useState } from "react";
import { useLocation } from "react-router-dom";
import { useSceneStore } from "@/store/sceneStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const INTRO_LETTERS = ["S", "A", "N", "T", "U", "S", "H", "T"];

// lenis.dev intro timings (components/intro/intro.module.scss)
const LOAD_DELAY = 1000; // pink screen holds, then glyphs rise
const INTRO_IN = 1500; // glyph rise, also the delay before the curtain lifts
const INTRO_OUT = 1500; // curtain lift
const STAGGER = 75; // per-glyph delay

const shouldPlay = (pathname, reducedMotion) =>
  typeof window !== "undefined" &&
  pathname === "/" &&
  window.innerWidth >= 800 &&
  !reducedMotion;

/**
 * Port of lenis.dev's <Intro />, homepage + desktop only, on every load:
 *
 *  1. A full-screen pink panel holds for 1s, then the black wordmark's glyphs
 *     rise into place one after another (1500ms, 75ms stagger).
 *  2. The panel then slides up while its content slides down by the same
 *     distance, so the black wordmark stays put. The pink hero wordmark is
 *     already sitting underneath at the same spot, so the logo appears to
 *     switch from black-on-pink to pink-on-black as the edge passes.
 *  3. Scrolling stays locked until the panel has left.
 *
 * The panel mirrors the hero's layout (padding, grid and wordmark classes) so
 * the two wordmarks overlay exactly.
 */
export default function IntroCurtain() {
  const { pathname } = useLocation();
  const reducedMotion = useReducedMotion();
  const setIntroDone = useSceneStore((s) => s.setIntroDone);
  const lenis = useSceneStore((s) => s.lenis);

  const [play] = useState(() => shouldPlay(pathname, reducedMotion));
  const [loaded, setLoaded] = useState(false);
  const [gone, setGone] = useState(!play);
  const finished = useRef(false);

  // Boot cover from index.html: our panel now covers the screen, drop it.
  useEffect(() => {
    document.documentElement.classList.remove("intro-boot");
    if (!play) setIntroDone(true);
  }, [play, setIntroDone]);

  useEffect(() => {
    if (!play) return;
    const t = setTimeout(() => {
      setLoaded(true);
      // The hero wordmark animates in underneath while the panel still covers it.
      setIntroDone(true);
    }, LOAD_DELAY);
    return () => clearTimeout(t);
  }, [play, setIntroDone]);

  // Lock scrolling at the top until the panel has gone (lenis.dev stops Lenis).
  useEffect(() => {
    if (!play || !lenis) return;
    if (gone) {
      lenis.start();
      return;
    }
    lenis.scrollTo(0, { immediate: true, force: true });
    const t = setTimeout(() => lenis.stop(), 0);
    return () => clearTimeout(t);
  }, [play, lenis, gone]);

  const finish = () => {
    if (finished.current) return;
    finished.current = true;
    setGone(true);
  };

  // Safety net in case transitionend never fires (e.g. background tab).
  useEffect(() => {
    if (!play || !loaded) return;
    const t = setTimeout(finish, INTRO_IN + INTRO_OUT + 300);
    return () => clearTimeout(t);
  }, [play, loaded]);

  if (gone) return null;

  return (
    <div
      aria-hidden="true"
      className="dr-intro"
      data-out={loaded || undefined}
      onTransitionEnd={(e) => {
        if (e.target === e.currentTarget && e.propertyName === "transform") finish();
      }}
    >
      <div className="dr-intro__inner" data-out={loaded || undefined}>
        {/* Same structure and spacing as HeroSection's wordmark block */}
        <div className="pt-[calc(var(--header-height)+18px)]">
          <div className="dr-layout-block pt-2 md:pt-4">
            <div className="dr-wordmark w-full flex justify-between select-none font-blackletter uppercase text-black">
              {INTRO_LETTERS.map((ch, i) => (
                <span key={i} className="dr-wordmark__slot dr-intro__slot" data-low={i % 2 === 1 || undefined}>
                  <span
                    className="dr-intro__char"
                    data-show={loaded || undefined}
                    style={{ "--index": i + 1, transitionDelay: loaded ? `${(i + 1) * STAGGER}ms` : undefined }}
                  >
                    {ch}
                  </span>
                </span>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
