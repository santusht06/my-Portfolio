import React, { useMemo, useState } from "react";
import { FiExternalLink, FiGithub, FiSearch, FiArrowUpRight } from "react-icons/fi";
import {
  experiences,
  achievements,
  projects,
  skillsData,
  education,
  developmentGears,
  personalItems,
} from "../data/portfolioData";
import Footer from "../components/Footer";
import SEOHead from "../components/SEOHead";
import TechStackPills from "../components/TechStackPills";
import SplitHeadline from "../components/SplitHeadline";
import DetailModal from "../components/DetailModal";
import ActionPill from "../components/ActionPill";

const PROJECT_VISUALS = {
  Interleet: "/projects/interleet-sandbox.jpg",
  HealOps: "/projects/healops-sre.jpg",
  Sharexpress: "/projects/sharexpress-mesh.jpg",
};

const FILTER_CATEGORIES = ["ALL", "FASTAPI", "DOCKER", "AWS", "REDIS", "REACT"];

const SKILL_GROUP_LABELS = {
  languages: "Languages",
  backend: "Backend",
  cloudDevOps: "Cloud & DevOps",
  databases: "Databases",
  systems: "Systems",
  practices: "Practices",
};

function getProjectImage(title = "") {
  if (title.includes("Interleet")) return PROJECT_VISUALS.Interleet;
  if (title.includes("HealOps")) return PROJECT_VISUALS.HealOps;
  return PROJECT_VISUALS.Sharexpress;
}

/**
 * `/work` and `/projects` route styled after `lenis.dev/showcase`:
 * Hero typography, sticky search + category filter pills, 4:3 visual project cards,
 * experience timeline, achievements, skills matrix, and toolchain modals.
 */
export default function WorkView() {
  const [activeFilter, setActiveFilter] = useState("ALL");
  const [search, setSearch] = useState("");
  const [modalData, setModalData] = useState(null);

  const filteredProjects = useMemo(() => {
    return projects.filter((p) => {
      const matchesTag =
        activeFilter === "ALL" ||
        p.stack?.some((s) => s.toUpperCase().includes(activeFilter));
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        p.title.toLowerCase().includes(q) ||
        p.bullets.some((b) => b.toLowerCase().includes(q)) ||
        p.stack?.some((s) => s.toLowerCase().includes(q));
      return matchesTag && matchesSearch;
    });
  }, [activeFilter, search]);

  return (
    <div className="w-full pt-[calc(var(--header-height)+40px)]">
      <SEOHead canonical="/work" />

      {/* Showcase Hero Header */}
      <section className="dr-layout-block mb-12 md:mb-16">
        <h1 className="dr-h1 text-[var(--color-contrast)] leading-none">
          SYSTEMS WORK
        </h1>
        <p className="dr-h4 text-[var(--color-secondary)] mt-4 max-w-3xl">
          PRODUCTION ARCHITECTURES, SANDBOXES &amp; OPEN SOURCE.
        </p>
      </section>

      {/* Sticky Showcase Filter Bar (lenis.dev/showcase inspired) */}
      <div className="sticky top-[var(--header-height)] z-20 bg-black/80 backdrop-blur-md border-y border-white/10 py-4 mb-14">
        <div className="dr-layout-block flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-72">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8c8c8c] text-sm pointer-events-none" />
            <input
              id="work-search"
              name="work-search"
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search stack or project..."
              aria-label="Search systems projects"
              className="w-full h-10 rounded-full border border-white/15 bg-white/[0.04] pl-10 pr-4 text-xs font-mono text-[#efefef] placeholder-[#8c8c8c] focus:outline-none focus:border-[#ff98a2]"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {FILTER_CATEGORIES.map((cat) => {
              const active = activeFilter === cat;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setActiveFilter(cat)}
                  className={`px-3.5 py-1.5 rounded-full text-[11px] font-mono transition-colors duration-150 cursor-pointer border ${
                    active
                      ? "bg-[#ff98a2] text-black border-[#ff98a2] font-semibold"
                      : "bg-white/[0.04] text-[#b0b0b0] border-white/15 hover:border-[#ff98a2]/50 hover:text-[#efefef]"
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 1. Featured Visual Systems Grid */}
      <section className="dr-layout-block mb-24">
        <div className="flex items-end justify-between gap-4 mb-8">
          <h2 className="dr-p-xs text-[var(--color-muted)]">
            FEATURED SYSTEMS PROJECTS ({filteredProjects.length})
          </h2>
        </div>

        {filteredProjects.length === 0 ? (
          <div className="py-16 border border-white/10 rounded-[12px] text-center space-y-4">
            <p className="dr-p text-[#b0b0b0]">No systems match "{search || activeFilter}".</p>
            <button
              type="button"
              onClick={() => {
                setActiveFilter("ALL");
                setSearch("");
              }}
              className="dr-cta text-[#ff98a2] dr-link dr-link--always cursor-pointer"
            >
              RESET FILTERS
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProjects.map((proj) => (
              <article
                key={proj.title}
                className="group flex flex-col justify-between rounded-[12px] border border-white/10 bg-white/[0.02] overflow-hidden hover:border-[#ff98a2]/50 transition-colors duration-200"
              >
                <div>
                  <div className="relative aspect-[4/3] overflow-hidden bg-[#060606] border-b border-white/10">
                    <img
                      src={getProjectImage(proj.title)}
                      alt={proj.title}
                      loading="lazy"
                      className="w-full h-full object-cover transition-transform duration-700 ease-[var(--ease-out-expo)] group-hover:scale-[1.04]"
                    />
                    <span className="absolute top-3 right-3 px-2.5 py-1 rounded-[4px] bg-black/80 border border-white/15 text-[10px] font-mono text-[#efefef]">
                      {proj.period}
                    </span>
                  </div>

                  <div className="p-6 space-y-4">
                    <h3 className="text-lg font-bold text-[#efefef] group-hover:text-[#ff98a2] transition-colors">
                      {proj.title}
                    </h3>

                    <ul className="space-y-2 text-xs sm:text-sm text-[#b0b0b0] leading-relaxed">
                      {proj.bullets.map((b, i) => (
                        <li key={i} className="flex items-start gap-2">
                          <span className="text-[#ff98a2] mt-1">•</span>
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>

                    <TechStackPills technologies={proj.stack} variant="capsule" />
                  </div>
                </div>

                <div className="px-6 py-4 border-t border-white/10 flex items-center justify-between">
                  <a
                    href={proj.github}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-xs font-mono text-[#b0b0b0] hover:text-[#ff98a2] transition-colors"
                  >
                    <FiGithub />
                    <span className="truncate max-w-[200px]">{proj.githubDisplay}</span>
                    <FiExternalLink className="text-[11px]" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      {/* 2. Production Experience */}
      <section className="dr-layout-block mb-24">
        <div className="dr-layout-grid !px-0 gap-y-8 items-start">
          <div className="col-span-full md:col-span-5 md:sticky md:top-32">
            <SplitHeadline
              as="h2"
              className="font-wide font-bold uppercase leading-[0.95] text-[clamp(24px,2.7vw,42px)] text-[var(--color-secondary)]"
            >
              EXPERIENCE
            </SplitHeadline>
            <p className="dr-p-r text-[#8c8c8c] mt-3 max-w-[34ch]">
              Production SaaS, edge commerce, and backend microservices across North America and India timezones.
            </p>
          </div>

          <div className="col-span-full md:col-start-6 md:col-span-7 space-y-6">
            {experiences.map((exp) => (
              <div
                key={exp.company}
                className="p-6 md:p-8 rounded-[12px] border border-white/10 bg-white/[0.02] hover:border-[#ff98a2]/40 transition-colors"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-5 mb-5 border-b border-white/10">
                  <div>
                    <div className="flex flex-wrap items-center gap-3">
                      <h3 className="text-xl font-bold text-[#efefef]">{exp.company}</h3>
                      {exp.status && (
                        <span className="inline-flex items-center gap-1.5 text-[10px] font-mono uppercase px-2.5 py-0.5 rounded-full bg-[#ff98a2]/15 text-[#ff98a2] border border-[#ff98a2]/30">
                          <span className="size-1.5 rounded-full bg-[#ff98a2]" />
                          {exp.status}
                        </span>
                      )}
                    </div>
                    <p className="text-sm font-mono text-[#b0b0b0] mt-1">
                      {exp.role}
                    </p>
                  </div>

                  <div className="sm:text-right">
                    <p className="text-xs font-mono text-[#efefef]">{exp.period}</p>
                    <p className="text-xs font-mono text-[#8c8c8c] mt-0.5">
                      {exp.location}
                    </p>
                  </div>
                </div>

                {exp.technologies?.length > 0 && (
                  <div className="mb-5">
                    <TechStackPills technologies={exp.technologies} variant="capsule" />
                  </div>
                )}

                <ul className="space-y-2.5">
                  {exp.bullets.map((b, i) => (
                    <li
                      key={i}
                      className="flex items-start gap-2.5 text-sm text-[#b0b0b0] leading-relaxed"
                    >
                      <span className="text-[#ff98a2] mt-1">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 3. Leadership, Achievements & Education */}
      <section className="dr-layout-block mb-24">
        <h2 className="dr-p-xs text-[var(--color-muted)] mb-6">
          LEADERSHIP, COMPETITIVE DSA &amp; CREDENTIALS
        </h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-10">
          {achievements.map((ach) => (
            <div
              key={ach.title}
              className="p-6 rounded-[12px] border border-white/10 bg-white/[0.02] flex flex-col justify-between gap-4"
            >
              <div>
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="text-base font-bold text-[#efefef]">{ach.title}</h3>
                  <span className="px-2.5 py-0.5 rounded-full bg-[#ff98a2] text-black text-[10px] font-mono font-semibold shrink-0">
                    {ach.badge}
                  </span>
                </div>
                <p className="text-sm text-[#b0b0b0] leading-relaxed">{ach.description}</p>
              </div>
              <span className="text-[11px] font-mono text-[#8c8c8c] uppercase">
                {ach.org}
              </span>
            </div>
          ))}
        </div>

        {/* Education & Skills Matrix */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-5 p-6 rounded-[12px] border border-white/10 bg-white/[0.02] flex flex-col justify-between gap-4">
            <div>
              <p className="dr-p-xs text-[#ff98a2] mb-2">EDUCATION</p>
              <h3 className="text-lg font-bold text-[#efefef]">{education.degree}</h3>
              <p className="text-sm font-mono text-[#b0b0b0] mt-1">
                {education.institution}
              </p>
              <p className="text-xs font-mono text-[#8c8c8c] mt-1">
                {education.period}
              </p>
            </div>
            <p className="text-xs text-[#8c8c8c] leading-relaxed border-t border-white/10 pt-4">
              <strong className="text-[#efefef]">Coursework:</strong> {education.coursework}
            </p>
          </div>

          <div className="lg:col-span-7 p-6 rounded-[12px] border border-white/10 bg-white/[0.02] grid grid-cols-1 sm:grid-cols-2 gap-4">
            {Object.entries(skillsData).map(([group, items]) => (
              <div key={group}>
                <p className="dr-p-xs text-[#ff98a2] mb-1.5">
                  {SKILL_GROUP_LABELS[group] || group}
                </p>
                <p className="text-xs text-[#b0b0b0] font-mono leading-relaxed">
                  {items.join(" · ")}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* 4. Engineering Toolchain & Literature Modals */}
      <section className="dr-layout-block mb-16">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-6">
          <h2 className="dr-p-xs text-[var(--color-muted)]">
            TOOLCHAIN, SETUP &amp; READING LIST
          </h2>
          <ActionPill
            to="/blog"
            variant="small"
            label="READ ENGINEERING BLOG"
            icon={<FiArrowUpRight />}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[...developmentGears, ...personalItems].map((entry) => (
            <button
              type="button"
              key={entry.title}
              onClick={() =>
                setModalData({
                  title: entry.title,
                  subtitle: entry.tagline,
                  items: entry.items,
                })
              }
              className="p-5 rounded-[12px] border border-white/10 bg-white/[0.02] hover:border-[#ff98a2] text-left flex items-center justify-between gap-4 transition-colors cursor-pointer group"
            >
              <div>
                <h3 className="text-sm font-bold text-[#efefef] group-hover:text-[#ff98a2] transition-colors">
                  {entry.title}
                </h3>
                <p className="text-xs text-[#8c8c8c] mt-1">{entry.tagline}</p>
              </div>
              <FiArrowUpRight className="shrink-0 text-[#8c8c8c] group-hover:text-[#ff98a2] transition-colors" />
            </button>
          ))}
        </div>
      </section>

      <Footer />

      <DetailModal
        isOpen={Boolean(modalData)}
        onClose={() => setModalData(null)}
        {...modalData}
      />
    </div>
  );
}
