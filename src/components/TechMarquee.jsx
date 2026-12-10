import { TECH_STACK } from "../data/content";
import { STACK_ICONS } from "../data/stackIcons";
import sprite from "../assets/stack.svg?url";

function Item({ name }) {
  const icon = STACK_ICONS[name];
  return (
    <li className="group flex items-center gap-3 whitespace-nowrap px-5 sm:gap-4 sm:px-8" style={{ "--brand": icon?.[1] ?? "#f4efe6" }}>
      {icon && (
        <span className="stack-logo relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-soot sm:h-14 sm:w-14">
          <svg viewBox="0 0 24 24" className="h-6 w-6 sm:h-7 sm:w-7" fill="var(--brand)" aria-hidden="true">
            <use href={`${sprite}#${icon[0]}`} />
          </svg>
        </span>
      )}
      <span className="text-2xl font-extrabold tracking-[-0.03em] text-paper transition-colors duration-300 group-hover:text-[color:var(--brand)] sm:text-4xl">{name}</span>
    </li>
  );
}

export function TechMarquee() {
  const names = TECH_STACK.map((t) => t.name);
  return (
    <div className="relative z-10 border-y border-line sm:py-1">
      <p className="sr-only">Teknologi yang saya pakai: {names.join(", ")}</p>
      <div data-band="1" className="marquee relative overflow-hidden py-7 [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)]">
        <div className="marquee-track flex w-max">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center" aria-hidden="true">
              {names.map((t) => (
                <Item key={t} name={t} />
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
