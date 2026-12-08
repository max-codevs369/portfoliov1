import { TECH_STACK } from "../data/content";

const SPARKS = [
  { box: "0 0 24 24", cls: "h-6 w-6" },
  { box: "0 0 24 24", cls: "h-7 w-7" },
  { box: "0 0 40 16", cls: "h-5 w-10" },
];

function Sparks() {
  return (
    <svg width="0" height="0" className="absolute" aria-hidden="true">
      <symbol id="mq-0" viewBox="0 0 24 24">
        <path d="M12 1 L14.2 9.8 L23 12 L14.2 14.2 L12 23 L9.8 14.2 L1 12 L9.8 9.8 Z" fill="currentColor" />
      </symbol>
      <symbol id="mq-1" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round">
        <circle cx="12" cy="12" r="10" />
        <circle cx="8.6" cy="10" r="1.4" fill="currentColor" stroke="none" />
        <circle cx="15.4" cy="10" r="1.4" fill="currentColor" stroke="none" />
        <path d="M7.5 14.2 C 9.5 17.4, 14.5 17.4, 16.5 14.2" />
      </symbol>
      <symbol id="mq-2" viewBox="0 0 40 16" fill="none" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round">
        <path d="M2 8 C 8 1, 12 15, 18 8 S 28 1, 34 8 M30 3 L36 8 L30 13" />
      </symbol>
    </svg>
  );
}

function Spark({ kind }) {
  return (
    <svg viewBox={SPARKS[kind].box} className={`${SPARKS[kind].cls} shrink-0`} aria-hidden="true">
      <use href={`#mq-${kind}`} />
    </svg>
  );
}

const STYLES = [
  "font-black uppercase tracking-[-0.03em]",
  "outline-ink font-black uppercase tracking-[-0.03em]",
  "font-hand text-[1.15em] lowercase tracking-normal",
];

function Band({ items, className, reverse = false, color }) {
  return (
    <div data-band={reverse ? -1 : 1} className={`marquee relative overflow-hidden py-3.5 ${className}`} style={{ "--band-c": color }}>
      <div className="marquee-track flex w-max" style={{ animationDirection: reverse ? "reverse" : "normal" }}>
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center" aria-hidden="true">
            {items.map((t, i) => (
              <li key={t} className="flex items-center whitespace-nowrap text-2xl sm:text-[2.1rem]">
                <span
                  data-wobble
                  className={`inline-block cursor-default rounded-full px-4 py-1 transition-colors duration-200 ${STYLES[i % 3]}`}
                >
                  {t}
                </span>
                <Spark kind={i % 3} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    </div>
  );
}

export function TechMarquee() {
  const names = TECH_STACK.map((t) => t.name);
  const half = Math.ceil(names.length / 2);
  return (
    <div className="relative z-10 -my-6 overflow-hidden pb-16 pt-10">
      <Sparks />
      <p className="sr-only">Teknologi yang saya pakai: {names.join(", ")}</p>
      <Band items={names.slice(0, half)} className="-rotate-[1.5deg] bg-flame text-ink" color="var(--color-flame)" />
      <Band items={names.slice(half)} className="mt-10 rotate-1 bg-lime text-ink" reverse color="var(--color-lime)" />
      <p className="pointer-events-none absolute bottom-3 right-[6%] flex items-center gap-2 font-hand text-xl text-lime" style={{ rotate: "-4deg" }} aria-hidden="true">
        coba scroll cepet, makin ngebut
        <svg viewBox="0 0 60 52" className="h-8 w-9 -scale-y-100" fill="none">
          <path d="M54 10 C 40 4, 20 6, 8 22 M8 10 L7 23 L20 22" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </p>
    </div>
  );
}
