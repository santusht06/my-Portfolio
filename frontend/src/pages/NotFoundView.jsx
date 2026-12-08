import React, { useEffect } from "react";
import { Link } from "react-router-dom";
import { FiArrowLeft, FiArrowRight } from "react-icons/fi";
import SEOHead from "../components/SEOHead";
import ActionPill from "../components/ActionPill";
import Footer from "../components/Footer";
import { useDispatch, useSelector } from "react-redux";
import { selectBlogs, fetchBlogs } from "@/store/slices/blogsSlice";

const NotFoundView = () => {
  const dispatch = useDispatch();
  const allBlogs = useSelector(selectBlogs);
  const latest = allBlogs.slice(0, 3);

  useEffect(() => {
    if (allBlogs.length === 0) {
      dispatch(fetchBlogs());
    }
  }, [dispatch, allBlogs.length]);

  return (
    <div className="w-full dr-layout-block pt-[calc(var(--header-height)+56px)] pb-12">
      <SEOHead
        title="Page not found | Santusht Kotai"
        description="The page you are looking for does not exist."
        canonical="/404"
        noindex
      />

      <div className="max-w-4xl">
        <p className="dr-p-xs text-[var(--color-contrast)] mb-3">ERROR 404</p>
        <h1 className="dr-h1 text-[var(--color-secondary)] mb-4">SIGNAL LOST</h1>
        <p className="dr-p text-[var(--color-muted)] max-w-[46ch] mb-8">
          The route you requested does not exist or has been archived. Return home or jump directly to engineering work and field notes.
        </p>

        <div className="flex flex-wrap items-center gap-4 mb-16">
          <ActionPill to="/" label="RETURN HOME" icon={<FiArrowLeft />} />
          <Link
            to="/work"
            className="dr-link dr-cta text-[var(--color-secondary)] hover:text-[var(--color-contrast)]"
          >
            SYSTEMS WORK
          </Link>
          <Link
            to="/blog"
            className="dr-link dr-cta text-[var(--color-secondary)] hover:text-[var(--color-contrast)]"
          >
            ENGINEERING BLOG
          </Link>
          <Link
            to="/resume"
            className="dr-link dr-cta text-[var(--color-secondary)] hover:text-[var(--color-contrast)]"
          >
            RESUME
          </Link>
        </div>

        {latest.length > 0 && (
          <div className="border-t border-white/15 pt-8">
            <h2 className="dr-p-xs text-[var(--color-muted)] mb-4">LATEST ENGINEERING NOTES</h2>
            <ul className="divide-y divide-white/10">
              {latest.map((b) => (
                <li key={b.id}>
                  <Link
                    to={`/blog/${b.id}`}
                    className="group flex items-center justify-between gap-4 py-4"
                  >
                    <span>
                      <span className="block dr-p text-[var(--color-secondary)] group-hover:text-[var(--color-contrast)] transition-colors">
                        {b.title}
                      </span>
                      <span className="block dr-p-r text-[var(--color-muted)] mt-1">
                        {b.subtitle}
                      </span>
                    </span>
                    <FiArrowRight className="shrink-0 text-[var(--color-muted)] group-hover:translate-x-1 group-hover:text-[var(--color-contrast)] transition-transform" />
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        )}
      </div>

      <Footer />
    </div>
  );
};

export default NotFoundView;
