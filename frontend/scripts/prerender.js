/* global process */
/**
 * prerender.js — static SEO generation (runs after `vite build`)
 * ---------------------------------------------------------------------------
 * For every public route this writes a real HTML file containing:
 *   - unique <title>, meta description, canonical, Open Graph, Twitter tags
 *   - JSON-LD (@graph: Person, WebSite, page/BlogPosting, BreadcrumbList)
 *   - crawlable semantic HTML (one <h1>, headings, internal links, article
 *     body) inside #root, which React replaces on mount
 * It also generates sitemap.xml, llms.txt, a noindex 404.html, the IndexNow
 * key file and seo-manifest.json.
 *
 * Indexing algorithm (see docs/SEO.md):
 *   1. Every indexable URL gets a content hash (title + description + visible
 *      HTML). The previous production manifest is fetched from the live site.
 *   2. lastmod only moves when the hash changes (posts use Supabase
 *      updated_at), so search engines can trust it.
 *   3. URLs that changed, appeared or disappeared are listed in the manifest's
 *      `changed` array; after Vercel promotes the deploy, a GitHub Action
 *      (.github/workflows/indexing.yml) submits exactly those to IndexNow and
 *      resubmits the sitemap to Google Search Console.
 *
 * All metadata comes from src/lib/seoSchema.js — the same module the runtime
 * <SEOHead> uses — so crawl-time and render-time values cannot drift.
 * Any missing tag in index.html FAILS the build instead of silently shipping
 * stale metadata, and a production build fails if the posts cannot be loaded
 * (otherwise every article would vanish from the sitemap).
 */
import fs from "fs";
import path from "path";
import { createHash } from "crypto";
import { execSync } from "child_process";
import { fileURLToPath } from "url";

import {
  profileData,
  experiences,
  achievements,
  skillsData,
  education,
  faqData,
} from "../src/data/portfolioData.js";

const SUPABASE_URL = "https://bcehjzwewfwoalrcuvba.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_dBbibk3qK-DEgDNhMbLxQw_x3satGKo";

const IS_PRODUCTION = process.env.VERCEL_ENV === "production";

let blogs = [];
try {
  const res = await fetch(
    `${SUPABASE_URL}/rest/v1/blogs?select=*&is_published=eq.true&order=created_at.desc`,
    {
      headers: {
        apikey: SUPABASE_ANON_KEY,
        Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
      },
    }
  );
  if (res.ok) {
    const raw = await res.json();
    blogs = raw.map((b) => ({
      ...b,
      readTime: b.read_time || "5 min read",
    }));
  } else {
    throw new Error(`Supabase responded ${res.status}`);
  }
} catch (e) {
  // A production deploy without posts would drop every article from the
  // sitemap and serve them as 404s: keep the last good deploy instead.
  if (IS_PRODUCTION) {
    console.error("✘ Could not load blog posts from Supabase; refusing to publish:", e);
    process.exit(1);
  }
  console.warn("⚠ Could not fetch blogs from Supabase for prerender:", e.message || e);
}
if (IS_PRODUCTION && blogs.length === 0) {
  console.error("✘ Supabase returned 0 published posts; refusing to publish a production build.");
  process.exit(1);
}
setPosts(blogs);
import {
  SITE_URL,
  SITE_NAME,
  PAGES,
  buildGraph,
  getPageMeta,
  getPostMeta,
  getRelatedPosts,
  toCanonicalPath,
  absoluteUrl,
  toIsoDate,
  maxIso,
  setPosts,
  INDEXNOW_KEY,
} from "../src/lib/seoSchema.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const frontendDir = path.resolve(__dirname, "..");
const repoRoot = path.resolve(frontendDir, "..");
const distDir = path.join(frontendDir, "dist");
const templatePath = path.join(distDir, "index.html");

if (!fs.existsSync(templatePath)) {
  console.error("dist/index.html not found. Run vite build first.");
  process.exit(1);
}
const template = fs.readFileSync(templatePath, "utf-8");

/* -------------------------------------------------------------------------- */
/* Helpers                                                                    */
/* -------------------------------------------------------------------------- */

const esc = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

/** Replace a tag; throw if it does not exist (never ship stale metadata). */
const setTag = (html, regex, replacement, label) => {
  if (!regex.test(html)) {
    throw new Error(`prerender: "${label}" tag not found in index.html template`);
  }
  return html.replace(regex, () => replacement);
};

const today = new Date().toISOString().slice(0, 10);

const gitDate = (...files) => {
  try {
    const out = execSync(`git log -1 --format=%cs -- ${files.join(" ")}`, {
      cwd: repoRoot,
      stdio: ["ignore", "pipe", "ignore"],
    })
      .toString()
      .trim();
    return out || today;
  } catch {
    return today;
  }
};

const a = (href, text) => `<a href="${esc(href)}">${esc(text)}</a>`;
const internal = (p, text) => a(toCanonicalPath(p), text);

/* -------------------------------------------------------------------------- */
/* Shell content builders (semantic HTML, no layout dependence)               */
/* -------------------------------------------------------------------------- */

const navHtml = () => `<nav aria-label="Primary">${[
  ["/", "Home"],
  ["/blog", "Blog"],
  ["/resume", "Resume"],
  ["/contact", "Contact"],
]
  .map(([p, label]) => internal(p, label))
  .join("")}</nav>`;

const footerHtml = () => `<footer>
  <nav aria-label="Footer Navigation">
    ${[
      ["/", "Home"],
          ["/blog", "Blog"],
      ["/resume", "Resume"],
      ["/contact", "Contact"],
      ["/#faq", "The FAQ"],
    ]
      .map(([p, label]) => (p.startsWith("/#") ? a(p, label) : internal(p, label)))
      .join(" &middot; ")}
  </nav>
  <p>&copy; 2026 ${esc(profileData.name)} &middot; ${esc(profileData.location)}</p>
  <p>${[
    ["GitHub", "https://github.com/santusht06"],
    ["LinkedIn", "https://www.linkedin.com/in/santusht-kotai-8a4454323"],
    ["Email", `mailto:${profileData.email}`],
  ]
    .map(([label, href]) => a(href, label))
    .join(" &middot; ")}</p>
</footer>`;

const experienceHtml = (limit) =>
  experiences
    .map(
      (e) => `<article>
  <h3>${esc(e.company)} &mdash; ${esc(e.role)}</h3>
  <p>${esc(e.period)} &middot; ${esc(e.location)}</p>
  <ul>${(limit ? e.bullets.slice(0, limit) : e.bullets)
    .map((b) => `<li>${esc(b)}</li>`)
    .join("")}</ul>
</article>`
    )
    .join("\n");

const achievementsHtml = () =>
  `<ul>${achievements
    .map(
      (x) =>
        `<li><strong>${esc(x.title)}</strong> (${esc(x.badge)}, ${esc(x.org)}): ${esc(x.description)}</li>`
    )
    .join("")}</ul>`;

const skillsHtml = () =>
  `<ul>${Object.entries(skillsData)
    .map(([k, v]) => `<li><strong>${esc(k)}:</strong> ${esc(v.join(", "))}</li>`)
    .join("")}</ul>`;

const educationHtml = () =>
  `<p>${esc(education.degree)}, ${esc(education.institution)} (${esc(education.period)}). Coursework: ${esc(education.coursework)}.</p>`;

const articleListHtml = (posts) =>
  `<ul>${posts
    .map(
      (b) =>
        `<li>${internal(`/blog/${b.id}`, b.title)} &mdash; ${esc(b.subtitle)} <small>(${esc(b.date)}, ${esc(b.readTime)}; ${esc((b.categories || []).join(", "))})</small></li>`
    )
    .join("")}</ul>`;

const faqHtml = () =>
  `<section id="faq">
  <h2>Frequently Asked Questions</h2>
  <dl>${(faqData || [])
    .map(
      (f) =>
        `<dt><strong>${esc(f.question)}</strong></dt><dd>${esc(f.answer)}</dd>`
    )
    .join("\n")}</dl>
</section>`;

const shell = (inner) =>
  `<div class="seo-shell">${navHtml()}<main>${inner}</main>${footerHtml()}</div>`;

const buildShell = {
  "/": () =>
    shell(`<h1>${esc(PAGES["/"].h1)}</h1>
<p>${esc(profileData.summary)}</p>
<p>${esc(profileData.title)} &middot; ${esc(profileData.location)}</p>
<h2>Experience</h2>
${experienceHtml(2)}
<h2>Leadership &amp; Achievements</h2>
${achievementsHtml()}
<h2>Latest Engineering Notes</h2>
${articleListHtml(blogs.slice(0, 4))}
${faqHtml()}
<p>${internal("/blog", "Read all engineering articles")}</p>`),

  "/blog": () =>
    shell(`<h1>${esc(PAGES["/blog"].h1)}</h1>
<p>Real systems problems faced while building production platforms &mdash; what broke, root-cause investigations, and architectural redesigns.</p>
<h2>All articles (${blogs.length})</h2>
${articleListHtml(blogs)}`),

  "/resume": () =>
    shell(`<h1>${esc(PAGES["/resume"].h1)} &mdash; ${esc(profileData.name)}</h1>
<p>${esc(profileData.title)}. ${a("/Santusht_Kotai_Resume.pdf", "Download the resume (PDF)")}.</p>
<h2>Experience</h2>
${experienceHtml(2)}
<h2>Technical Skills</h2>
${skillsHtml()}
<h2>Education</h2>
${educationHtml()}`),

  "/contact": () =>
    shell(`<h1>${esc(PAGES["/contact"].h1)}</h1>
<p>Have a project, role, or collaboration in mind? Reach out for backend engineering roles, distributed systems consulting, or open-source collaboration.</p>
<ul>
  <li>Email: ${a(`mailto:${profileData.email}`, profileData.email)}</li>
  <li>Location: ${esc(profileData.location)}</li>
  <li>${a("https://github.com/santusht06", "GitHub")}</li>
  <li>${a("https://www.linkedin.com/in/santusht-kotai-8a4454323", "LinkedIn")}</li>
</ul>`),
};

const buildPostShell = (post) => {
  const s = post.sections;
  const related = getRelatedPosts(post, 3);
  let body = "";

  if (post.overview || (s && !Array.isArray(s) && s.tldr)) {
    body += `<p><strong>Operational Overview:</strong> ${esc(post.overview || s.tldr)}</p>
`;
  }

  const secItems = Array.isArray(s) ? s : Array.isArray(s?.items) ? s.items : null;
  if (secItems) {
    body += secItems
      .map((sec) => {
        let out = "";
        if (sec.heading) out += `<h2>${esc(sec.heading)}</h2>`;
        if (sec.body || sec.content) out += `<p>${esc(sec.body || sec.content)}</p>`;
        if (sec.code) out += `<pre><code>${esc(sec.code)}</code></pre>`;
        if (sec.callout) out += `<blockquote>${esc(sec.callout)}</blockquote>`;
        return out;
      })
      .join("\n");
  } else if (s && typeof s === "object" && (s.problem || s.solution)) {
    body += `${s.problem ? `<h2>01. The Problem &amp; Observed Symptoms</h2><p>${esc(s.problem)}</p>` : ""}
${s.rootCause ? `<h2>02. Root Cause Investigation</h2><p>${esc(s.rootCause)}</p>` : ""}
${s.solution ? `<h2>03. Architectural Redesign &amp; Fix</h2><p>${esc(s.solution)}</p>` : ""}`;
  } else if (post.content) {
    body += `<p>${esc(post.content)}</p>`;
  }

  const takeaways = Array.isArray(s) ? post.takeaways : (s && s.takeaways);
  if (Array.isArray(takeaways) && takeaways.length > 0) {
    body += `<h2>Key Engineering Takeaways</h2><ul>${takeaways.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>`;
  }

  return shell(`<nav aria-label="Breadcrumb">${internal("/", "Home")} / ${internal("/blog", "Blog")} / ${esc(post.title)}</nav>
<article>
<h1>${esc(post.title)}</h1>
<p>${esc(post.subtitle)}</p>
<p>${esc(post.date)} &middot; ${esc(post.readTime)} &middot; By ${esc(profileData.name)}</p>
${body}
</article>
${
  related.length
    ? `<h2>Related engineering notes</h2>${articleListHtml(related)}`
    : ""
}
<p>Questions about this implementation? ${internal("/contact", "Get in touch")} or see ${a("https://github.com/santusht06", "GitHub")}.</p>`);
};

const buildNotFoundShell = () =>
  shell(`<h1>Page not found</h1>
<p>The page you are looking for does not exist. Try the ${internal("/", "homepage")}, the ${internal("/blog", "engineering blog")} or the ${internal("/resume", "resume")}.</p>`);

/* -------------------------------------------------------------------------- */
/* Page assembly                                                              */
/* -------------------------------------------------------------------------- */

const renderPage = ({ canonicalPath, title, description, shellHtml, graph, ogType = "website", noindex = false, extraHead = "" }) => {
  const url = `${SITE_URL}${canonicalPath}`;
  let html = template;

  html = setTag(html, /<title>[\s\S]*?<\/title>/i, `<title>${esc(title)}</title>`, "title");
  html = setTag(html, /<meta name="description" content="[^"]*" \/>/i, `<meta name="description" content="${esc(description)}" />`, "description");
  html = setTag(html, /<link rel="canonical" href="[^"]*" \/>/i, `<link rel="canonical" href="${url}" />`, "canonical");
  html = setTag(
    html,
    /<meta name="robots" content="[^"]*" \/>/i,
    `<meta name="robots" content="${noindex ? "noindex, nofollow" : "index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1"}" />`,
    "robots"
  );
  html = setTag(html, /<meta property="og:type" content="[^"]*" \/>/i, `<meta property="og:type" content="${ogType}" />`, "og:type");
  html = setTag(html, /<meta property="og:title" content="[^"]*" \/>/i, `<meta property="og:title" content="${esc(title)}" />`, "og:title");
  html = setTag(html, /<meta property="og:description" content="[^"]*" \/>/i, `<meta property="og:description" content="${esc(description)}" />`, "og:description");
  html = setTag(html, /<meta property="og:url" content="[^"]*" \/>/i, `<meta property="og:url" content="${url}" />`, "og:url");
  html = setTag(html, /<meta name="twitter:title" content="[^"]*" \/>/i, `<meta name="twitter:title" content="${esc(title)}" />`, "twitter:title");
  html = setTag(html, /<meta name="twitter:description" content="[^"]*" \/>/i, `<meta name="twitter:description" content="${esc(description)}" />`, "twitter:description");
  html = setTag(html, /<meta name="twitter:url" content="[^"]*" \/>/i, `<meta name="twitter:url" content="${url}" />`, "twitter:url");

  if (graph) {
    const json = JSON.stringify(graph).replace(/</g, "\\u003c");
    html = setTag(
      html,
      /<\/head>/i,
      `<script type="application/ld+json" id="dynamic-seo-schema">${json}</script>\n</head>`,
      "</head>"
    );
  }

  if (extraHead) {
    html = setTag(
      html,
      /<\/head>/i,
      `${extraHead}\n</head>`,
      "</head>"
    );
  }

  html = setTag(html, /<div id="root"><\/div>/, `<div id="root">${shellHtml}</div>`, "#root");
  return html;
};

/** Indexable pages written this build: canonical path -> content fingerprint. */
const pages = new Map();
const fingerprint = (...parts) =>
  createHash("sha256").update(parts.join("\u0000")).digest("hex").slice(0, 16);

const writeRoute = (canonicalPath, html, fileOverride) => {
  const clean = canonicalPath === "/" ? "" : canonicalPath.replace(/^\//, "");
  const target =
    fileOverride ||
    (clean === ""
      ? templatePath
      : path.join(distDir, clean, "index.html"));
  fs.mkdirSync(path.dirname(target), { recursive: true });
  fs.writeFileSync(target, html, "utf-8");
  console.log(`✓ ${canonicalPath.padEnd(48)} -> ${path.relative(distDir, target)}`);
};

console.log("⚡ Generating static SEO pages...");

const warnings = [];
const check = (p, title, description) => {
  if (title.length > 65) warnings.push(`${p}: title is ${title.length} chars (>65)`);
  if (description.length > 165) warnings.push(`${p}: description is ${description.length} chars (>165)`);
  if (description.length < 70) warnings.push(`${p}: description is only ${description.length} chars`);
};

/* Static pages */
for (const key of Object.keys(PAGES)) {
  const meta = getPageMeta(key);
  check(key, meta.title, meta.description);
  const extraHead =
    key === "/blog"
      ? `<script>window.__INITIAL_BLOGS__ = ${JSON.stringify(
          blogs.map((b) => ({
            id: b.id,
            slug: b.id,
            title: b.title,
            subtitle: b.subtitle,
            date: b.date,
            readTime: b.readTime || b.read_time,
            categories: b.categories,
            cover_image: b.cover_image,
            created_at: b.created_at,
            updated_at: b.updated_at,
            is_published: true,
          }))
        ).replace(/</g, "\\u003c")};</script>`
      : "";
  const shellHtml = buildShell[key] ? buildShell[key]() : buildShell["/"]();
  pages.set(key, { hash: fingerprint(meta.title, meta.description, shellHtml) });
  writeRoute(
    key,
    renderPage({
      canonicalPath: key,
      title: meta.title,
      description: meta.description,
      shellHtml,
      graph: buildGraph(key),
      extraHead,
    })
  );
}

/* Blog posts */
for (const post of blogs) {
  const key = toCanonicalPath(`/blog/${post.id}`);
  const meta = getPostMeta(post);
  check(key, meta.title, meta.description);
  const extraHead = `<script>window.__INITIAL_POST__ = ${JSON.stringify({
    ...post,
    slug: post.id,
  }).replace(/</g, "\\u003c")};</script>`;
  const shellHtml = buildPostShell(post);
  pages.set(key, {
    hash: fingerprint(meta.title, meta.description, shellHtml),
    updated: maxIso(toIsoDate(post.date), toIsoDate(post.updated_at)),
  });
  writeRoute(
    key,
    renderPage({
      canonicalPath: key,
      title: meta.title,
      description: meta.description,
      shellHtml,
      graph: buildGraph(key, { post }),
      ogType: "article",
      extraHead,
    })
  );
}

/* 404 (served by Vercel/nginx 404.html; noindex, no schema) */
writeRoute(
  "/404",
  renderPage({
    canonicalPath: "/404",
    title: `Page not found | ${SITE_NAME}`,
    description: "The page you are looking for does not exist.",
    shellHtml: buildNotFoundShell(),
    graph: null,
    noindex: true,
  }),
  path.join(distDir, "404.html")
);

/* -------------------------------------------------------------------------- */
/* Indexing: content-hash lastmod + change list                               */
/* -------------------------------------------------------------------------- */

/** The manifest of the deploy currently live in production, if reachable. */
const fetchPreviousManifest = async () => {
  try {
    const res = await fetch(`${SITE_URL}/seo-manifest.json?ts=${Date.now()}`, {
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return null;
    const json = await res.json();
    return json && typeof json.pages === "object" ? json : null;
  } catch {
    return null;
  }
};

const previous = await fetchPreviousManifest();
const dataFile = "frontend/src/data/portfolioData.js";

/** Best guess for a page's date on the very first run (no previous manifest). */
const firstRunDate = {
  "/": () => gitDate(dataFile, "frontend/src/pages/HomeView.jsx", "frontend/src/components/home"),
  "/blog": () => maxIso(...blogs.map((b) => toIsoDate(b.date)), gitDate("frontend/src/pages/BlogView.jsx")),
  "/resume": () => gitDate("frontend/public/Santusht_Kotai_Resume.pdf", "frontend/src/pages/ResumeView.jsx"),
  "/contact": () => gitDate("frontend/src/pages/ContactView.jsx"),
};

const manifestPages = {};
const changed = [];
for (const [p, { hash, updated }] of pages) {
  const prev = previous?.pages?.[p];
  let lastmod;
  if (prev && prev.hash === hash) {
    lastmod = prev.lastmod; // unchanged content keeps its date
  } else {
    // Posts carry an authoritative edit date; static pages changed "now".
    lastmod = updated || (previous ? today : firstRunDate[p]?.() || today);
    if (previous) changed.push(absoluteUrl(p));
  }
  manifestPages[p] = { hash, lastmod };
}
// URLs that existed in the last deploy but not in this one: tell IndexNow so
// they are recrawled (and dropped) quickly.
for (const p of Object.keys(previous?.pages || {})) {
  if (!pages.has(p)) changed.push(absoluteUrl(p));
}
// First deploy with this pipeline: submit everything once.
if (!previous) changed.push(...[...pages.keys()].map((p) => absoluteUrl(p)));

const manifest = {
  generated: new Date().toISOString(),
  commit: process.env.VERCEL_GIT_COMMIT_SHA || null,
  pages: manifestPages,
  changed: [...new Set(changed)],
};
fs.writeFileSync(path.join(distDir, "seo-manifest.json"), JSON.stringify(manifest, null, 2), "utf-8");
console.log(`✓ seo-manifest.json (${manifest.changed.length} changed of ${pages.size} URLs${previous ? "" : ", first run"})`);

/* IndexNow ownership proof: https://santusht.online/<key>.txt */
fs.writeFileSync(path.join(distDir, `${INDEXNOW_KEY}.txt`), INDEXNOW_KEY, "utf-8");

/* -------------------------------------------------------------------------- */
/* sitemap.xml — canonical, indexable, 200-OK URLs with trustworthy lastmod   */
/* -------------------------------------------------------------------------- */
// changefreq/priority are omitted on purpose: Google ignores both, and only
// uses lastmod when it is consistently accurate.

const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${Object.entries(manifestPages)
  .map(
    ([p, { lastmod }]) => `  <url>
    <loc>${absoluteUrl(p)}</loc>
    <lastmod>${lastmod}</lastmod>
  </url>`
  )
  .join("\n")}
</urlset>
`;
fs.writeFileSync(path.join(distDir, "sitemap.xml"), sitemap, "utf-8");
console.log(`✓ sitemap.xml (${pages.size} URLs)`);

/* -------------------------------------------------------------------------- */
/* llms.txt — concise, citable facts and page map for AI answer engines       */
/* -------------------------------------------------------------------------- */

const llms = `# ${profileData.name}

> ${profileData.name} is a backend and distributed systems engineer from ${profileData.location}. He builds FastAPI microservices, TypeScript apps on Cloudflare Workers, and secure, containerised infrastructure on AWS.

## Facts
- Current role: ${experiences[0].role} at ${experiences[0].company} (${experiences[0].period}, ${experiences[0].location})
- Previously: ${experiences[1].role} at ${experiences[1].company} (${experiences[1].period})
- Education: ${education.degree}, ${education.institution}
${achievements.map((x) => `- ${x.title} (${x.badge})`).join("\n")}
- Skills: ${[...new Set(Object.values(skillsData).flat())].slice(0, 24).join(", ")}

## Key pages
- [Home](${absoluteUrl("/")}): ${PAGES["/"].description}
- [Engineering blog](${absoluteUrl("/blog")}): ${PAGES["/blog"].description}
- [Resume](${absoluteUrl("/resume")}): ${PAGES["/resume"].description}
- [Contact](${absoluteUrl("/contact")}): ${PAGES["/contact"].description}

## Engineering articles
${blogs.map((b) => `- [${b.title}](${absoluteUrl(`/blog/${b.id}`)}): ${b.subtitle}`).join("\n")}

## Profiles
- [GitHub](https://github.com/santusht06)
- [LinkedIn](https://www.linkedin.com/in/santusht-kotai-8a4454323)
`;
fs.writeFileSync(path.join(distDir, "llms.txt"), llms, "utf-8");
console.log("✓ llms.txt");

if (warnings.length) {
  console.warn("\n⚠ SEO warnings:\n" + warnings.map((w) => `  - ${w}`).join("\n"));
}
console.log("✨ Prerendering complete: metadata, JSON-LD, crawlable HTML, sitemap, llms.txt, 404.");
