# SEO strategy — santusht.online

## Goals, in order

1. **Own the name.** Searches for "Santusht Kotai", "Santusht" and "santusht06" should
   show this site first, with its pages as sitelinks and a consistent profile
   (photo, role, links) across Google, Bing and AI answer engines.
2. **Rank the blog for long-tail engineering queries.** Each post targets one concrete
   problem ("non-root Docker sandbox for untrusted code", "Redis cache stampede
   prevention"). That is the realistic organic traffic for a personal site.
3. **Be the source AI assistants cite** when asked about Santusht: plain facts in
   `llms.txt`, matching JSON-LD, and crawlable text on every page.

The playful copy on the site is for humans. Titles, descriptions and structured data
stay plain and professional, because they are what shows up in search results.

## One entity, everywhere

Everything points at a single `Person` (`https://santusht.online/#person`), defined
once in `frontend/src/lib/seoSchema.js`:

- `sameAs` ties together GitHub, LinkedIn, Instagram and Threads. Profiles should link
  back to `https://santusht.online` so the connection runs both ways.
- Every page's JSON-LD graph references that `@id`: the home page is a `ProfilePage`
  about it, and every `BlogPosting` names it as author and publisher.
- Role and wording ("Backend & Distributed Systems Engineer") match the resume,
  LinkedIn headline and `llms.txt`. Change them together.

## Page roles

| URL | Search intent | Schema |
|---|---|---|
| `/` | Name searches | `ProfilePage` + `Person`, `FAQPage` (FAQ is visible on the page) |
| `/blog` | "Santusht Kotai blog", topic hub | `CollectionPage` listing every post |
| `/blog/<slug>` | Long-tail engineering problems | `BlogPosting` + `BreadcrumbList`, 3 related-post links |
| `/resume` | Recruiters, "Santusht Kotai resume" | `WebPage` + breadcrumb, PDF link |
| `/contact` | Hiring and collaboration | `ContactPage` |

`/work` and `/projects` 308-redirect to `/resume`. Unknown URLs return a real 404 with
`noindex`.

## How pages are built for crawlers

`npm run build` runs `vite build`, then `scripts/prerender.js`, which writes real HTML
for every route. Each page gets:

- its title, meta description, canonical URL and social tags;
- the JSON-LD graph;
- a semantic text version of the page (`h1`, sections, internal links).

React replaces that text when the app loads. Crawlers that don't run JavaScript still
see the full content.

Blog posts come from Supabase at build time. A **production build fails** if Supabase
is unreachable or returns no posts, so a bad fetch can never publish a site with no
articles and an empty sitemap.

## Indexing algorithm

1. **Fingerprint.** Each indexable URL gets a hash of its title, description and
   visible HTML.
2. **Compare.** The build fetches the live `/seo-manifest.json`, which holds the last
   production deploy's hashes and dates.
3. **Date honestly.**
   - Unchanged hash: keep the old `lastmod`.
   - Changed post: use its Supabase `updated_at`.
   - Changed static page: use the build date.

   Google only trusts `lastmod` when it is consistently accurate, so it never moves
   without a real change. `changefreq` and `priority` are left out because Google
   ignores them.
4. **List changes.** URLs that changed, appeared or disappeared go into the
   manifest's `changed` list.
5. **Notify after go-live.** When Vercel reports the production deploy as live,
   `.github/workflows/indexing.yml` runs `scripts/notify-indexing.js`. It waits until
   the live manifest is from that commit, then:
   - **IndexNow:** submits only the changed URLs. This covers Bing, Yandex, Seznam and
     Naver; Bing also powers DuckDuckGo and ChatGPT search. The key file is
     `/5d7ccc62311638d4a9795fd4e6a52f06.txt`.
   - **Google:** resubmits `sitemap.xml` through the Search Console API. Google has no
     URL ping for normal pages: the sitemap ping was retired in 2023, and the Indexing
     API is only allowed for job postings and livestreams. This step needs the
     `GSC_SERVICE_ACCOUNT_JSON` secret (setup below).

A deploy that changes nothing submits nothing.

## Crawl rules

`frontend/public/robots.txt` allows everything public. It blocks the non-content API
(`/api/`, except `/api/v1/blogs`, which renderers need) and the SEO-tool scrapers.
Tracking parameters are handled by canonical tags, not robots rules. If robots blocked
those URLs, Google couldn't see their canonical tags.

Cloudflare's **managed robots.txt** (AI Crawl Control) puts its own rules in front of
that file on the live site:

- `Content-Signal: search=yes,ai-train=no,use=reference`;
- blocks for AI *training* crawlers (GPTBot, ClaudeBot, CCBot, Google-Extended,
  Applebot-Extended, meta-externalagent and others).

Search and citation crawlers stay allowed: Googlebot, Bingbot, OAI-SearchBot,
Claude-SearchBot and PerplexityBot. The site can be found and cited by AI assistants
but isn't used for training. Change this in the Cloudflare dashboard (AI Crawl
Control), not in the repo.

## One-time setup (manual)

1. **Google Search Console:** add the Domain property `santusht.online` (DNS TXT
   record in Cloudflare) and submit `https://santusht.online/sitemap.xml`.
2. **Google API access for the workflow:**
   - In Google Cloud, create a service account, enable the "Google Search Console API"
     and download a JSON key.
   - In Search Console, open Settings → Users and permissions and add the service
     account's email as an **Owner**.
   - Save the key as the GitHub secret `GSC_SERVICE_ACCOUNT_JSON`.
3. **Bing Webmaster Tools:** import the site from Search Console. IndexNow then works
   with no extra setup.
4. **Cloudflare Worker deploys:** add a `CLOUDFLARE_API_TOKEN` secret ("Edit Cloudflare
   Workers" template). Until then the deploy job skips the Worker with a warning.

## Writing checklist for a new post

- Title of 65 characters or fewer, with the problem stated plainly (the build warns
  when longer).
- Subtitle of 120–160 characters; it becomes the meta description.
- At least one specific, searchable phrase in the title and first paragraph.
- Categories set, so the related-post links are relevant.
- Publish in Supabase, then trigger a deploy (push or Vercel redeploy). The pipeline
  above does the rest.
