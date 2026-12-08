/**
 * Sharexpress "X" mark, the portfolio's logo. Vector trace of the Sharexpress
 * GitHub organisation avatar: three flat polygons, coloured with currentColor.
 */
export default function BrandMark({ className, title }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="95.5 81.5 278 278"
      fill="currentColor"
      className={className}
      role={title ? "img" : undefined}
      aria-hidden={title ? undefined : true}
    >
      {title && <title>{title}</title>}
      <path d="M223 139 247 115H373L293 204Z" />
      <path d="M179 118 341 273 292 325 128 172Z" />
      <path d="M96 326 177 238 241 297 222 321Z" />
    </svg>
  );
}
