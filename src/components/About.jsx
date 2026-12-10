import { SectionHeading } from "./SectionHeading";
import { JourneyTimeline } from "./JourneyTimeline";
import { Note } from "./Note";
import { useT } from "../i18n";

export function About() {
  const t = useT();
  const a = t.about;
  return (
    <section
      id="about"
      style={{ "--cv-sm": "1900px", "--cv-md": "1400px", "--cv-lg": "1150px" }}
      className="cv scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading label={a.label} title={a.title} />

        <div className="grid gap-16 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p data-words className="text-2xl font-medium leading-snug tracking-[-0.02em] text-paper sm:text-3xl">
              {a.lead}
            </p>
            <p data-reveal className="mt-7 max-w-xl text-lg leading-relaxed text-muted">
              {a.body}
            </p>

            <dl data-stagger="90" className="mt-12 divide-y divide-line border-y border-line">
              {a.facts.map((f) => (
                <div key={f.k} className="grid gap-1 py-5 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <dt className="text-sm font-semibold text-iris">{f.k}</dt>
                  <dd className="text-paper">{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <Note className="absolute -top-10 right-0 text-lime" rotate={-5}>
              {a.note}
            </Note>
            <JourneyTimeline />
          </div>
        </div>
      </div>
    </section>
  );
}
