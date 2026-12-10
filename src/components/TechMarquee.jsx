import { TECH_STACK } from "../data/content";
import { STACK_ICONS } from "../data/stackIcons";
import sprite from "../assets/stack.svg?url";
import { useT } from "../i18n";

const names = TECH_STACK.map((t) => t.name);
const esc = (s) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/"/g, "&quot;");

const item = (name) => {
  const icon = STACK_ICONS[name];
  const logo = icon
    ? `<span class="stack-logo relative flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border border-line bg-soot sm:h-14 sm:w-14"><svg viewBox="0 0 24 24" class="h-6 w-6 sm:h-7 sm:w-7" fill="var(--brand)" aria-hidden="true"><use href="${sprite}#${icon[0]}"></use></svg></span>`
    : "";
  return `<li class="group flex items-center gap-3 whitespace-nowrap px-5 sm:gap-4 sm:px-8" style="--brand:${esc(icon?.[1] ?? "#f4efe6")}">${logo}<span class="text-2xl font-extrabold tracking-[-0.03em] text-paper transition-colors duration-300 group-hover:text-[color:var(--brand)] sm:text-4xl">${esc(name)}</span></li>`;
};

const TRACK = [0, 1].map(() => `<ul class="flex shrink-0 items-center" aria-hidden="true">${names.map(item).join("")}</ul>`).join("");

export function TechMarquee() {
  const t = useT();
  return (
    <div className="cv-lite relative z-10 border-y border-line sm:py-1" style={{ "--cv-sm": "102px", "--cv-md": "122px", "--cv-lg": "122px" }}>
      <p className="sr-only">
        {t.marquee}: {names.join(", ")}
      </p>
      <div data-band="1" className="marquee relative overflow-hidden py-7 [mask-image:linear-gradient(to_right,transparent,#000_10%,#000_90%,transparent)]">
        <div className="marquee-track flex w-max" dangerouslySetInnerHTML={{ __html: TRACK }} />
      </div>
    </div>
  );
}
