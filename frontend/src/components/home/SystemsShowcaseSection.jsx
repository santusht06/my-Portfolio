import React, { useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Tempus from "tempus";
import {
  SiPython, SiTypescript, SiJavascript, SiCplusplus, SiFastapi, SiNodedotjs, SiSqlalchemy, SiSwagger,
  SiPostgresql, SiMongodb, SiMysql, SiRedis, SiAmazonwebservices, SiAmazons3, SiAmazonec2, SiCloudflare,
  SiDocker, SiKubernetes, SiGithubactions, SiGit, SiLinux, SiNginx, SiReact, SiLangchain,
} from "react-icons/si";
import SplitHeadline from "@/components/SplitHeadline";
import ActionPill from "@/components/ActionPill";
import { useSceneStore } from "@/store/sceneStore";
import { useReducedMotion } from "@/hooks/useReducedMotion";

gsap.registerPlugin(ScrollTrigger);

// Only tech that is on the résumé (portfolioData.skillsData).
const STACK_ROWS = [
  [
    ["Python", SiPython], ["FastAPI", SiFastapi], ["TypeScript", SiTypescript], ["Node.js", SiNodedotjs],
    ["JavaScript", SiJavascript], ["SQLAlchemy", SiSqlalchemy], ["C++", SiCplusplus], ["OpenAPI", SiSwagger],
  ],
  [
    ["PostgreSQL", SiPostgresql], ["Redis", SiRedis], ["AWS", SiAmazonwebservices], ["MongoDB", SiMongodb],
    ["Amazon S3", SiAmazons3], ["MySQL", SiMysql], ["Amazon EC2", SiAmazonec2], ["Cloudflare", SiCloudflare],
  ],
  [
    ["Docker", SiDocker], ["Kubernetes", SiKubernetes], ["GitHub Actions", SiGithubactions], ["Linux", SiLinux],
    ["Nginx", SiNginx], ["Git", SiGit], ["React", SiReact], ["LangChain", SiLangchain],
  ],
];

const BASE_SPEED = 40; // px / s at rest
const VELOCITY_BOOST = 0.9; // extra px per frame per unit of Lenis velocity

function StackTile({ name, icon }) {
  return (
    <li className="dr-stack-tile">
      {React.createElement(icon, { "aria-hidden": true, className: "dr-stack-tile__icon" })}
      <span className="dr-stack-tile__label">{name}</span>
    </li>
  );
}

/**
 * Three rows of monochrome tech icons drifting in alternate directions.
 * Like lenis.dev's marquees, scrolling speeds the rows up and scrolling back
 * reverses them, so the strip feels tied to the page rather than on a loop.
 */
function StackMarquee() {
  const rowRefs = useRef([]);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion) return;
    const rows = rowRefs.current.filter(Boolean);
    const state = rows.map(() => ({ x: 0, width: 1 }));
    const measure = () =>
      rows.forEach((row, i) => {
        // Each row renders its set twice: one set's width is the loop length.
        state[i].width = row.scrollWidth / 2 || 1;
      });
    measure();
    document.fonts?.ready.then(measure);
    const ro = new ResizeObserver(measure);
    rows.forEach((r) => ro.observe(r));

    // Only animate while the strip is on screen.
    let visible = false;
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    });
    if (rows[0]?.closest(".dr-stack")) io.observe(rows[0].closest(".dr-stack"));

    const dpr = window.devicePixelRatio || 1;
    let last = performance.now();
    const tick = () => {
      const now = performance.now();
      if (!visible) {
        last = now;
        return;
      }
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      const v = useSceneStore.getState().lenis?.velocity ?? 0;
      const sign = v < 0 ? -1 : 1;
      const step = BASE_SPEED * dt * sign + v * VELOCITY_BOOST;
      rows.forEach((row, i) => {
        const dir = i % 2 === 0 ? -1 : 1; // row 1 ←, row 2 →, row 3 ←
        const s = state[i];
        s.x = (((s.x + dir * step) % s.width) - s.width) % s.width; // keep in (-w, 0]
        row.style.transform = `translate3d(${Math.round(s.x * dpr) / dpr}px, 0, 0)`;
      });
    };
    const remove = Tempus.add(tick, { order: 2, label: "stack-marquee" });
    return () => {
      remove?.();
      ro.disconnect();
      io.disconnect();
    };
  }, [reducedMotion]);

  return (
    <div className="dr-stack" aria-label="Tech stack">
      {STACK_ROWS.map((row, i) =>
        reducedMotion ? (
          <ul key={i} className="dr-stack__row dr-stack__row--static">
            {row.map(([name, Icon]) => (
              <StackTile key={name} name={name} icon={Icon} />
            ))}
          </ul>
        ) : (
          <div key={i} className="dr-stack__viewport">
            <ul ref={(el) => (rowRefs.current[i] = el)} className="dr-stack__row">
              {[...row, ...row].map(([name, Icon], j) => (
                <StackTile key={`${name}-${j}`} name={name} icon={Icon} />
              ))}
            </ul>
          </div>
        )
      )}
    </div>
  );
}

export default function SystemsShowcaseSection({ sectionRef }) {
  const introLeftRef = useRef(null);
  const introRightRef = useRef(null);
  const reducedMotion = useReducedMotion();

  useEffect(() => {
    if (reducedMotion || typeof window === "undefined") return;

    const mm = gsap.matchMedia();
    mm.add("(min-width: 800px)", () => {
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

      });

      return () => ctx.revert();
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
            THE STACK
            <br />
            I SHIP WITH
          </SplitHeadline>
        </div>

        <div ref={introRightRef} className="col-span-full md:col-start-7 md:col-span-5 md:mt-24">
          <p className="dr-p text-[var(--color-secondary)] max-w-[46ch]">
            The tools I reach for when it actually has to work in prod. Python and TypeScript up
            top, Postgres and Redis underneath, Docker, Kubernetes and AWS holding it all together.
            Want the deep dives? The{" "}
            <Link to="/blog" className="dr-link dr-link--always text-[var(--color-contrast)]">
              blog
            </Link>{" "}
            has all the lore.
          </p>
        </div>
      </div>

      <StackMarquee />

      <div className="dr-layout-grid mt-12 md:mt-16">
        <div className="col-span-full md:col-start-7 md:col-span-3 flex">
          <ActionPill to="/blog" label="READ THE BLOG" className="w-full" />
        </div>
      </div>
    </section>
  );
}
