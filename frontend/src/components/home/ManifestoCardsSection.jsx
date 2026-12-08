import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import Tempus from "tempus";
import { FiPlus, FiMinus } from "react-icons/fi";
import { curatedQuotes, faqData } from "@/data/portfolioData";
import { useSceneStore } from "@/store/sceneStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";

const STACK_CARDS = [
  { label: "FastAPI & async Python", to: "/resume" },
  { label: "TypeScript & Cloudflare Workers", to: "/resume" },
  { label: "Postgres indexing & Redis streams", to: "/blog/why-i-didnt-use-kafka" },
  { label: "Non-root Docker & Kubernetes", to: "/blog/docker-sandbox-code-execution" },
  { label: "AWS & GitHub Actions CI/CD", to: "/resume" },
  { label: "OAuth 2.0, JWT & RBAC", to: "/blog/fastapi-production-patterns" },
  {
    label: (
      <>
        LeetCode Knight <br /> (top 1.2%)
      </>
    ),
    key: "leetcode",
    to: "/blog/leetcode-knight-systematic-dsa",
  },
];

/**
 * lenis.dev <Card />: a 4-column square (343 design-px on mobile), 24px padding,
 * 1px solid border in the text colour, 80% chalk fill with a 5px backdrop blur.
 * Number in .h2 Anton pink, label in .h4 Panchang. Linked cards lift 8px and
 * turn their border pink on hover.
 */
function FeatureCard({ number, text, to }) {
  const card = (
    <div
      className={`dr-feature-card${to ? " dr-feature-card--link" : ""}`}
      style={{ backgroundColor: "rgba(239, 239, 239, 0.8)" }}
    >
      <p className="dr-h2 text-[var(--color-contrast)]">{String(number).padStart(2, "0")}</p>
      <p className="dr-h4">{text}</p>
    </div>
  );
  return to ? (
    <Link to={to} style={{ display: "contents" }}>
      {card}
    </Link>
  ) : (
    card
  );
}

/** lenis.dev's line reveal: each line rises out of a mask, 200ms apart, once fully in view. */
function LineReveal({ lines }) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const io = new IntersectionObserver(
      ([entry]) => entry.isIntersecting && setVisible(true),
      { threshold: 1 }
    );
    io.observe(el);
    return () => io.disconnect();
  }, []);
  return (
    <span ref={ref} className="dr-lines" data-visible={visible || undefined}>
      {lines.map((line, i) => (
        <span key={i} className="dr-lines__mask" style={{ "--i": i }}>
          <span className="dr-lines__line">{line}</span>
        </span>
      ))}
    </span>
  );
}

/**
 * Section 5 (Light Theme `#efefef` via transparent canvas backdrop):
 * Background remains transparent so the 3D Pointing Arm sculpture on the fixed
 * z-0 WebGL canvas remains visible behind both Manifesto copy and translucent cards.
 */
export default function ManifestoCardsSection({ manifestoRef, cardsTrackRef }) {
  const reducedMotion = useReducedMotion();
  const [current, setCurrent] = useState(0);
  const [openFaq, setOpenFaq] = useState(0);
  const featuresRef = useRef(null);
  const [quote] = useState(() => curatedQuotes[0]);

  // lenis.dev FeatureCards: progress runs from (top - 2vh) to (bottom - vh);
  // floor(progress * (count + 1)) cards are shown.
  useEffect(() => {
    if (reducedMotion) {
      setCurrent(STACK_CARDS.length);
      return;
    }
    let last = -1;
    const update = () => {
      const el = featuresRef.current;
      if (!el) return;
      const vh = window.innerHeight;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const end = top + el.offsetHeight - vh;
      const start = top - 2 * vh;
      const scroll = useSceneStore.getState().scrollRef.scroll || window.scrollY;
      const progress = Math.min(1, Math.max(0, (scroll - start) / (end - start || 1)));
      const next = Math.floor(progress * (STACK_CARDS.length + 1));
      if (next !== last) {
        last = next;
        setCurrent(next);
      }
    };
    update();
    const remove = Tempus.add(update, { order: 3, label: "feature-cards" });
    return () => remove?.();
  }, [reducedMotion]);

  return (
    <section
      aria-label="Engineering Manifesto and Core Stack"
      className="relative w-full bg-transparent text-black"
    >
      {/* lenis.dev: a 150px chalk-to-transparent fade at the top of the white
          section, so the hand rises out of the portal's white panel softly
          instead of being cut by a hard edge. */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 z-10 h-[calc(150*var(--px))] bg-[linear-gradient(#efefef,rgba(239,239,239,0))]"
      />
      {/* Part A: Editorial Engineering Manifesto */}
      <div ref={manifestoRef} className="dr-layout-block pt-16 md:pt-28 mb-24 md:mb-48">
        <p className="dr-p-l text-black max-w-[26ch]">
          Fast APIs, locked-down{" "}
          <Link
            to="/blog/docker-sandbox-code-execution"
            className="dr-link dr-link--always px-1.5 rounded-[4px] bg-[var(--color-contrast)]/45 text-black hover:bg-[var(--color-contrast)] transition-colors"
          >
            containers
          </Link>{" "}
          and{" "}
          <Link
            to="/blog"
            className="dr-link dr-link--always px-1.5 rounded-[4px] bg-[var(--color-contrast)]/45 text-black hover:bg-[var(--color-contrast)] transition-colors"
          >
            distributed systems
          </Link>{" "}
          in Python, TypeScript, Redis and AWS. Reliability is the whole vibe.
        </p>

        <p className="dr-p text-black mt-8 md:mt-14 max-w-[52ch]">
          Hiring for a team that actually ships?{" "}
          <Link
            to="/resume"
            className="dr-link dr-link--always font-bold text-black hover:text-[var(--color-contrast)] transition-colors"
          >
            Peep the résumé
          </Link>{" "}
          or{" "}
          <Link
            to="/contact"
            className="dr-link dr-link--always font-bold text-black hover:text-[var(--color-contrast)] transition-colors"
          >
            slide into my inbox
          </Link>
          . I reply fast.
        </p>
      </div>

      {/* Part B: lenis.dev FeatureCards, 1:1 */}
      <div
        ref={(node) => {
          featuresRef.current = node;
          if (cardsTrackRef) cardsTrackRef.current = node;
        }}
        className="dr-features"
      >
        <div className="dr-features__sticky">
          <aside className="dr-features__title">
            <p className="dr-h3">
              <LineReveal
                lines={["WHAT I’M", <span key="g" className="text-[var(--color-grey)]">ACTUALLY GOOD AT</span>]}
              />
            </p>
          </aside>
          <div className="relative" style={{ "--count": STACK_CARDS.length }}>
            {STACK_CARDS.map((card, i) => (
              <div
                key={card.key ?? card.label}
                className="dr-features__slot"
                data-hidden={i > current - 1 || undefined}
                style={{ "--i": i }}
              >
                <FeatureCard number={i + 1} text={card.label} to={card.to} />
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Part C: Architectural FAQ & Quote Epigraph */}
      <div
        id="faq"
        className="dr-layout-block py-20 md:py-28 border-t border-black/15 scroll-mt-20 bg-[#efefef]/90"
      >
        <div className="dr-layout-grid !px-0 gap-y-12 items-start">
          <div className="col-span-full md:col-span-4 space-y-6">
            <h2 className="dr-h3 text-black">ASK ME ANYTHING</h2>
            <p className="dr-p-r text-black max-w-[38ch]">
              The stuff recruiters usually DM me about, answered up front so we can skip the
              small talk.
            </p>
            <blockquote className="pt-6 border-t border-black/15 space-y-2">
              <p className="font-mono text-xs md:text-sm text-black italic leading-relaxed">
                "{quote.text}"
              </p>
              <footer className="dr-p-xs text-black">{quote.author}</footer>
            </blockquote>
          </div>

          <div className="col-span-full md:col-start-6 md:col-span-7 divide-y divide-black/15 border-y border-black/15">
            {faqData.map((item, idx) => {
              const isOpen = openFaq === idx;
              return (
                <div key={idx} className="py-5">
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    onClick={() => setOpenFaq(isOpen ? -1 : idx)}
                    className="w-full flex items-start justify-between gap-4 text-left cursor-pointer group"
                  >
                    <span className="dr-p font-semibold text-black group-hover:text-[var(--color-contrast)] transition-colors">
                      {item.question}
                    </span>
                    <span
                      aria-hidden="true"
                      className="size-7 shrink-0 rounded-full border border-black/25 flex items-center justify-center text-black mt-0.5 group-hover:border-black transition-colors"
                    >
                      {isOpen ? <FiMinus className="text-xs" /> : <FiPlus className="text-xs" />}
                    </span>
                  </button>

                  <div
                    className="grid transition-[grid-template-rows] duration-300 ease-[var(--ease-out-expo)]"
                    style={{ gridTemplateRows: isOpen ? "1fr" : "0fr" }}
                  >
                    <div className="overflow-hidden">
                      <p className="dr-p-r text-black pt-3 pr-8 max-w-[65ch]">
                        {item.answer}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
