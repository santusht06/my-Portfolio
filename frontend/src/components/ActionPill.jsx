import React from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * Lenis-inspired dual-segment pill CTA button:
 * - Left bordered square icon badge that flips border/icon polarity on hover
 * - Right contrast fill capsule with bottom-to-top sweep fill & dual-layer vertical text swap
 */
export default function ActionPill({
  to,
  href,
  onClick,
  type = "button",
  disabled = false,
  label,
  hoverLabel,
  icon,
  variant = "default", // "default" | "small"
  className = "",
  target,
  rel,
  ariaLabel,
}) {
  const isSmall = variant === "small";
  const swapLabel = hoverLabel || label;

  const innerContent = (
    <>
      {icon && (
        <span
          aria-hidden="true"
          className={cn(
            "relative z-10 flex shrink-0 items-center justify-center rounded-[10px] border border-[var(--color-contrast)] bg-[var(--color-primary)] text-[var(--color-secondary)] transition-[background-color,border-color,color,transform] duration-500 ease-[var(--ease-out-expo)] group-hover/pill:border-[var(--color-secondary)] group-hover/pill:bg-[var(--color-secondary)] group-hover/pill:text-[var(--color-primary)]",
            isSmall ? "size-8 text-sm" : "size-10 sm:size-12 text-base sm:text-lg"
          )}
        >
          {icon}
        </span>
      )}

      <span
        className={cn(
          "relative z-10 flex-1 overflow-hidden rounded-[10px] bg-[var(--color-contrast)] text-black flex items-center justify-center transition-transform duration-300",
          isSmall ? "h-8 px-4" : "h-10 sm:h-12 px-3.5 sm:px-6"
        )}
      >
        {/* Bottom-to-top hover fill curtain */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[var(--color-secondary)] origin-bottom scale-y-0 transition-transform duration-500 ease-[var(--ease-out-expo)] group-hover/pill:scale-y-100 motion-reduce:transition-none"
        />

        {/* Dual-layer kinetic text swap */}
        <span className="relative z-10 block overflow-hidden whitespace-nowrap dr-cta leading-none">
          <span className="block transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)] group-hover/pill:-translate-y-full group-hover/pill:opacity-0 motion-reduce:transition-none">
            {label}
          </span>
          <span
            aria-hidden="true"
            className="absolute inset-0 flex items-center justify-center text-[var(--color-primary)] translate-y-full opacity-0 transition-[transform,opacity] duration-500 ease-[var(--ease-out-expo)] group-hover/pill:translate-y-0 group-hover/pill:opacity-100 motion-reduce:transition-none"
          >
            {swapLabel}
          </span>
        </span>
      </span>
    </>
  );

  const sharedClasses = cn(
    "group/pill inline-flex items-center gap-1 select-none whitespace-nowrap cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-contrast)] rounded-[12px] motion-safe:active:scale-[0.97] transition-transform duration-150 disabled:opacity-50 disabled:pointer-events-none",
    className
  );

  if (to) {
    return (
      <Link to={to} onClick={onClick} aria-label={ariaLabel || label} className={sharedClasses}>
        {innerContent}
      </Link>
    );
  }

  if (href) {
    const isExternal = target === "_blank" || href.startsWith("http");
    return (
      <a
        href={href}
        onClick={onClick}
        target={target || (isExternal ? "_blank" : undefined)}
        rel={rel || (isExternal ? "noopener noreferrer" : undefined)}
        aria-label={ariaLabel || label}
        className={sharedClasses}
      >
        {innerContent}
      </a>
    );
  }

  return (
    <button
      type={type}
      disabled={disabled}
      onClick={onClick}
      aria-label={ariaLabel || label}
      className={sharedClasses}
    >
      {innerContent}
    </button>
  );
}
