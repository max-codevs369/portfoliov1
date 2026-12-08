import { TECH_STACK } from "../data/content";

function Band({ items, className, reverse = false, hiddenCopy = false }) {
  return (
    <div className={`marquee relative overflow-hidden py-4 ${className}`}>
      <div className="marquee-track flex w-max" style={{ animationDirection: reverse ? "reverse" : "normal" }}>
        {[0, 1].map((copy) => (
          <ul key={copy} className="flex shrink-0 items-center" aria-hidden={copy === 1 || hiddenCopy || undefined}>
            {items.map((t) => (
              <li key={t} className="flex items-center whitespace-nowrap text-2xl font-black uppercase tracking-[-0.03em] sm:text-3xl">
                <span data-wobble className="inline-block px-5">{t}</span>
                <span aria-hidden="true">✱</span>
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
    <div className="relative z-10 -my-6 overflow-hidden py-10">
      <p className="sr-only">Teknologi yang saya pakai: {names.join(", ")}</p>
      <Band items={names.slice(0, half)} className="-rotate-2 bg-flame text-ink" hiddenCopy />
      <Band items={names.slice(half)} className="-mt-3 rotate-[1.5deg] bg-lime text-ink" reverse hiddenCopy />
    </div>
  );
}
