import { JOURNEY } from "../data/content";
import { useT } from "../i18n";

export function JourneyTimeline() {
  const t = useT();
  return (
    <ol className="relative">
      <span className="absolute bottom-3 left-[7px] top-3 w-[2px] bg-line" aria-hidden="true" />
      <span className="draw-line absolute bottom-3 left-[7px] top-3 w-[2px] origin-top bg-iris" aria-hidden="true" />
      {t.journey.map((j, i) => (
        <li key={j.title} data-reveal className={`relative pl-10 ${i < JOURNEY.length - 1 ? "pb-12" : ""}`}>
          <span
            className={`absolute left-0 top-1.5 h-4 w-4 rounded-full border-[3px] border-ink ${JOURNEY[i] === "work" ? "bg-lime" : "bg-iris"}`}
            aria-hidden="true"
          />
          <p className="text-sm font-semibold text-muted">{j.period}</p>
          <h3 className="mt-1 text-xl font-bold tracking-tight">{j.title}</h3>
          <p className="text-sm font-medium text-iris">{j.place}</p>
          <p className="mt-3 max-w-md leading-relaxed text-muted">{j.desc}</p>
        </li>
      ))}
    </ol>
  );
}
