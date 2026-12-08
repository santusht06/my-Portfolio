/**
 * Blog API Client
 * Primary path: Cloudflare Worker Backend API (/api/v1/blogs).
 * Fallback path: Direct read-only Supabase PostgREST query when running
 * standalone frontend previews without a local Cloudflare Worker process.
 */

const API_BASE = (import.meta.env.VITE_API_URL || "").replace(/\/+$/, "");
const SUPABASE_URL = "https://bcehjzwewfwoalrcuvba.supabase.co";
const SUPABASE_ANON_KEY = "sb_publishable_dBbibk3qK-DEgDNhMbLxQw_x3satGKo";

// In standalone `vite preview` on localhost without a configured worker URL, skip `/api` to avoid 500 noise
const SKIP_LOCAL_PROXY =
  typeof window !== "undefined" &&
  import.meta.env.PROD &&
  !API_BASE &&
  ["localhost", "127.0.0.1"].includes(window.location.hostname);

const supabaseHeaders = {
  apikey: SUPABASE_ANON_KEY,
  Authorization: `Bearer ${SUPABASE_ANON_KEY}`,
};

const formatBlog = (blog) => {
  if (!blog) return null;
  return {
    ...blog,
    slug: blog.id,
    readTime: blog.read_time || blog.readTime || "5 min read",
    isPublished: blog.is_published !== undefined ? blog.is_published : true,
    createdAt: blog.created_at || blog.createdAt,
    updatedAt: blog.updated_at || blog.updatedAt,
  };
};

/**
 * Fetch all published blogs via Cloudflare Worker backend API,
 * falling back cleanly to public Supabase REST if the worker proxy is unavailable.
 */
export async function getBlogs({ limit = 50, sort = "created_at" } = {}) {
  if (!SKIP_LOCAL_PROXY) {
    try {
      const res = await fetch(`${API_BASE}/api/v1/blogs?limit=${limit}&sort=${sort}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && Array.isArray(json.data)) {
          return {
            blogs: json.data.map(formatBlog),
            categoryCounts: json.categoryCounts || null,
          };
        }
      }
    } catch {
      // Fall back to direct read-only Supabase REST query
    }
  }

  try {
    const sortCol = sort === "views" ? "views.desc" : "created_at.desc";
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/blogs?select=*&is_published=eq.true&order=${sortCol}&limit=${limit}`,
      { headers: supabaseHeaders }
    );
    if (res.ok) {
      const raw = await res.json();
      const blogs = (raw || []).map(formatBlog);
      const categoryCounts = { ALL: blogs.length };
      blogs.forEach((b) => {
        if (Array.isArray(b.categories)) {
          b.categories.forEach((cat) => {
            categoryCounts[cat] = (categoryCounts[cat] || 0) + 1;
          });
        }
      });
      return { blogs, categoryCounts };
    }
  } catch (err) {
    console.error("[Blog API] Fallback fetch failed:", err);
  }

  return { blogs: [], categoryCounts: null };
}

/**
 * Fetch a single blog by ID / slug via Cloudflare Worker backend API,
 * with public Supabase REST fallback.
 */
export async function getBlogBySlug(slug) {
  if (!slug) return null;

  if (!SKIP_LOCAL_PROXY) {
    try {
      const res = await fetch(`${API_BASE}/api/v1/blogs/${encodeURIComponent(slug)}`);
      if (res.ok) {
        const json = await res.json();
        if (json.success && json.data) {
          return formatBlog(json.data);
        }
      }
    } catch {
      // Fall back to direct read-only Supabase REST query
    }
  }

  try {
    const res = await fetch(
      `${SUPABASE_URL}/rest/v1/blogs?id=eq.${encodeURIComponent(slug)}&is_published=eq.true&select=*`,
      { headers: supabaseHeaders }
    );
    if (res.ok) {
      const list = await res.json();
      if (Array.isArray(list) && list.length > 0) {
        return formatBlog(list[0]);
      }
    }
  } catch (err) {
    console.error("[Blog API] Fallback fetch failed for slug:", slug, err);
  }

  return null;
}

/**
 * Increment blog likes counter via Cloudflare Worker backend API
 */
export async function likeBlog(slug) {
  if (!slug) return null;

  try {
    const res = await fetch(
      `${API_BASE}/api/v1/blogs/${encodeURIComponent(slug)}/like`,
      { method: "POST" }
    );
    if (res.ok) {
      const json = await res.json();
      if (json.success && typeof json.likes === "number") {
        return json.likes;
      }
    }
  } catch (err) {
    console.error("[Blog API] Error liking blog on backend worker:", slug, err);
  }

  return null;
}
