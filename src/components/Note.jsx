const ARROWS = {
  down: "M6 4 C 22 10, 30 26, 22 46 M14 38 L22 47 L30 39",
  left: "M54 10 C 40 4, 20 6, 8 22 M8 10 L7 23 L20 22",
  right: "M4 22 C 18 6, 38 4, 52 14 M42 6 L53 15 L41 21",
  up: "M10 46 C 4 30, 10 14, 26 6 M14 6 L27 5 L22 17",
};

export function HandArrow({ dir = "down", className = "", hero = false }) {
  return (
    <svg
      viewBox="0 0 60 52"
      className={`${hero ? "hero-hand" : ""} ${className}`}
      data-draw={hero ? undefined : ""}
      fill="none"
      aria-hidden="true"
    >
      <path className="hand-path" pathLength="1" d={ARROWS[dir]} stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function Note({ children, className = "", rotate = -4 }) {
  return (
    <span className={`font-hand text-xl leading-none text-amber-200 ${className}`} style={{ rotate: `${rotate}deg` }}>
      {children}
    </span>
  );
}
