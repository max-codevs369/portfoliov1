import { TECH_STACK } from "../data/content";
import { BrandIcon } from "./BrandIcon";

function Row({ hidden }) {
  return (
    <ul className="flex shrink-0 items-center gap-3 pr-3" aria-hidden={hidden || undefined}>
      {TECH_STACK.map((t) => (
        <li key={t.name} data-wobble className="flex cursor-default items-center gap-2.5 rounded-xl border border-zinc-800 bg-zinc-900/60 px-4 py-2.5 transition-colors hover:border-zinc-600 hover:bg-zinc-900">
          <BrandIcon name={t.name} size={20} />
          <span className="whitespace-nowrap text-sm text-zinc-300">{t.name}</span>
        </li>
      ))}
    </ul>
  );
}

export function TechMarquee() {
  return (
    <div className="marquee relative overflow-hidden border-y border-zinc-900 bg-zinc-950/70 py-5">
      <p className="sr-only">Teknologi yang saya pakai</p>
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-24 bg-gradient-to-r from-ink to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-24 bg-gradient-to-l from-ink to-transparent" />
      <div className="marquee-track flex w-max">
        <Row />
        <Row hidden />
      </div>
    </div>
  );
}
