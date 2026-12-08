import React from "react";
import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

/**
 * lenis.dev's CTA button, rebuilt 1:1 from the live markup.
 *
 *  ┌──────┬──────────────────────────┐   one rounded-12 pill, pink fill (::before)
 *  │ icon │        LABEL             │   48px icon square inside the left edge:
 *  └──────┴──────────────────────────┘   page-colour fill, 1px pink border
 *
 * Hover (600ms ease-out-expo) — lenis.dev repeats the same label, so any
 * legacy `hoverLabel` / `variant` props passed by callers are ignored:
 *  - ::after (theme secondary) sweeps up from the bottom over the pink
 *  - text colour flips to the theme primary
 *  - label squashes out (scaleY → 0, origin top) while its twin grows in from below
 *  - icon border turns the secondary colour
 *
 * Sizes use the dr-* viewport units (`.dr-btn*` in lenis-system.css) so the button
 * scales with the 1440/375 design grid exactly like lenis.dev.
 */

/** lenis.dev's diagonal arrow, used when no icon is given. */
export function LenisArrow(props) {
  return (
    <svg viewBox="0 0 17 17" fill="none" xmlns="http://www.w3.org/2000/svg" aria-hidden="true" {...props}>
      <path
        fillRule="evenodd"
        clipRule="evenodd"
        d="M4.5 0h11.2a.7.7 0 0 1 .8.8V12a.7.7 0 1 1-1.5 0V2.6L1.3 16.3a.8.8 0 0 1-1.1-1L13.9 1.4H4.5a.8.8 0 0 1 0-1.5"
        fill="currentColor"
      />
    </svg>
  );
}

export default function ActionPill({
  to,
  href,
  onClick,
  type = "button",
  disabled = false,
  label,
  icon,
  className = "",
  target,
  rel,
  download,
  ariaLabel,
}) {
  const content = (
    <>
      <span className="dr-btn__icon" aria-hidden="true">
        {icon ?? <LenisArrow />}
      </span>
      <span className="dr-btn__text">
        <span className="dr-btn__label">{label}</span>
        <span className="dr-btn__label dr-btn__label--twin" aria-hidden="true">
          {label}
        </span>
      </span>
    </>
  );

  const classes = cn("dr-btn cta group", disabled && "pointer-events-none opacity-50", className);

  if (to) {
    return (
      <Link to={to} onClick={onClick} aria-label={ariaLabel} className={classes}>
        {content}
      </Link>
    );
  }

  if (href) {
    const isExternal = target === "_blank" || /^https?:/.test(href);
    return (
      <a
        href={href}
        onClick={onClick}
        download={download}
        target={target || (isExternal && !download ? "_blank" : undefined)}
        rel={rel || (isExternal ? "noopener noreferrer" : undefined)}
        aria-label={ariaLabel}
        className={classes}
      >
        {content}
      </a>
    );
  }

  return (
    <button type={type} disabled={disabled} onClick={onClick} aria-label={ariaLabel} className={classes}>
      {content}
    </button>
  );
}
