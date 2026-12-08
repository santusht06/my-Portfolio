/**
 * seoSchema.js
 * ---------------------------------------------------------------------------
 * Single source of truth for SEO metadata + JSON-LD + Google Sitelinks Architecture.
 *
 * Used by BOTH:
 *   - scripts/prerender.js  (Node, build time → static HTML for every crawler)
 *   - components/SEOHead.jsx (browser, runtime → SPA navigation)
 *
 * Keep this file free of JSX, aliases ("@/") and browser globals so it stays
 * importable from plain Node ESM.
 */
import { profileData, education, faqData } from "../data/portfolioData.js";

export const SITE_URL = "https://santusht.online";
export const SITE_NAME = "Santusht Kotai";
export const OG_IMAGE = `${SITE_URL}/og-image.jpg`;
export const OG_IMAGE_WIDTH = 1200;
export const OG_IMAGE_HEIGHT = 630;
export const OG_IMAGE_ALT =
  "Santusht Kotai — Software Engineer, Backend & Distributed Systems";
export const AVATAR_IMAGE = `${SITE_URL}/avatar-anime.png`;
export const FAVICON_512 = `${SITE_URL}/favicon-512x512.png`;

export const PERSON_ID = `${SITE_URL}/#person`;
export const WEBSITE_ID = `${SITE_URL}/#website`;
export const FAQ_ID = `${SITE_URL}/#faqpage`;

/** IndexNow key; the same value is served at /<key>.txt to prove ownership. */
export const INDEXNOW_KEY = "5d7ccc62311638d4a9795fd4e6a52f06";

/* -------------------------------------------------------------------------- */
/* Post registry                                                              */
/* -------------------------------------------------------------------------- */

/**
 * Blog posts live in Supabase, not in portfolioData. The build (prerender.js)
 * registers the fetched list with setPosts(); in the browser the prerendered
 * pages inline it as window.__INITIAL_BLOGS__, so runtime metadata matches.
 */
let POSTS =
  typeof window !== "undefined" && Array.isArray(window.__INITIAL_BLOGS__)
    ? window.__INITIAL_BLOGS__
    : [];

export const setPosts = (posts) => {
  POSTS = Array.isArray(posts) ? posts : [];
};
export const getPosts = () => POSTS;

/* -------------------------------------------------------------------------- */
/* URL helpers                                                                */
/* -------------------------------------------------------------------------- */

/**
 * Canonical form used everywhere (sitemap, <link rel=canonical>, og:url,
 * JSON-LD): leading slash, NO trailing slash for subpaths to match Vercel cleanUrls
 * and prevent 308 redirect loops.
 */
export const toCanonicalPath = (input = "/") => {
  const clean = String(input).split("#")[0].split("?")[0] || "/";
  const withLeading = clean.startsWith("/") ? clean : `/${clean}`;
  if (withLeading === "/" || withLeading === "") return "/";
  return withLeading.replace(/\/+$/, "");
};

export const absoluteUrl = (path = "/") => {
  const p = toCanonicalPath(path);
  return `${SITE_URL}${p === "/" ? "/" : p}`;
};

/* -------------------------------------------------------------------------- */
/* Formatting helpers                                                         */
/* -------------------------------------------------------------------------- */

/** "March 04, 2026" | "2026-03-04T…" → "2026-03-04" (timezone-safe). */
export const toIsoDate = (value) => {
  if (!value) return null;
  const str = String(value).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) return str.slice(0, 10);
  const parsed = new Date(`${str} 12:00:00 UTC`);
  if (Number.isNaN(parsed.getTime())) return null;
  return parsed.toISOString().slice(0, 10);
};

/** "8 min read" → "PT8M" */
export const readTimeToIso = (value) => {
  const match = /(\d+)/.exec(value || "");
  return match ? `PT${match[1]}M` : undefined;
};

/** Append brand only when the full title still fits a ~62 char SERP budget. */
export const brandTitle = (title) => {
  if (title.includes(SITE_NAME)) return title;
  const suffix = ` — ${SITE_NAME}`;
  return title.length + suffix.length <= 62 ? `${title}${suffix}` : title;
};

/** Plain visible text of an article (for wordCount). Handles both section shapes. */
export const getPostText = (post) => {
  const s = post?.sections;
  const items = Array.isArray(s) ? s : Array.isArray(s?.items) ? s.items : null;
  if (items) {
    return [post.overview, s?.tldr, ...items.flatMap((x) => [x.heading, x.body || x.content, x.callout])]
      .filter(Boolean)
      .join(" ");
  }
  if (s && typeof s === "object") {
    return [s.tldr, s.problem, s.rootCause, s.solution, ...(s.takeaways || [])].filter(Boolean).join(" ");
  }
  return post?.content || "";
};

/** Absolute URL for an image path, or null. */
const absoluteImage = (src) => {
  if (!src || typeof src !== "string") return null;
  if (/^https?:\/\//.test(src)) return src;
  return `${SITE_URL}${src.startsWith("/") ? "" : "/"}${src}`;
};

/* -------------------------------------------------------------------------- */
/* Page registry — titles/descriptions tuned for intent + CTR + Sitelinks      */
/* -------------------------------------------------------------------------- */

export const PAGES = {
  "/": {
    title: "Santusht Kotai — Backend & Distributed Systems Engineer",
    description:
      "Santusht Kotai is a backend engineer from Indore, India, building FastAPI microservices, TypeScript apps on Cloudflare Workers, and secure AWS infrastructure.",
    h1: "Santusht Kotai — Backend & Distributed Systems Engineer",
    breadcrumb: "Home",
  },
  "/blog": {
    title: "Engineering Blog: Post-Mortems & ADRs — Santusht Kotai",
    description:
      "Production post-mortems, architecture decision records and deep dives on FastAPI, Redis, PostgreSQL, Docker sandboxes and distributed systems.",
    h1: "Engineering Blog & Field Notes",
    breadcrumb: "Blog",
  },
  "/resume": {
    title: "Resume — Santusht Kotai, Backend Software Engineer",
    description:
      "Resume of Santusht Kotai, backend software engineer: FastAPI, TypeScript, React, PostgreSQL, Redis, Docker, Kubernetes, AWS and Cloudflare Workers.",
    h1: "Resume",
    breadcrumb: "Resume",
  },
  "/contact": {
    title: "Contact — Santusht Kotai, Backend Engineer",
    description:
      "Contact Santusht Kotai for backend engineering roles, API and distributed systems work, or remote collaboration across North America and IST time zones.",
    h1: "Get in Touch",
    breadcrumb: "Contact",
  },
};

export const getPostMeta = (post) => ({
  title: brandTitle(post.title),
  description: post.subtitle,
  h1: post.title,
  breadcrumb: post.title,
});

export const getPostBySlug = (slug) => POSTS.find((b) => b.id === slug);

/** Resolve metadata for any canonical path (static pages + posts). */
export const getPageMeta = (path) => {
  const canonical = toCanonicalPath(path);
  if (PAGES[canonical]) {
    return { ...PAGES[canonical], title: brandTitle(PAGES[canonical].title) };
  }
  const match = /^\/blog\/([^/]+)$/.exec(canonical);
  if (match) {
    const post = getPostBySlug(match[1]);
    if (post) return getPostMeta(post);
  }
  return null;
};

/**
 * Related articles for internal linking: most shared topic tags first, then
 * the most recent posts, so every article links to `limit` others.
 */
export const getRelatedPosts = (post, limit = 3) => {
  const topics = (post.categories || []).filter((c) => c !== "Incidents & ADRs");
  const byDate = (x, y) => (toIsoDate(y.date) || "").localeCompare(toIsoDate(x.date) || "");
  return POSTS.filter((b) => b.id !== post.id)
    .map((b) => ({ post: b, score: (b.categories || []).filter((c) => topics.includes(c)).length }))
    .sort((x, y) => y.score - x.score || byDate(x.post, y.post))
    .slice(0, limit)
    .map((r) => r.post);
};

/* -------------------------------------------------------------------------- */
/* JSON-LD builders (Google Rich Snippets & Sitelinks Architecture)           */
/* -------------------------------------------------------------------------- */

const SAME_AS = [
  "https://github.com/santusht06",
  "https://www.linkedin.com/in/santusht-kotai-8a4454323",
  "https://www.instagram.com/santusht.online",
  "https://www.threads.com/@santusht_09",
];

const KNOWS_ABOUT = [
  "Backend Engineering",
  "Full-Stack Engineering",
  "Distributed Systems",
  "Microservices",
  "FastAPI",
  "Python",
  "TypeScript",
  "React",
  "Cloudflare Workers",
  "PostgreSQL",
  "Redis",
  "Docker",
  "Kubernetes",
  "AWS",
  "OAuth 2.0",
  "API Security",
];

export const buildPerson = () => ({
  "@type": "Person",
  "@id": PERSON_ID,
  name: profileData.name,
  alternateName: ["Santusht", "santusht06"],
  url: `${SITE_URL}/`,
  image: AVATAR_IMAGE,
  email: `mailto:${profileData.email}`,
  jobTitle: "Backend Software Engineer",
  description:
    "Backend and distributed systems engineer from Indore, India: Python/FastAPI, TypeScript, PostgreSQL, Redis, Docker, Kubernetes, AWS and Cloudflare Workers.",
  worksFor: {
    "@type": "Organization",
    name: "Lowebuys",
  },
  alumniOf: {
    "@type": "CollegeOrUniversity",
    name: education.institution.split(",")[0].trim(),
  },
  knowsAbout: KNOWS_ABOUT,
  award: [
    "Buildverse Education Technology Hackathon — Winner 2026",
    "LeetCode Knight (Top 1.2% Globally)",
  ],
  address: {
    "@type": "PostalAddress",
    addressLocality: "Indore",
    addressRegion: "Madhya Pradesh",
    addressCountry: "IN",
  },
  sameAs: SAME_AS,
});

export const buildWebSite = () => ({
  "@type": "WebSite",
  "@id": WEBSITE_ID,
  url: `${SITE_URL}/`,
  name: SITE_NAME,
  alternateName: [
    "Santusht",
    "santusht.online",
    "santusht06",
    "Santusht Kotai — Portfolio",
  ],
  description:
    "Portfolio and engineering blog of Santusht Kotai, backend and distributed systems engineer.",
  inLanguage: "en",
  publisher: { "@id": PERSON_ID },
  image: AVATAR_IMAGE,
  hasPart: [
    {
      "@type": "WebPage",
      "@id": `${absoluteUrl("/blog")}#webpage`,
      name: "Engineering Blog",
      url: absoluteUrl("/blog"),
    },
    {
      "@type": "WebPage",
      "@id": `${absoluteUrl("/resume")}#webpage`,
      name: "Resume",
      url: absoluteUrl("/resume"),
    },
    {
      "@type": "WebPage",
      "@id": `${absoluteUrl("/contact")}#webpage`,
      name: "Contact",
      url: absoluteUrl("/contact"),
    },
  ],
});

/**
 * FAQPage structured data for rich FAQ expandable cards in Google Search
 */
export const buildFAQPage = () => {
  const faqs = faqData || [];
  if (!faqs.length) return null;
  return {
    "@type": "FAQPage",
    "@id": FAQ_ID,
    mainEntity: faqs.map((item) => ({
      "@type": "Question",
      name: item.question,
      acceptedAnswer: {
        "@type": "Answer",
        text: item.answer,
      },
    })),
  };
};

const buildBreadcrumb = (items) => ({
  "@type": "BreadcrumbList",
  itemListElement: items.map((item, index) => ({
    "@type": "ListItem",
    position: index + 1,
    name: item.name,
    item: item.url,
  })),
});

export const buildBlogPosting = (post) => {
  const url = absoluteUrl(`/blog/${post.id}`);
  const published = toIsoDate(post.date) || toIsoDate(post.created_at);
  const modified = maxIso(published, toIsoDate(post.updated_at));
  const words = getPostText(post).split(/\s+/).filter(Boolean).length;
  const cover = absoluteImage(post.cover_image);
  return {
    "@type": "BlogPosting",
    "@id": `${url}#article`,
    url,
    mainEntityOfPage: { "@type": "WebPage", "@id": url },
    headline: post.title.slice(0, 110),
    description: post.subtitle,
    ...(published ? { datePublished: published } : {}),
    ...(modified ? { dateModified: modified } : {}),
    author: { "@type": "Person", "@id": PERSON_ID, name: profileData.name, url: `${SITE_URL}/` },
    publisher: { "@id": PERSON_ID },
    image: cover ? [cover, OG_IMAGE] : [OG_IMAGE],
    inLanguage: "en",
    isAccessibleForFree: true,
    isPartOf: { "@id": `${absoluteUrl("/blog")}#webpage` },
    articleSection: post.categories?.[0],
    keywords: (post.categories || []).join(", "),
    ...(words ? { wordCount: words } : {}),
    timeRequired: readTimeToIso(post.readTime || post.read_time),
  };
};

/** Latest of several ISO dates (YYYY-MM-DD), ignoring empties. */
export const maxIso = (...dates) => dates.filter(Boolean).sort().at(-1) || null;

/**
 * Full @graph for a canonical path. Pass `post` to override the static dataset
 * (used when an article is loaded from the API at runtime).
 */
export const buildGraph = (path, { post } = {}) => {
  const canonical = toCanonicalPath(path);
  const url = `${SITE_URL}${canonical === "/" ? "/" : canonical}`;
  const meta = getPageMeta(canonical);
  const graph = [buildPerson(), buildWebSite()];

  const slugMatch = /^\/blog\/([^/]+)$/.exec(canonical);
  const article = post || (slugMatch ? getPostBySlug(slugMatch[1]) : null);

  if (article) {
    graph.push(buildBlogPosting(article));
    graph.push(
      buildBreadcrumb([
        { name: "Home", url: `${SITE_URL}/` },
        { name: "Blog", url: absoluteUrl("/blog") },
        { name: article.title, url },
      ])
    );
    return { "@context": "https://schema.org", "@graph": graph };
  }

  if (!meta) return { "@context": "https://schema.org", "@graph": graph };

  const base = {
    "@id": `${url}#webpage`,
    url,
    name: meta.title,
    description: meta.description,
    inLanguage: "en",
    isPartOf: { "@id": WEBSITE_ID },
    primaryImageOfPage: {
      "@type": "ImageObject",
      url: OG_IMAGE,
      width: OG_IMAGE_WIDTH,
      height: OG_IMAGE_HEIGHT,
    },
  };

  if (canonical === "/") {
    graph.push({
      "@type": "ProfilePage",
      ...base,
      mainEntity: { "@id": PERSON_ID },
      about: { "@id": PERSON_ID },
    });
    // FAQ content is visible on the homepage, so it is marked up there.
    const faqPage = buildFAQPage();
    if (faqPage) graph.push(faqPage);
  } else if (canonical === "/blog") {
    graph.push({
      "@type": "CollectionPage",
      ...base,
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: POSTS.length,
        itemListElement: POSTS.map((b, i) => ({
          "@type": "ListItem",
          position: i + 1,
          url: absoluteUrl(`/blog/${b.id}`),
          name: b.title,
        })),
      },
    });
  } else if (canonical === "/contact") {
    graph.push({ "@type": "ContactPage", ...base, about: { "@id": PERSON_ID } });
  } else {
    graph.push({ "@type": "WebPage", ...base, about: { "@id": PERSON_ID } });
  }

  if (canonical !== "/") {
    graph.push(
      buildBreadcrumb([
        { name: "Home", url: `${SITE_URL}/` },
        { name: meta.breadcrumb, url },
      ])
    );
  }

  return { "@context": "https://schema.org", "@graph": graph };
};
