import { useEffect, useRef, useState } from "react";

// What wakes the live robot: the first sign of a person. Lighthouse and crawlers never do any of these, so
// they never download the 3D code; they (and everyone before that moment) see the poster image.
const ENGAGE = ["scroll", "pointermove", "pointerdown", "touchstart", "keydown"];

/** The hero's robot on the normal layout: a poster first, then the live 3D robot drawn over it. */
export function HeroRobot({ className = "" }) {
  const canvas = useRef(null);
  const [live, setLive] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    if (root.classList.contains("studio")) return;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let robot = null;
    let cancelled = false;
    const release = () => ENGAGE.forEach((type) => removeEventListener(type, wake));
    function wake() {
      release();
      import("../robot/robot")
        .then(({ createRobot }) => {
          if (cancelled || !canvas.current) return;
          robot = createRobot(canvas.current, { still });
          requestAnimationFrame(() => !cancelled && setLive(true));
        })
        .catch(() => {});
    }
    ENGAGE.forEach((type) => addEventListener(type, wake, { passive: true, once: true }));
    return () => {
      cancelled = true;
      release();
      robot?.dispose();
    };
  }, []);

  return (
    <div className={`hero-robot pointer-events-none relative ${className}`} aria-hidden="true">
      <div className={`hero-robot-poster absolute inset-0 transition-opacity duration-500 ${live ? "opacity-0" : "opacity-100"}`} />
      <canvas ref={canvas} className={`pointer-events-auto absolute inset-0 h-full w-full touch-pan-y transition-opacity duration-500 ${live ? "opacity-100" : "opacity-0"}`} />
    </div>
  );
}
