import React, { useState, useEffect, useRef, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import {
  FiSearch,
  FiHome,
  FiBriefcase,
  FiBookOpen,
  FiFileText,
  FiGithub,
  FiLinkedin,
  FiMail,
  FiCheck,
  FiX,
  FiExternalLink,
  FiCornerDownLeft,
} from "react-icons/fi";
import {
  Dialog,
  DialogPanel,
} from "@/components/animate-ui/components/headless/dialog";
import { experiences, projects, profileData } from "../data/portfolioData";
import { useSelector, useDispatch } from "react-redux";
import { selectBlogs, fetchBlogs } from "@/store/slices/blogsSlice";

export const CommandPalette = ({ isOpen, onClose }) => {
  const dispatch = useDispatch();
  const allBlogs = useSelector(selectBlogs);

  const [query, setQuery] = useState("");
  const [selectedIndex, setSelectedIndex] = useState(0);
  const [copied, setCopied] = useState(false);
  const inputRef = useRef(null);
  const listRef = useRef(null);
  const selectedItemRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (isOpen) {
      setQuery("");
      setSelectedIndex(0);
      if (allBlogs.length === 0) {
        dispatch(fetchBlogs());
      }
      const timer = setTimeout(() => {
        inputRef.current?.focus();
      }, 40);
      return () => clearTimeout(timer);
    }
  }, [isOpen, allBlogs.length, dispatch]);

  const handleCopyEmail = useCallback(() => {
    navigator.clipboard.writeText(profileData.email);
    setCopied(true);
    setTimeout(() => {
      setCopied(false);
      onClose();
    }, 900);
  }, [onClose]);

  const handleNavigate = useCallback(
    (path) => {
      navigate(path);
      onClose();
    },
    [navigate, onClose]
  );

  const navItems = useMemo(
    () => [
      { id: "nav-home", label: "Home", path: "/", icon: FiHome },
      { id: "nav-work", label: "Systems Work & Experience", path: "/work", icon: FiBriefcase },
      { id: "nav-blog", label: "Engineering Field Notes", path: "/blog", icon: FiBookOpen },
      { id: "nav-resume", label: "Resume (PDF)", path: "/resume", icon: FiFileText },
      { id: "nav-contact", label: "Contact", path: "/contact", icon: FiMail },
    ],
    []
  );

  const filteredNavItems = useMemo(() => {
    if (!query) return navItems;
    const q = query.toLowerCase();
    return navItems.filter(
      (item) => item.label.toLowerCase().includes(q) || item.path.toLowerCase().includes(q)
    );
  }, [navItems, query]);

  const quickActions = useMemo(
    () => [
      {
        id: "act-copy-email",
        label: copied ? "Copied Email to Clipboard" : `Copy Email (${profileData.email})`,
        action: handleCopyEmail,
        icon: copied ? FiCheck : FiMail,
        badge: copied ? "Copied" : "Action",
      },
      {
        id: "act-resume",
        label: "Download Resume (PDF)",
        action: () => {
          const a = document.createElement("a");
          a.href = "/Santusht_Kotai_Resume.pdf";
          a.download = "Santusht_Kotai_Resume.pdf";
          document.body.appendChild(a);
          a.click();
          document.body.removeChild(a);
          onClose();
        },
        icon: FiFileText,
        badge: "Download",
      },
      {
        id: "act-github",
        label: "GitHub Profile (santusht06)",
        action: () => {
          window.open("https://github.com/santusht06", "_blank", "noopener,noreferrer");
          onClose();
        },
        icon: FiGithub,
        isExternal: true,
      },
      {
        id: "act-linkedin",
        label: "LinkedIn Profile",
        action: () => {
          window.open(
            "https://www.linkedin.com/in/santusht-kotai-8a4454323",
            "_blank",
            "noopener,noreferrer"
          );
          onClose();
        },
        icon: FiLinkedin,
        isExternal: true,
      },
    ],
    [copied, handleCopyEmail, onClose]
  );

  const filteredQuickActions = useMemo(() => {
    if (!query) return quickActions;
    const q = query.toLowerCase();
    return quickActions.filter(
      (act) => act.label.toLowerCase().includes(q) || act.id.toLowerCase().includes(q)
    );
  }, [quickActions, query]);

  const filteredExperiences = useMemo(() => {
    if (!query) return experiences.slice(0, 3);
    const q = query.toLowerCase();
    return experiences.filter(
      (e) =>
        e.company.toLowerCase().includes(q) ||
        e.role.toLowerCase().includes(q)
    );
  }, [query]);

  const filteredProjects = useMemo(() => {
    if (!query) return projects.slice(0, 4);
    const q = query.toLowerCase();
    return projects.filter(
      (p) =>
        p.title.toLowerCase().includes(q) ||
        p.stack?.some((s) => s.toLowerCase().includes(q))
    );
  }, [query]);

  const filteredBlogs = useMemo(() => {
    if (!query) return allBlogs.slice(0, 5);
    const q = query.toLowerCase();
    return allBlogs.filter(
      (b) =>
        b.title?.toLowerCase().includes(q) ||
        b.subtitle?.toLowerCase().includes(q) ||
        (Array.isArray(b.categories) && b.categories.some((c) => c.toLowerCase().includes(q)))
    );
  }, [allBlogs, query]);

  const flatItems = useMemo(() => {
    const items = [];
    filteredNavItems.forEach((nav) =>
      items.push({ id: nav.id, onSelect: () => handleNavigate(nav.path) })
    );
    filteredQuickActions.forEach((act) =>
      items.push({ id: act.id, onSelect: act.action })
    );
    filteredExperiences.forEach((exp) =>
      items.push({ id: `exp-${exp.company}`, onSelect: () => handleNavigate("/work") })
    );
    filteredProjects.forEach((proj) =>
      items.push({ id: `proj-${proj.title}`, onSelect: () => handleNavigate("/work") })
    );
    filteredBlogs.forEach((post) =>
      items.push({ id: `blog-${post.id}`, onSelect: () => handleNavigate(`/blog/${post.id}`) })
    );
    return items;
  }, [
    filteredNavItems,
    filteredQuickActions,
    filteredExperiences,
    filteredProjects,
    filteredBlogs,
    handleNavigate,
  ]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  useEffect(() => {
    if (selectedItemRef.current) {
      selectedItemRef.current.scrollIntoView({ block: "nearest", behavior: "smooth" });
    }
  }, [selectedIndex]);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        onClose();
        return;
      }
      if (e.key === "Escape") {
        e.preventDefault();
        onClose();
        return;
      }
      if (flatItems.length === 0) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev + 1) % flatItems.length);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        setSelectedIndex((prev) => (prev - 1 + flatItems.length) % flatItems.length);
      } else if (e.key === "Enter") {
        e.preventDefault();
        flatItems[selectedIndex]?.onSelect();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, flatItems, selectedIndex, onClose]);

  let currentItemIndex = 0;

  return (
    <Dialog open={Boolean(isOpen)} onClose={onClose} initialFocus={inputRef}>
      <DialogPanel
        from="top"
        showCloseButton={false}
        containerClassName="items-start pt-16 sm:pt-24"
        className="w-full max-w-xl p-0 overflow-hidden bg-[#060606] text-[#efefef] border border-[#ff98a2]/30 rounded-[14px] shadow-2xl flex flex-col"
      >
        <div className="flex items-center gap-3 px-4 py-3.5 border-b border-white/10 bg-[#060606]">
          <FiSearch className="text-[#ff98a2] text-lg shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search systems, articles, experience, or commands..."
            className="w-full bg-transparent text-sm text-[#efefef] placeholder-[#8c8c8c] focus:outline-none"
          />
          {query ? (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search query"
              className="text-[#8c8c8c] hover:text-[#efefef] p-1 cursor-pointer transition-colors"
            >
              <FiX className="text-sm" />
            </button>
          ) : (
            <kbd className="hidden sm:inline-block px-1.5 py-0.5 text-[10px] font-mono text-[#8c8c8c] bg-white/5 border border-white/15 rounded-[4px]">
              ESC
            </kbd>
          )}
        </div>

        <div
          ref={listRef}
          data-lenis-prevent
          className="max-h-[60vh] overflow-y-auto overscroll-contain p-2 divide-y divide-white/10"
        >
          {flatItems.length === 0 ? (
            <div className="py-12 px-6 text-center select-none">
              <p className="text-sm font-medium text-[#efefef]">
                No matches for <span className="font-mono text-[#ff98a2]">"{query}"</span>
              </p>
              <p className="text-xs text-[#8c8c8c] mt-1.5">
                Try searching for FastAPI, Redis, Docker, HealOps, or Resume.
              </p>
            </div>
          ) : (
            <>
              {filteredNavItems.length > 0 && (
                <div className="py-1">
                  <div className="px-3 py-1.5 dr-p-xs text-[#8c8c8c]">Navigation</div>
                  {filteredNavItems.map((item) => {
                    const idx = currentItemIndex++;
                    const isSelected = idx === selectedIndex;
                    const Icon = item.icon;
                    return (
                      <button
                        type="button"
                        key={item.id}
                        ref={isSelected ? selectedItemRef : null}
                        onClick={() => handleNavigate(item.path)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-sm transition-colors duration-100 text-left cursor-pointer ${
                          isSelected
                            ? "bg-[#ff98a2] text-black font-semibold"
                            : "text-[#efefef]/85 hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="text-base" />
                          <span>{item.label}</span>
                        </div>
                        <span
                          className={`text-xs font-mono flex items-center gap-1 ${
                            isSelected ? "opacity-100" : "opacity-0"
                          }`}
                        >
                          Jump <FiCornerDownLeft className="text-[10px]" />
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {filteredQuickActions.length > 0 && (
                <div className="py-1">
                  <div className="px-3 py-1.5 dr-p-xs text-[#8c8c8c]">Quick Actions</div>
                  {filteredQuickActions.map((act) => {
                    const idx = currentItemIndex++;
                    const isSelected = idx === selectedIndex;
                    const Icon = act.icon;
                    return (
                      <button
                        type="button"
                        key={act.id}
                        ref={isSelected ? selectedItemRef : null}
                        onClick={act.action}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-sm transition-colors duration-100 text-left cursor-pointer ${
                          isSelected
                            ? "bg-[#ff98a2] text-black font-semibold"
                            : "text-[#efefef]/85 hover:bg-white/5"
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Icon className="text-base" />
                          <span>{act.label}</span>
                        </div>
                        {act.isExternal ? (
                          <FiExternalLink className="text-xs" />
                        ) : (
                          <span className="text-xs font-mono opacity-80">
                            {act.badge || "Action"}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </div>
              )}

              {filteredExperiences.length > 0 && (
                <div className="py-1">
                  <div className="px-3 py-1.5 dr-p-xs text-[#8c8c8c]">Experience</div>
                  {filteredExperiences.map((exp) => {
                    const idx = currentItemIndex++;
                    const isSelected = idx === selectedIndex;
                    return (
                      <button
                        type="button"
                        key={`exp-${exp.company}`}
                        ref={isSelected ? selectedItemRef : null}
                        onClick={() => handleNavigate("/work")}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-sm transition-colors duration-100 text-left cursor-pointer ${
                          isSelected
                            ? "bg-[#ff98a2] text-black font-semibold"
                            : "text-[#efefef]/85 hover:bg-white/5"
                        }`}
                      >
                        <div>
                          <span className="font-medium">{exp.company}</span>
                          <span className={`text-xs ml-2 ${isSelected ? "text-black/75" : "text-[#8c8c8c]"}`}>
                            ({exp.role})
                          </span>
                        </div>
                        <span className="text-xs font-mono opacity-80">
                          {exp.period.split("–")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}

              {filteredProjects.length > 0 && (
                <div className="py-1">
                  <div className="px-3 py-1.5 dr-p-xs text-[#8c8c8c]">Systems Projects</div>
                  {filteredProjects.map((proj) => {
                    const idx = currentItemIndex++;
                    const isSelected = idx === selectedIndex;
                    return (
                      <button
                        type="button"
                        key={`proj-${proj.title}`}
                        ref={isSelected ? selectedItemRef : null}
                        onClick={() => handleNavigate("/work")}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-sm transition-colors duration-100 text-left cursor-pointer ${
                          isSelected
                            ? "bg-[#ff98a2] text-black font-semibold"
                            : "text-[#efefef]/85 hover:bg-white/5"
                        }`}
                      >
                        <div className="truncate pr-3">
                          <span className="font-medium truncate block">{proj.title}</span>
                          <span
                            className={`text-[11px] font-mono truncate block ${
                              isSelected ? "text-black/75" : "text-[#8c8c8c]"
                            }`}
                          >
                            {proj.stack?.slice(0, 4).join(", ")}
                          </span>
                        </div>
                        <span className="text-xs font-mono shrink-0">View</span>
                      </button>
                    );
                  })}
                </div>
              )}

              {filteredBlogs.length > 0 && (
                <div className="py-1">
                  <div className="px-3 py-1.5 dr-p-xs text-[#8c8c8c]">Engineering Notes</div>
                  {filteredBlogs.map((post) => {
                    const idx = currentItemIndex++;
                    const isSelected = idx === selectedIndex;
                    return (
                      <button
                        type="button"
                        key={`blog-${post.id}`}
                        ref={isSelected ? selectedItemRef : null}
                        onClick={() => handleNavigate(`/blog/${post.id}`)}
                        onMouseEnter={() => setSelectedIndex(idx)}
                        className={`w-full flex items-center justify-between px-3 py-2 rounded-[8px] text-sm transition-colors duration-100 text-left cursor-pointer ${
                          isSelected
                            ? "bg-[#ff98a2] text-black font-semibold"
                            : "text-[#efefef]/85 hover:bg-white/5"
                        }`}
                      >
                        <div className="truncate pr-4">
                          <span className="font-medium truncate block">{post.title}</span>
                          <span
                            className={`text-xs truncate block ${
                              isSelected ? "text-black/75" : "text-[#8c8c8c]"
                            }`}
                          >
                            {post.subtitle}
                          </span>
                        </div>
                        <span className="text-xs font-mono shrink-0">
                          {post.date?.split(",")[0]}
                        </span>
                      </button>
                    );
                  })}
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-4 py-2.5 bg-[#060606] border-t border-white/10 flex items-center justify-between text-[11px] text-[#8c8c8c] font-mono select-none">
          <div className="flex items-center gap-2">
            <span>↑↓ Navigate</span>
            <span>·</span>
            <span>↵ Select</span>
          </div>
          <span>ESC to close</span>
        </div>
      </DialogPanel>
    </Dialog>
  );
};

export default CommandPalette;
