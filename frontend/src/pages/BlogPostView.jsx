import React, { useState, useEffect, useMemo } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import {
  FiArrowLeft,
  FiClock,
  FiCalendar,
  FiShare2,
  FiCheck,
  FiArrowRight,
  FiHeart,
} from "react-icons/fi";
import { profileData } from "@/data/portfolioData";
import SEOHead from "@/components/SEOHead";
import Footer from "@/components/Footer";
import { buildGraph, getPostMeta } from "@/lib/seoSchema";
import { toast } from "sonner";
import { useDispatch, useSelector } from "react-redux";
import {
  fetchBlogBySlugAsync,
  fetchBlogs,
  likeBlogAsync,
  selectCurrentPost,
  selectPostStatus,
  selectBlogs,
} from "@/store/slices/blogsSlice";
import { BlogPostSkeleton } from "@/components/BlogSkeleton";
import { getBlogCoverImage } from "@/lib/blogImage";

export default function BlogPostView() {
  const { slug } = useParams();
  const dispatch = useDispatch();
  const [copied, setCopied] = useState(false);
  const [liked, setLiked] = useState(false);

  const currentPost = useSelector(selectCurrentPost);
  const postStatus = useSelector(selectPostStatus);
  const allBlogs = useSelector(selectBlogs);

  const post =
    currentPost && (currentPost.id === slug || currentPost.slug === slug)
      ? currentPost
      : allBlogs.find((b) => b.id === slug || b.slug === slug) || null;

  const loading = (postStatus === "loading" || postStatus === "idle") && !post;

  useEffect(() => {
    if (slug) {
      if (!currentPost || (currentPost.id !== slug && currentPost.slug !== slug)) {
        dispatch(fetchBlogBySlugAsync(slug));
      }
      if (allBlogs.length === 0) {
        dispatch(fetchBlogs());
      }
    }
  }, [dispatch, slug, currentPost, allBlogs.length]);

  const related = useMemo(() => {
    if (!allBlogs.length || !slug) return [];
    return allBlogs.filter((b) => b.id !== slug).slice(0, 3);
  }, [allBlogs, slug]);

  const postMeta = post ? getPostMeta(post) : null;
  const coverImage = useMemo(() => getBlogCoverImage(post), [post]);
  const schema = useMemo(
    () => (post ? buildGraph(`/blog/${post.id}`, { post }) : null),
    [post]
  );

  if (loading) {
    return (
      <div className="pt-[calc(var(--header-height)+32px)]">
        <BlogPostSkeleton />
      </div>
    );
  }

  if (!post && postStatus === "failed") {
    return <Navigate to="/blog" replace />;
  }

  const handleShare = () => {
    if (navigator.share) {
      navigator
        .share({
          title: post.title,
          text: post.subtitle,
          url: window.location.href,
        })
        .catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      toast.success("Article link copied to clipboard");
      setTimeout(() => setCopied(false), 2000);
    }
  };

  const handleLike = () => {
    if (liked || !post?.id) return;
    setLiked(true);
    dispatch(likeBlogAsync(post.id));
  };

  const sectionsList = Array.isArray(post.sections)
    ? post.sections
    : Array.isArray(post.sections?.items)
    ? post.sections.items
    : null;

  const takeaways = Array.isArray(post.sections)
    ? post.takeaways
    : post.sections?.takeaways;

  return (
    <article className="w-full pt-[calc(var(--header-height)+40px)]">
      <SEOHead
        title={postMeta.title}
        description={postMeta.description}
        canonical={`/blog/${post.id}`}
        ogImage={coverImage}
        ogType="article"
        schema={schema}
      />

      <div className="max-w-3xl mx-auto px-4 sm:px-6 pb-16">
        <div className="flex items-center justify-between mb-8">
          <Link
            to="/blog"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-mono text-[#b0b0b0] hover:text-[#ff98a2] transition-colors group"
          >
            <FiArrowLeft className="group-hover:-translate-x-1 transition-transform" />
            <span>BACK TO FIELD NOTES</span>
          </Link>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handleLike}
              className={`inline-flex items-center gap-1.5 text-xs font-mono px-3 py-1.5 rounded-full border transition-colors cursor-pointer ${
                liked
                  ? "bg-[#ff98a2] text-black border-[#ff98a2]"
                  : "bg-white/[0.04] text-[#b0b0b0] border-white/15 hover:border-[#ff98a2]/60 hover:text-[#efefef]"
              }`}
            >
              <FiHeart className={liked ? "fill-current" : ""} />
              <span>{post.likes ?? 0}</span>
            </button>

            <button
              type="button"
              onClick={handleShare}
              className="inline-flex items-center gap-1.5 text-xs font-mono text-[#b0b0b0] hover:text-[#efefef] px-3 py-1.5 rounded-full bg-white/[0.04] border border-white/15 hover:border-[#ff98a2]/60 transition-colors cursor-pointer"
            >
              {copied ? <FiCheck className="text-[#ff98a2]" /> : <FiShare2 />}
              <span>{copied ? "COPIED" : "SHARE"}</span>
            </button>
          </div>
        </div>

        {/* Cover */}
        <div className="w-full mb-8 overflow-hidden rounded-[12px] border border-white/15 bg-[#080808]">
          <img
            src={coverImage}
            alt={post.title}
            className="w-full aspect-[1200/630] object-cover"
            loading="eager"
          />
        </div>

        <div className="flex items-center gap-2 mb-4 flex-wrap">
          {post.categories?.map((cat) => (
            <span
              key={cat}
              className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-[#ff98a2]/10 text-[#ff98a2] border border-[#ff98a2]/30"
            >
              #{cat}
            </span>
          ))}
        </div>

        <h1 className="text-2xl sm:text-4xl font-extrabold tracking-tight text-[#efefef] mb-3 leading-tight">
          {post.title}
        </h1>
        <p className="text-base sm:text-lg text-[#b0b0b0] font-mono leading-relaxed mb-6">
          {post.subtitle}
        </p>

        <div className="flex items-center gap-3 sm:gap-4 text-xs font-mono text-[var(--color-grey)] pb-6 border-b border-white/15 mb-8 flex-wrap">
          <span className="flex items-center gap-1.5">
            <FiCalendar />
            {post.date}
          </span>
          <span>·</span>
          <span className="flex items-center gap-1.5">
            <FiClock />
            {post.readTime}
          </span>
          <span>·</span>
          <span>By {profileData.name}</span>
        </div>

        <div className="space-y-8 text-[#efefef]/90">
          {(post.overview || (post.sections && !Array.isArray(post.sections) && post.sections.tldr)) && (
            <div className="p-5 rounded-[12px] bg-white/[0.03] border border-[#ff98a2]/30 font-mono text-xs sm:text-sm leading-relaxed">
              <div className="text-[11px] font-bold uppercase tracking-wider text-[#ff98a2] mb-2">
                OPERATIONAL OVERVIEW
              </div>
              <p className="whitespace-pre-line text-[#efefef]">
                {post.overview || post.sections.tldr}
              </p>
            </div>
          )}

          {sectionsList ? (
            sectionsList.map((sec, idx) => (
              <div key={idx} className="space-y-3">
                {sec.heading && (
                  <h2 className="text-lg sm:text-2xl font-bold text-[#efefef] tracking-tight mt-6">
                    {sec.heading}
                  </h2>
                )}
                <div className="text-sm sm:text-base text-[#b0b0b0] leading-relaxed whitespace-pre-line">
                  {sec.body || sec.content}
                </div>
                {sec.code && (
                  <pre
                    data-lenis-prevent
                    className="p-4 my-3 rounded-[10px] bg-[#080808] border border-white/15 font-mono text-xs sm:text-sm text-[#efefef] overflow-x-auto leading-relaxed"
                  >
                    <code>{sec.code}</code>
                  </pre>
                )}
                {sec.callout && (
                  <div className="p-4 my-3 rounded-[10px] bg-[#ff98a2]/10 border-l-2 border-[#ff98a2] text-xs sm:text-sm text-[#efefef] font-mono leading-relaxed">
                    {sec.callout}
                  </div>
                )}
              </div>
            ))
          ) : post.sections && typeof post.sections === "object" ? (
            <>
              {post.sections.problem && (
                <div className="space-y-2.5">
                  <h2 className="text-lg sm:text-xl font-bold text-[#efefef]">
                    01. The Problem &amp; Observed Symptoms
                  </h2>
                  <p className="text-sm sm:text-base text-[#b0b0b0] leading-relaxed whitespace-pre-line">
                    {post.sections.problem}
                  </p>
                </div>
              )}
              {post.sections.rootCause && (
                <div className="space-y-2.5 p-5 rounded-[10px] bg-[#ff98a2]/5 border border-[#ff98a2]/25">
                  <h2 className="text-base sm:text-lg font-bold text-[#ff98a2]">
                    02. Root Cause Investigation
                  </h2>
                  <p className="text-sm sm:text-base text-[#efefef]/90 leading-relaxed whitespace-pre-line">
                    {post.sections.rootCause}
                  </p>
                </div>
              )}
              {post.sections.solution && (
                <div className="space-y-2.5">
                  <h2 className="text-lg sm:text-xl font-bold text-[#efefef]">
                    03. Architectural Redesign &amp; Fix
                  </h2>
                  <p className="text-sm sm:text-base text-[#b0b0b0] leading-relaxed whitespace-pre-line">
                    {post.sections.solution}
                  </p>
                </div>
              )}
            </>
          ) : null}

          {(!post.sections || (Array.isArray(post.sections) && post.sections.length === 0)) &&
            post.content && (
              <p className="text-sm sm:text-base leading-relaxed whitespace-pre-line text-[#b0b0b0]">
                {post.content}
              </p>
            )}

          {Array.isArray(takeaways) && takeaways.length > 0 && (
            <div className="p-6 rounded-[12px] bg-white/[0.03] border border-white/15">
              <h3 className="text-base font-bold text-[#ff98a2] mb-3">
                Key Engineering Takeaways
              </h3>
              <ul className="space-y-2.5 text-xs sm:text-sm text-[#efefef] font-mono">
                {takeaways.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-2.5">
                    <span className="text-[#ff98a2] font-bold">0{idx + 1}.</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {related.length > 0 && (
          <section
            aria-labelledby="related-articles-heading"
            className="mt-14 pt-8 border-t border-white/15"
          >
            <h2
              id="related-articles-heading"
              className="dr-p-xs text-[var(--color-grey)] mb-4"
            >
              RELATED ENGINEERING NOTES
            </h2>
            <ul className="divide-y divide-white/10">
              {related.map((r) => (
                <li key={r.id}>
                  <Link
                    to={`/blog/${r.id}`}
                    className="group flex items-start justify-between gap-4 py-4 hover:bg-white/[0.03] px-2 rounded-[8px] transition-colors"
                  >
                    <span>
                      <span className="block text-sm sm:text-base font-semibold text-[#efefef] group-hover:text-[#ff98a2] transition-colors">
                        {r.title}
                      </span>
                      <span className="block text-xs sm:text-sm text-[var(--color-grey)] mt-1">
                        {r.subtitle}
                      </span>
                    </span>
                    <FiArrowRight className="mt-1 shrink-0 text-[var(--color-grey)] group-hover:translate-x-1 group-hover:text-[#ff98a2] transition-transform" />
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}
      </div>

      <Footer />
    </article>
  );
}
