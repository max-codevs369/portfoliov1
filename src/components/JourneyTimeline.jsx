import { Briefcase, GraduationCap } from "lucide-react";
import { JOURNEY } from "../data/content";

export function JourneyTimeline() {
  return (
    <ol className="relative">
      <span className="absolute left-[21px] top-2 bottom-2 w-px bg-zinc-800" aria-hidden="true" />
      <span className="draw-line absolute left-[21px] top-2 bottom-2 w-px origin-top bg-gradient-to-b from-sky-400 via-amber-300 to-emerald-400" aria-hidden="true" />
      {JOURNEY.map((j, i) => {
        const Icon = j.kind === "work" ? Briefcase : GraduationCap;
        return (
          <li key={j.title} data-reveal className={`relative flex gap-5 ${i < JOURNEY.length - 1 ? "pb-10" : ""}`}>
            <div className="relative z-10 flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-zinc-700 bg-ink">
              <Icon size={18} className={j.kind === "work" ? "text-amber-300" : "text-sky-400"} aria-hidden="true" />
            </div>
            <div className="min-w-0 flex-1 pt-1.5">
              <p className="mb-1.5 font-mono text-xs text-amber-300">{j.period}</p>
              <h4 className="font-medium leading-snug text-zinc-100">{j.title}</h4>
              <p className="mt-0.5 mb-2.5 text-sm text-zinc-400">{j.place}</p>
              <p className="max-w-md text-sm leading-relaxed text-zinc-400">{j.desc}</p>
            </div>
          </li>
        );
      })}
    </ol>
  );
}
