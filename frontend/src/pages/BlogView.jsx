import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { FiArrowRight, FiSearch } from "react-icons/fi";
import { motion as Motion, AnimatePresence } from "framer-motion";
import Footer from "../components/Footer";
import SEOHead from "../components/SEOHead";
import {
  Tabs,
  TabsList,
  TabsTab,
  TabsPanels,
  TabsPanel,
} from "@/components/animate-ui/components/base/tabs";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchBlogs,
  selectBlogs,
  selectCategoryCounts,
  selectBlogsStatus,
} from "@/store/slices/blogsSlice";
import { BlogListSkeleton } from "../components/BlogSkeleton";
import { getBlogCoverImage } from "@/lib/blogImage";

const BlogListItem = ({
  blog,
  isHovered,
  onHoverStart,
  onHoverEnd,
  canHover,
}) => {
  const articleRef = useRef(null);
  const titleRef = useRef(null);
  const [coords, setCoords] = useState({ x: 0, y: 0 });
  const coverImage = getBlogCoverImage(blog);

  const updatePosition = (clientX) => {
    if (!articleRef.current) return;
    const articleRect = articleRef.current.getBoundingClientRect();
    const titleRect = titleRef.current
      ? titleRef.current.getBoundingClientRect()
      : { top: articleRect.top, height: 28 };

    const relX = clientX - articleRect.left;
    const relY = titleRect.top - articleRect.top;
    const cardWidth = 300;
    const cardHeight = 160;
    const showAbove = titleRect.top + 100 + cardHeight > window.innerHeight;

    const targetX =
      relX + 20 + cardWidth > articleRect.width - 8
        ? relX - cardWidth - 20
        : relX + 20;

    const clampedX = Math.max(8, Math.min(targetX, articleRect.width - cardWidth - 8));
    const targetY = showAbove
      ? relY - cardHeight - 14
      : relY + (titleRect.height || 28) + 14;

    setCoords({ x: clampedX, y: targetY });
  };

  return (
    <article
      ref={articleRef}
      className={`blog-list-item group relative ${isHovered ? "z-30" : "z-0"}`}
      onMouseEnter={(e) => {
        if (!canHover) return;
        updatePosition(e.clientX);
        onHoverStart(blog.id);
      }}
      onMouseMove={(e) => {
        if (!canHover) return;
        updatePosition(e.clientX);
      }}
      onMouseLeave={onHoverEnd}
    >
      <Link
        to={`/blog/${blog.id}`}
        className="py-6 flex flex-col sm:flex-row sm:items-center justify-between gap-4 cursor-pointer hover-only:hover:bg-white/[0.03] px-4 rounded-[10px] transition-colors duration-150 block"
      >
        <div className="max-w-2xl">
          <div className="flex items-center gap-2.5 mb-2 flex-wrap">
            <span className="text-[11px] font-mono text-[var(--color-grey)]">
              {blog.date} · {blog.readTime}
            </span>
          </div>

          <h2
            ref={titleRef}
            className="text-lg sm:text-xl font-bold text-[#efefef] group-hover:text-[#ff98a2] transition-colors duration-150 leading-snug"
          >
            {blog.title}
          </h2>
          <p className="text-xs sm:text-sm text-[#b0b0b0] mt-1.5 leading-relaxed">
            {blog.subtitle}
          </p>

          <div className="flex flex-wrap gap-1.5 mt-3">
            {blog.categories
              ?.filter((c) => c !== "Incidents & ADRs")
              .map((c) => (
                <span
                  key={c}
                  className="text-[10px] font-mono px-2.5 py-0.5 rounded-full bg-white/[0.04] text-[#b0b0b0] border border-white/10"
                >
                  {c}
                </span>
              ))}
          </div>
        </div>

        <div className="flex items-center gap-1.5 text-xs font-mono text-[var(--color-grey)] group-hover:text-[#ff98a2] transition-colors duration-150 shrink-0 self-start sm:self-center">
          <span>READ REPORT</span>
          <FiArrowRight className="group-hover:translate-x-1 transition-transform duration-150 motion-reduce:transform-none" />
        </div>
      </Link>

      <AnimatePresence>
        {isHovered && canHover && (
          <Motion.div
            className="pointer-events-none absolute z-50 overflow-hidden rounded-[10px] shadow-2xl border border-[#ff98a2]/40 bg-[#080808]"
            style={{
              left: coords.x,
              top: coords.y,
              width: 300,
              height: 160,
            }}
            initial={{ opacity: 0, scale: 0.94 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.94 }}
            transition={{ duration: 0.22, ease: [0.19, 1, 0.22, 1] }}
          >
            <img
              src={coverImage}
              alt={blog.title}
              width={300}
              height={160}
              className="w-full h-full object-cover"
              loading="eager"
            />
          </Motion.div>
        )}
      </AnimatePresence>
    </article>
  );
};

export default function BlogView() {
  const dispatch = useDispatch();
  const blogList = useSelector(selectBlogs);
  const liveCategoryCounts = useSelector(selectCategoryCounts);
  const status = useSelector(selectBlogsStatus);
  const isLoading = (status === "loading" || status === "idle") && blogList.length === 0;

  const [selectedCategory, setSelectedCategory] = useState("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [hoveredBlogId, setHoveredBlogId] = useState(null);
  const [canHover, setCanHover] = useState(false);

  useEffect(() => {
    const mql = window.matchMedia("(hover: hover) and (min-width: 768px)");
    setCanHover(mql.matches);
    const handler = (e) => setCanHover(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, []);

  useEffect(() => {
    if (status === "idle") {
      dispatch(fetchBlogs());
    }
  }, [dispatch, status]);

  const categories = [
    { label: "ALL", key: "ALL" },
    { label: "BACKEND", key: "Backend" },
    { label: "DISTRIBUTED SYSTEMS", key: "Distributed Systems" },
    { label: "SECURITY", key: "Security" },
    { label: "INFRASTRUCTURE", key: "Infrastructure" },
    { label: "AI ENGINEERING", key: "AI Engineering" },
    { label: "INCIDENTS & ADRS", key: "Incidents & ADRs" },
  ];

  const getCount = (key) => {
    if (liveCategoryCounts && liveCategoryCounts[key] !== undefined) {
      return liveCategoryCounts[key];
    }
    if (key === "ALL") return blogList.length;
    return blogList.filter((b) => b.categories?.includes(key)).length;
  };

  const filteredBlogs = blogList.filter((b) => {
    const matchesCategory =
      selectedCategory === "ALL" || b.categories?.includes(selectedCategory);
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      b.title?.toLowerCase().includes(q) ||
      b.subtitle?.toLowerCase().includes(q);
    return matchesCategory && matchesSearch;
  });

  return (
    <div className="w-full pt-[calc(var(--header-height)+40px)]">
      <SEOHead canonical="/blog" />

      <section className="dr-layout-block mb-10 md:mb-14">
        <h1 className="dr-h1 text-[var(--color-contrast)] leading-none">
          FIELD NOTES
        </h1>
        <p className="dr-h4 text-[var(--color-secondary)] mt-4 max-w-3xl">
          POST-MORTEMS, ADRS &amp; DISTRIBUTED SYSTEMS DEEP DIVES.
        </p>
      </section>

      <section className="dr-layout-block mb-16">
        <div className="mb-8 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="relative w-full md:w-80">
            <FiSearch className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[var(--color-grey)] text-sm pointer-events-none" />
            <input
              id="blog-search"
              name="blog-search"
              type="search"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search engineering articles..."
              aria-label="Search engineering articles"
              className="w-full h-10 rounded-full border border-white/15 bg-white/[0.04] pl-10 pr-4 text-xs font-mono text-[#efefef] placeholder-[#8c8c8c] focus:outline-none focus:border-[#ff98a2]"
            />
          </div>
        </div>

        <Tabs
          value={selectedCategory}
          onValueChange={setSelectedCategory}
          className="w-full"
        >
          <TabsList className="relative z-0 flex flex-wrap items-center justify-start gap-2 mb-8 bg-transparent border-0 p-0 h-auto">
            {categories.map((cat) => {
              const isSelected = selectedCategory === cat.key;
              const count = getCount(cat.key);
              return (
                <TabsTab
                  key={cat.key}
                  value={cat.key}
                  indicatorClassName="rounded-full bg-[#ff98a2] border border-[#ff98a2]"
                  className={`relative flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-[11px] font-mono transition-colors duration-150 cursor-pointer border ${
                    isSelected
                      ? "text-black font-semibold border-transparent"
                      : "bg-white/[0.04] text-[#b0b0b0] hover:text-[#efefef] border-white/15 hover:border-[#ff98a2]/50"
                  }`}
                >
                  <span>{cat.label}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.5 rounded-full ${
                      isSelected ? "bg-black/15 text-black" : "bg-white/10 text-[var(--color-grey)]"
                    }`}
                  >
                    {count}
                  </span>
                </TabsTab>
              );
            })}
          </TabsList>

          <TabsPanels className="relative z-20">
            <TabsPanel value={selectedCategory}>
              {isLoading ? (
                <BlogListSkeleton count={4} />
              ) : filteredBlogs.length === 0 ? (
                <div className="py-12 text-center text-[var(--color-grey)] font-mono text-sm">
                  {selectedCategory !== "ALL" || searchQuery
                    ? "No articles match the current filter."
                    : "Articles are loading..."}
                </div>
              ) : (
                <div className="blog-list blog-list-container divide-y divide-white/10 border-y border-white/10 relative">
                  {filteredBlogs.map((b) => (
                    <BlogListItem
                      key={b.id}
                      blog={b}
                      isHovered={hoveredBlogId === b.id}
                      onHoverStart={setHoveredBlogId}
                      onHoverEnd={() => setHoveredBlogId(null)}
                      canHover={canHover}
                    />
                  ))}
                </div>
              )}
            </TabsPanel>
          </TabsPanels>
        </Tabs>
      </section>

      <Footer />
    </div>
  );
}
