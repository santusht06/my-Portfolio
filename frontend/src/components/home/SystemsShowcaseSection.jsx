import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { FiArrowUpRight } from "react-icons/fi";
import SplitHeadline from "@/components/SplitHeadline";
import ActionPill from "@/components/ActionPill";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

const SHOWCASE_ITEMS = [
  {
    title: "Interleet · AI Interview & Code Sandbox",
    credit: "FastAPI · Docker · Redis · AWS",
    image: "/projects/interleet-sandbox.jpg",
    to: "/work",
    featured: true,
  },
  {
    title: "HealOps · Guardrailed Autonomous SRE",
    credit: "AWS Strands SDK · Cedar · Python",
    image: "/projects/healops-sre.jpg",
    to: "/work",
    featured: true,
  },
  {
    title: "Sharexpress · Ephemeral File Mesh",
    credit: "FastAPI · S3 Pre-Signed · Nginx",
    image: "/projects/sharexpress-mesh.jpg",
    to: "/work",
    featured: false,
  },
  {
    title: "ADR-001: Why Kafka Was the Wrong Choice",
    credit: "Distributed Systems · Redis Streams",
    image: "/blog-covers/why-i-didnt-use-kafka.svg",
    to: "/blog/why-i-didnt-use-kafka",
    featured: false,
  },
  {
    title: "Incident #002: 4GB Node Memory Outage",
    credit: "Post-Mortem · Infrastructure",
    image: "/blog-covers/contest-server-memory-outage.svg",
    to: "/blog/contest-server-memory-outage",
    featured: false,
  },
  {
    title: "Non-Root Docker Code Sandboxes",
    credit: "AST Checks · Cgroups Isolation",
    image: "/blog-covers/docker-sandbox-code-execution.svg",
    to: "/blog/docker-sandbox-code-execution",
    featured: true,
  },
  {
    title: "Building ChaosQueue From Scratch",
    credit: "Async Task Engine · Lua Claims",
    image: "/blog-covers/building-chaosqueue-redis.svg",
    to: "/blog/building-chaosqueue-redis",
    featured: false,
  },
  {
    title: "Debugging SSE Event Ordering",
    credit: "Real-Time Streaming · Backend",
    image: "/blog-covers/sse-events-fighting-each-other.svg",
    to: "/blog/sse-events-fighting-each-other",
    featured: false,
  },
];

function ShowcaseCard({ item }) {
  const isSvg = item.image?.endsWith(".svg");
  return (
    <Link
      to={item.to}
      className="group/card block w-full md:w-[460px] shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-contrast)] rounded-[10px]"
    >
      <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[8px] border border-white/15 bg-[#08080a]">
        <img
          src={item.image}
          alt={item.title}
          loading="lazy"
          decoding="async"
          className={`h-full w-full transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover/card:scale-[1.04] motion-reduce:transform-none ${
            isSvg ? "object-contain p-3 bg-[#09090b]" : "object-cover"
          }`}
        />

        {/* Coral-pink tint wash on hover */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[var(--color-contrast)] opacity-0 transition-opacity duration-500 ease-[var(--ease-out-expo)] group-hover/card:opacity-25"
        />

        {item.featured && (
          <span className="absolute bottom-4 left-4 z-10 rounded-[4px] bg-[var(--color-contrast)] px-2 py-1 dr-p-xs text-black leading-none">
            FEATURED
          </span>
        )}

        <span
          aria-hidden="true"
          className="absolute bottom-4 right-4 z-10 size-9 rounded-full bg-[var(--color-contrast)] text-black flex items-center justify-center opacity-0 scale-50 transition-[opacity,transform] duration-400 ease-[var(--ease-out-expo)] group-hover/card:opacity-100 group-hover/card:scale-100 motion-reduce:transition-none"
        >
          <FiArrowUpRight className="text-base" />
        </span>
      </div>

      <div className="pt-4">
        <h3 className="dr-p text-[var(--color-secondary)] group-hover/card:text-[var(--color-contrast)] transition-colors duration-200 truncate">
          {item.title}
        </h3>
        <p className="dr-p-r text-[var(--color-muted)] mt-1 truncate">{item.credit}</p>
      </div>
    </Link>
  );
}

/**
 * Section 3: Parallax Intro + Sticky Horizontal Scroll-Pinned Showcase Carousel.
 * Collapses cleanly to a single-column vertical grid below 800px and under reduced motion.
 */
export default function SystemsShowcaseSection({ sectionRef }) {
  const wrapRef = useRef(null);
  const trackRef = useRef(null);
  const introLeftRef = useRef(null);
  const introRightRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 800px)", () => {
      const wrap = wrapRef.current;
      const track = trackRef.current;
      if (!wrap || !track) return;

      const getDistance = () => Math.max(0, track.scrollWidth - window.innerWidth + 80);

      const syncHeight = () => {
        const dist = getDistance();
        wrap.style.height = `${window.innerHeight + dist}px`;
      };
      syncHeight();

      const ctx = gsap.context(() => {
        if (introLeftRef.current) {
          gsap.fromTo(
            introLeftRef.current,
            { y: 40 },
            {
              y: -40,
              ease: "none",
              scrollTrigger: {
                trigger: introLeftRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }

        if (introRightRef.current) {
          gsap.fromTo(
            introRightRef.current,
            { y: -35 },
            {
              y: 35,
              ease: "none",
              scrollTrigger: {
                trigger: introRightRef.current,
                start: "top bottom",
                end: "bottom top",
                scrub: true,
              },
            }
          );
        }

        gsap.to(track, {
          x: () => -getDistance(),
          ease: "none",
          scrollTrigger: {
            trigger: wrap,
            start: "top top",
            end: "bottom bottom",
            scrub: 0.6,
            invalidateOnRefresh: true,
            onRefresh: syncHeight,
          },
        });
      }, wrap);

      const ro = new ResizeObserver(() => {
        syncHeight();
        ScrollTrigger.refresh();
      });
      ro.observe(track);

      return () => {
        ro.disconnect();
        ctx.revert();
        wrap.style.height = "";
      };
    });

    return () => mm.revert();
  }, [reducedMotion]);

  return (
    <section
      ref={sectionRef}
      id="showcase"
      aria-labelledby="showcase-heading"
      className="relative w-full mb-28 md:mb-40"
    >
      {/* Parallax Intro Header */}
      <div className="dr-layout-grid items-start gap-y-8 mb-16 md:mb-28">
        <div ref={introLeftRef} className="col-span-full md:col-start-2 md:col-span-5">
          <SplitHeadline as="h2" id="showcase-heading" className="dr-h2 text-[var(--color-secondary)]">
            SYSTEMS IN
            <br />
            PRODUCTION
          </SplitHeadline>
        </div>

        <div ref={introRightRef} className="col-span-full md:col-start-7 md:col-span-5 md:mt-24">
          <p className="dr-p text-[var(--color-secondary)] max-w-[46ch]">
            From multi-runtime Docker sandboxes and autonomous SRE guardrails to{" "}
            <Link
              to="/blog"
              className="dr-link dr-link--always text-[var(--color-contrast)]"
            >
              production post-mortems
            </Link>{" "}
            and Redis task engines. Explore real architectural case studies built to stay fast under load.
          </p>
        </div>
      </div>

      {/* Desktop Horizontal Sticky Track */}
      <div ref={wrapRef} className={reducedMotion ? "hidden" : "dr-desktop-only relative w-full"}>
        <div className="sticky top-0 h-[100svh] w-full flex items-center overflow-hidden pt-[var(--header-height)]">
          <div
            ref={trackRef}
            className="flex items-center gap-8 pl-[50vw] pr-24 will-change-transform"
          >
            {SHOWCASE_ITEMS.map((item) => (
              <ShowcaseCard key={item.title} item={item} />
            ))}

            {/* Final CTA Slide */}
            <div className="w-[420px] shrink-0 flex flex-col items-center justify-center text-center gap-6 px-6">
              <p className="dr-p text-[var(--color-secondary)] opacity-70">
                Want to inspect every system?
              </p>
              <ActionPill
                to="/work"
                label="EXPLORE ALL WORK"
                hoverLabel="OPEN PROJECTS"
                icon={<FiArrowUpRight />}
              />
              <Link
                to="/blog"
                className="dr-link dr-p-r text-[var(--color-muted)] hover:text-[var(--color-contrast)] transition-colors"
              >
                Or dive into engineering field notes
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Mobile & Reduced-Motion Vertical Grid Fallback */}
      <div
        className={
          reducedMotion
            ? "dr-layout-block grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
            : "dr-mobile-only dr-layout-block flex flex-col gap-10"
        }
      >
        {SHOWCASE_ITEMS.map((item) => (
          <ShowcaseCard key={item.title} item={item} />
        ))}

        <div className="col-span-full flex flex-col items-start gap-4 pt-4">
          <ActionPill
            to="/work"
            label="EXPLORE ALL WORK"
            hoverLabel="OPEN PROJECTS"
            icon={<FiArrowUpRight />}
          />
        </div>
      </div>
    </section>
  );
}
