import { TECH_STACK } from "../data/content";

const LINES = [
  "bikin dari nol",
  "dipasang sendiri di server",
  "bisa dipasang di HP juga",
  "enam aplikasi udah online",
  "masih kuliah, masih terus belajar",
];

function Band({ children, className, reverse = false, color }) {
  return (
    <div data-band={reverse ? -1 : 1} className={`marquee relative overflow-hidden ${className}`} style={{ "--band-c": color }}>
      <div className="marquee-track flex w-max" style={{ animationDirection: reverse ? "reverse" : "normal" }}>
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center" aria-hidden="true">
            {children}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function TechMarquee() {
  const names = TECH_STACK.map((t) => t.name);
  return (
    <div className="relative z-10 -my-4 overflow-hidden py-10">
      <p className="sr-only">Teknologi yang saya pakai: {names.join(", ")}</p>
      <Band className="-rotate-[1.5deg] bg-iris py-3 text-ink" color="var(--color-iris)">
        {names.map((t) => (
          <li key={t} className="flex items-center whitespace-nowrap text-xl font-extrabold uppercase tracking-[-0.02em] sm:text-2xl">
            <span data-wobble className="inline-block cursor-default rounded-full px-3 py-0.5 transition-colors duration-200">
              {t}
            </span>
            <span className="px-1 font-medium opacity-40">/</span>
          </li>
        ))}
      </Band>
      <Band className="mt-8 rotate-1 bg-lime py-2.5 text-ink" reverse>
        {[...LINES, ...LINES].map((t, i) => (
          <li key={i} className="flex items-center whitespace-nowrap font-hand text-[1.7rem] leading-none sm:text-[2rem]">
            <span className="px-5">{t}</span>
            <span className="opacity-50">~</span>
          </li>
        ))}
      </Band>
    </div>
  );
}
