import React, { useEffect, useRef, useState } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FiPlus, FiMinus, FiArrowUpRight } from "react-icons/fi";
import SplitHeadline from "@/components/SplitHeadline";
import { curatedQuotes, faqData } from "@/data/portfolioData";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const STACK_CARDS = [
  { num: "01", label: "FastAPI & Async Python Microservices", to: "/work" },
  { num: "02", label: "TypeScript, React & Cloudflare Workers", to: "/work" },
  { num: "03", label: "PostgreSQL Indexing & Redis Streams", to: "/blog/why-i-didnt-use-kafka" },
  { num: "04", label: "Non-Root Docker & Kubernetes Sandboxes", to: "/blog/docker-sandbox-code-execution" },
  { num: "05", label: "AWS EC2, S3, ECS & GitHub Actions CI/CD", to: "/work" },
  { num: "06", label: "OAuth 2.0, JWT, RBAC & OWASP Top 10", to: "/blog/fastapi-production-patterns" },
  { num: "07", label: "LeetCode Knight · Top 1.2% Problem Solver", to: "/blog/leetcode-knight-systematic-dsa" },
];

function FrostedCard({ card, index, isVisible, isDesktop, reducedMotion }) {
  // Desktop diagonal offsets strictly fitted inside 100svh - headerHeight - 32px
  // Card width 270px + ~181px horizontal step keeps left 165px title strip uncovered on all 7 cards
  const desktopStyle = isDesktop
    ? {
        top: `calc(((100svh - var(--header-height) - 276px - 40px) / 6) * ${index})`,
        left: `calc(((100vw - 276px - (2 * var(--safe))) / 6) * ${index})`,
      }
    : undefined;

  const hiddenTransform = reducedMotion
    ? "translate3d(0,0,0)"
    : isDesktop
    ? "translate3d(80px, 80px, 0)"
    : "translate3d(0, 24px, 0)";

  const inner = (
    <div
      className="w-full md:w-[260px] lg:w-[270px] xl:w-[276px] min-h-[168px] md:min-h-0 md:aspect-square p-5 flex flex-col justify-between border border-black bg-[rgba(239,239,239,0.74)] backdrop-blur-[8px] text-black transition-[transform,opacity,border-color,background-color] duration-700 ease-[var(--ease-out-expo)] hover:-translate-y-2 hover:bg-[rgba(239,239,239,0.94)] hover:border-[var(--color-contrast)]"
      style={{
        opacity: isVisible ? 1 : 0,
        transform: isVisible ? "translate3d(0,0,0)" : hiddenTransform,
      }}
    >
      <div className="space-y-2.5 md:max-w-[160px]">
        <div className="flex items-start justify-between gap-2">
          <span className="font-display uppercase text-[48px] md:text-[56px] leading-[0.86] text-[var(--color-contrast)] block">
            {card.num}
          </span>
          <FiArrowUpRight className="text-black/45 text-sm shrink-0 mt-1" />
        </div>
        <h3 className="font-wide uppercase font-bold text-[14px] md:text-[13px] lg:text-[14px] leading-[1.18] text-black text-balance">
          {card.label}
        </h3>
      </div>

      <span className="font-mono text-[10px] uppercase tracking-wider text-black/55">
        EXPLORE →
      </span>
    </div>
  );

  return (
    <div
      className="w-full md:w-auto md:absolute transition-all duration-300 hover:z-30"
      style={desktopStyle}
    >
      {card.to ? (
        <Link
          to={card.to}
          className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-black"
        >
          {inner}
        </Link>
      ) : (
        inner
      )}
    </div>
  );
}

/**
 * Section 5 (Light Theme `#efefef` via transparent canvas backdrop):
 * Background remains transparent so the 3D Pointing Arm sculpture on the fixed
 * z-0 WebGL canvas remains visible behind both Manifesto copy and translucent cards.
 */
export default function ManifestoCardsSection({ manifestoRef, cardsTrackRef }) {
  const reducedMotion = useReducedMotion();
  const [isDesktop, setIsDesktop] = useState(() =>
    typeof window !== "undefined" ? window.innerWidth >= 800 : true
  );
  const [visibleCount, setVisibleCount] = useState(reducedMotion ? 7 : 1);
  const [openFaq, setOpenFaq] = useState(0);
  const pinRef = useRef(null);
  const [quote] = useState(() => curatedQuotes[0]);

  useEffect(() => {
    if (typeof window === "undefined") return;
    const mql = window.matchMedia("(min-width: 800px)");
    const onChange = () => setIsDesktop(mql.matches);
    onChange();
    mql.addEventListener("change", onChange);
    return () => mql.removeEventListener("change", onChange);
  }, []);

  useEffect(() => {
    if (reducedMotion || !isDesktop) {
      setVisibleCount(7);
      return;
    }

    if (!pinRef.current) return;
    const st = ScrollTrigger.create({
      trigger: pinRef.current,
      start: "top top",
      end: "bottom bottom",
      scrub: true,
      onUpdate: (self) => {
        const nextCount = Math.min(7, Math.max(1, Math.floor(self.progress * 7.8) + 1));
        setVisibleCount(nextCount);
      },
    });
    return () => st.kill();
  }, [reducedMotion, isDesktop]);

  return (
    <section
      aria-label="Engineering Manifesto and Core Stack"
      className="relative w-full bg-transparent text-black"
    >
      {/* Part A: Editorial Engineering Manifesto */}
      <div ref={manifestoRef} className="dr-layout-block pt-16 md:pt-28 mb-24 md:mb-48">
        <p className="dr-p-l text-black max-w-[26ch]">
          Engineering resilient backend APIs, isolated{" "}
          <Link
            to="/work"
            className="dr-link dr-link--always px-1.5 rounded-[4px] bg-[var(--color-contrast)]/45 text-black hover:bg-[var(--color-contrast)] transition-colors"
          >
            Docker sandboxes
          </Link>
          , and{" "}
          <Link
            to="/blog"
            className="dr-link dr-link--always px-1.5 rounded-[4px] bg-[var(--color-contrast)]/45 text-black hover:bg-[var(--color-contrast)] transition-colors"
          >
            distributed systems
          </Link>{" "}
          with Python, TypeScript, Redis, and AWS. Crafted for silent reliability.
        </p>

        <p className="dr-p text-black/80 mt-8 md:mt-14 max-w-[52ch]">
          Hiring for high-ownership engineering or looking to collaborate?{" "}
          <Link
            to="/resume"
            className="dr-link dr-link--always font-bold text-black hover:text-[#b4233b] transition-colors"
          >
            Review my resume
          </Link>{" "}
          or{" "}
          <Link
            to="/contact"
            className="dr-link dr-link--always font-bold text-black hover:text-[#b4233b] transition-colors"
          >
            start a conversation
          </Link>
          .
        </p>
      </div>

      {/* Part B: Pinned 7 Diagonal Frosted-Glass Cards */}
      <div
        ref={(node) => {
          pinRef.current = node;
          if (cardsTrackRef) cardsTrackRef.current = node;
        }}
        className={
          reducedMotion || !isDesktop
            ? "dr-layout-block pb-20"
            : "relative md:h-[460svh] pb-12 md:pb-0"
        }
      >
        <div
          className={
            reducedMotion || !isDesktop
              ? "space-y-8"
              : "md:sticky md:top-0 md:h-[100svh] md:overflow-hidden px-[var(--safe)] pt-[calc(var(--header-height)+16px)] pb-6 relative"
          }
        >
          {/* Top-right Wide Headline (absolute on desktop so cards span full viewport height) */}
          <div className="mb-8 md:mb-0 md:absolute md:top-[calc(var(--header-height)+16px)] md:right-[var(--safe)] md:text-right md:max-w-lg pointer-events-none z-20">
            <SplitHeadline as="h2" className="dr-h3 text-black">
              <span className="block text-black">CORE STACK</span>
              <span className="block text-[#666666]">&amp; PRINCIPLES</span>
            </SplitHeadline>
          </div>

          {/* Diagonal Cascade Container (Desktop) / Grid Fallback (Mobile or Reduced Motion) */}
          <div
            className={
              reducedMotion || !isDesktop
                ? "grid grid-cols-1 sm:grid-cols-2 gap-4"
                : "relative md:h-[calc(100svh-var(--header-height)-32px)]"
            }
          >
            {STACK_CARDS.map((card, i) => (
              <FrostedCard
                key={card.num}
                card={card}
                index={i}
                isDesktop={isDesktop}
                reducedMotion={reducedMotion}
                isVisible={reducedMotion || !isDesktop || i < visibleCount}
              />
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
            <h2 className="dr-h3 text-black">FREQUENTLY ASKED</h2>
            <p className="dr-p-r text-black/75 max-w-[38ch]">
              Common questions around backend architecture, distributed systems consulting,
              and timezone collaboration.
            </p>
            <blockquote className="pt-6 border-t border-black/15 space-y-2">
              <p className="font-mono text-xs md:text-sm text-black/85 italic leading-relaxed">
                "{quote.text}"
              </p>
              <footer className="dr-p-xs text-black/55">{quote.author}</footer>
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
                    <span className="dr-p font-semibold text-black group-hover:text-[#b4233b] transition-colors">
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
                      <p className="dr-p-r text-black/80 pt-3 pr-8 max-w-[65ch]">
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
