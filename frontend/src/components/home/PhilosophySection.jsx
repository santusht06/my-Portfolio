import React from "react";
import SplitHeadline from "@/components/SplitHeadline";
import { profileData, experiences, achievements } from "@/data/portfolioData";

/**
 * Section 2: Sticky 2-Column Narrative ("Why scale & resilience?").
 * Left column pins sticky SplitText display title while right column walks
 * through production experience, sandbox security, and algorithmic craft.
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
            ENGINEERED
            <br />
            FOR SCALE &amp;
            <br />
            RESILIENCE
          </SplitHeadline>
        </div>

        {/* Right Scrolling Deep Narrative Column */}
        <div className="col-span-full md:col-start-7 md:col-span-5 md:mt-40 flex flex-col gap-16 md:gap-48">
          <p className="dr-p text-[var(--color-secondary)] max-w-[46ch]">
            {profileData.summary}
          </p>

          <article className="space-y-4 max-w-[46ch]">
            <p className="dr-p-xs text-[var(--color-muted)]">
              {lowebuys.period} · {lowebuys.location}
            </p>
            <h3 className="dr-h4 text-[var(--color-contrast)]">
              {lowebuys.company} · {lowebuys.role}
            </h3>
            <p className="dr-p text-[var(--color-secondary)]">
              {lowebuys.bullets[0]} {lowebuys.bullets[1]}
            </p>
          </article>

          <article className="space-y-4 max-w-[46ch]">
            <p className="dr-p-xs text-[var(--color-muted)]">
              {fortySeven.period} · {fortySeven.location}
            </p>
            <h3 className="dr-h4 text-[var(--color-contrast)]">
              {fortySeven.company} · BACKEND SYSTEMS
            </h3>
            <p className="dr-p text-[var(--color-secondary)]">
              {fortySeven.bullets[0]} {fortySeven.bullets[1]}
            </p>
          </article>

          <article className="space-y-4 max-w-[46ch]">
            <h3 className="dr-h4 text-[var(--color-contrast)]">
              SANDBOXED SECURITY BY DEFAULT
            </h3>
            <p className="dr-p text-[var(--color-secondary)]">
              Built isolated non-root Docker execution sandboxes across 10 language
              runtimes, OAuth 2.0 + RBAC controls, Redis Streams task leasing, and
              PostgreSQL composite indexing with{" "}
              <code className="font-mono whitespace-nowrap text-[0.88em] px-2 py-0.5 rounded-[4px] bg-white/10 text-[var(--color-contrast)]">
                --cap-drop=ALL
              </code>{" "}
              isolation.
            </p>
          </article>

          <article className="space-y-4 max-w-[46ch]">
            <h3 className="dr-h4 text-[var(--color-contrast)]">
              ALGORITHMIC &amp; OPEN-SOURCE RIGOR
            </h3>
            <p className="dr-p text-[var(--color-secondary)]">
              {achievements[1].badge} on LeetCode with 500+ solved problems across
              graphs and dynamic programming, and first-prize winner at{" "}
              {achievements[0].title} ({achievements[0].badge}).
            </p>
          </article>
        </div>
      </div>
    </section>
  );
}
