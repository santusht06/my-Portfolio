import React from "react";
import SplitHeadline from "@/components/SplitHeadline";
import { profileData, experiences, achievements } from "@/data/portfolioData";

/**
 * Section 2: Sticky 2-Column Narrative ("Why my APIs don't flinch").
 * Left column pins the display title while the right column walks through
 * experience, security habits and algorithmic craft.
 */
export default function PhilosophySection({ sectionRef }) {
  const lowebuys = experiences[0];
  const fortySeven = experiences[1];

  return (
    <section
      ref={sectionRef}
      id="philosophy"
      aria-labelledby="philosophy-heading"
      className="relative w-full py-12 md:py-20 mb-28 md:mb-64"
    >
      <div className="dr-layout-grid items-start gap-y-12">
        {/* Sticky Left Display Column */}
        <div className="col-span-full md:col-start-2 md:col-span-4 md:sticky md:top-[32svh] md:py-6">
          <SplitHeadline
            as="h2"
            id="philosophy-heading"
            className="dr-h2 text-[var(--color-secondary)]"
          >
            WHY MY
            <br />
            APIS DON&apos;T
            <br />
            FLINCH
          </SplitHeadline>
        </div>

        {/* Right Scrolling Deep Narrative Column */}
        <div className="col-span-full md:col-start-7 md:col-span-5 md:mt-40 flex flex-col gap-16 md:gap-48">
          <p className="dr-p text-[var(--color-secondary)] max-w-[46ch]">
            I&apos;m {profileData.name.split(" ")[0]}, a backend engineer who takes slow endpoints
            personally. Python, TypeScript, Postgres, Redis, AWS: I build the boring-on-purpose
            infrastructure that keeps working while everyone else is asleep.
          </p>

          <article className="space-y-4 max-w-[46ch]">
            <p className="dr-p-xs text-[var(--color-muted)]">
              {lowebuys.period} · {lowebuys.location}
            </p>
            <h3 className="dr-h4 text-[var(--color-contrast)]">
              {lowebuys.company} · {lowebuys.role}
            </h3>
            <p className="dr-p text-[var(--color-secondary)]">
              Shipping customer-facing tools on TypeScript, React, TanStack Start and Cloudflare
              Workers. Edge-rendered, fast from anywhere, and built hand in hand with the North
              America team. Night shift from IST, zero complaints.
            </p>
          </article>

          <article className="space-y-4 max-w-[46ch]">
            <p className="dr-p-xs text-[var(--color-muted)]">
              {fortySeven.period} · {fortySeven.location}
            </p>
            <h3 className="dr-h4 text-[var(--color-contrast)]">
              {fortySeven.company} · THE BACKEND ARC
            </h3>
            <p className="dr-p text-[var(--color-secondary)]">
              Shipped 25+ REST APIs on FastAPI, PostgreSQL and SQLAlchemy, then put them on AWS
              with Docker, Kubernetes and GitHub Actions. Composite indexes, connection pooling and
              Redis caching kept every query snappy.
            </p>
          </article>

          <article className="space-y-4 max-w-[46ch]">
            <h3 className="dr-h4 text-[var(--color-contrast)]">
              SECURE BY DEFAULT, NOT BY VIBES
            </h3>
            <p className="dr-p text-[var(--color-secondary)]">
              OAuth 2.0, JWT, granular RBAC and rate limiting, lined up against the OWASP Top 10.
              If an endpoint doesn&apos;t need access, it doesn&apos;t get it. Least privilege is
              basically my whole personality.
            </p>
          </article>

          <article className="space-y-4 max-w-[46ch]">
            <h3 className="dr-h4 text-[var(--color-contrast)]">
              CERTIFIED PROBLEM SOLVER
            </h3>
            <p className="dr-p text-[var(--color-secondary)]">
              LeetCode {achievements[1].badge} with 500+ problems solved across graphs and
              dynamic programming. Also took first prize at the {achievements[0].title} (
              {achievements[0].badge}). Lowkey competitive, highkey consistent.
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
