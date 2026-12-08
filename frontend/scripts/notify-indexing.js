/* global process */
/**
 * notify-indexing.js — runs after Vercel promotes a production deploy
 * (.github/workflows/indexing.yml). Reads the live seo-manifest.json written by
 * prerender.js and tells search engines about exactly what changed:
 *
 *   - IndexNow (Bing, Yandex, Seznam, Naver; Bing also feeds DuckDuckGo and
 *     ChatGPT search): submits the changed/removed URLs. No credentials needed;
 *     ownership is proven by https://santusht.online/<INDEXNOW_KEY>.txt.
 *   - Google: Google has no URL ping for ordinary pages (the sitemap ping was
 *     retired in 2023 and the Indexing API is only for job postings and
 *     livestreams). The supported route is resubmitting the sitemap through
 *     the Search Console API, done here when GSC_SERVICE_ACCOUNT_JSON is set.
 *
 * Env: DEPLOY_SHA (optional, waits until the live manifest is from this commit),
 *      GSC_SERVICE_ACCOUNT_JSON (optional), GSC_SITE (default sc-domain:santusht.online),
 *      DRY_RUN=1 (print instead of sending).
 */
import { createSign } from "crypto";
import { SITE_URL, INDEXNOW_KEY } from "../src/lib/seoSchema.js";

const DRY_RUN = process.env.DRY_RUN === "1";
const DEPLOY_SHA = process.env.DEPLOY_SHA || "";
const GSC_SITE = process.env.GSC_SITE || "sc-domain:santusht.online";
const SITEMAP_URL = `${SITE_URL}/sitemap.xml`;

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

/** Live manifest, waiting (up to ~2 min) for the CDN to serve this deploy's copy. */
async function loadManifest() {
  for (let attempt = 1; attempt <= 12; attempt++) {
    const res = await fetch(`${SITE_URL}/seo-manifest.json?ts=${Date.now()}`, {
      headers: { "cache-control": "no-cache" },
    });
    if (res.ok) {
      const manifest = await res.json();
      if (!DEPLOY_SHA || !manifest.commit || manifest.commit === DEPLOY_SHA) return manifest;
      console.log(`Live manifest is from ${manifest.commit?.slice(0, 7)}, waiting for ${DEPLOY_SHA.slice(0, 7)}…`);
    } else {
      console.log(`seo-manifest.json returned ${res.status}, retrying…`);
    }
    await sleep(10_000);
  }
  throw new Error("Live seo-manifest.json never matched this deploy");
}

async function submitIndexNow(urls) {
  const body = {
    host: new URL(SITE_URL).host,
    key: INDEXNOW_KEY,
    keyLocation: `${SITE_URL}/${INDEXNOW_KEY}.txt`,
    urlList: urls,
  };
  if (DRY_RUN) return console.log("[dry run] IndexNow:", JSON.stringify(body, null, 2));
  const res = await fetch("https://api.indexnow.org/indexnow", {
    method: "POST",
    headers: { "content-type": "application/json; charset=utf-8" },
    body: JSON.stringify(body),
  });
  // 200 = accepted, 202 = accepted pending key validation.
  if (res.status !== 200 && res.status !== 202) {
    throw new Error(`IndexNow responded ${res.status}: ${await res.text()}`);
  }
  console.log(`✓ IndexNow accepted ${urls.length} URL(s) (${res.status})`);
}

/** OAuth access token for a service account (JWT bearer grant, no SDK). */
async function googleAccessToken(serviceAccount) {
  const now = Math.floor(Date.now() / 1000);
  const b64 = (obj) => Buffer.from(JSON.stringify(obj)).toString("base64url");
  const unsigned = `${b64({ alg: "RS256", typ: "JWT" })}.${b64({
    iss: serviceAccount.client_email,
    scope: "https://www.googleapis.com/auth/webmasters",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  })}`;
  const signature = createSign("RSA-SHA256").update(unsigned).sign(serviceAccount.private_key, "base64url");
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "content-type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: `${unsigned}.${signature}`,
    }),
  });
  if (!res.ok) throw new Error(`Google token request failed ${res.status}: ${await res.text()}`);
  return (await res.json()).access_token;
}

async function submitSitemapToGoogle() {
  const raw = process.env.GSC_SERVICE_ACCOUNT_JSON;
  if (!raw) {
    console.log("• Google: GSC_SERVICE_ACCOUNT_JSON not set, skipping sitemap resubmission");
    return;
  }
  const endpoint = `https://www.googleapis.com/webmasters/v3/sites/${encodeURIComponent(GSC_SITE)}/sitemaps/${encodeURIComponent(SITEMAP_URL)}`;
  if (DRY_RUN) return console.log(`[dry run] Google: PUT ${endpoint}`);
  const token = await googleAccessToken(JSON.parse(raw));
  const res = await fetch(endpoint, { method: "PUT", headers: { authorization: `Bearer ${token}` } });
  if (!res.ok) throw new Error(`Search Console responded ${res.status}: ${await res.text()}`);
  console.log(`✓ Google Search Console: resubmitted ${SITEMAP_URL} for ${GSC_SITE}`);
}

const manifest = await loadManifest();
const urls = manifest.changed || [];
if (urls.length === 0) {
  console.log("Nothing changed in this deploy; no submissions.");
  process.exit(0);
}
console.log(`${urls.length} changed URL(s):\n${urls.map((u) => `  ${u}`).join("\n")}`);

let failed = false;
for (const task of [() => submitIndexNow(urls), submitSitemapToGoogle]) {
  try {
    await task();
  } catch (err) {
    failed = true;
    console.error(`✘ ${err.message}`);
  }
}
process.exit(failed ? 1 : 0);
