import { SKILL_GROUPS } from "../data/content";
import { SectionHeading } from "./SectionHeading";
import { HandArrow, Note } from "./Note";

function SkillCard({ group, wide }) {
  return (
    <div className={`[perspective:1000px] ${wide ? "md:col-span-2 lg:col-span-1" : ""}`}>
      <article
        data-skill-card
        data-tilt
        data-tilt-x="5"
        data-tilt-y="7"
        className="tilt-card group relative h-full overflow-hidden rounded-[26px] border border-line bg-coal p-6 sm:p-7"
        style={{ "--accent": group.color }}
      >
        <span className="absolute inset-x-0 top-0 h-1.5" style={{ background: group.color }} aria-hidden="true" />
        <span className="card-glare pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" aria-hidden="true" />
        <div data-z="24" style={{ "--z": 24 }} className="relative">
          <div className="flex items-baseline justify-between gap-3">
            <h3 className="text-2xl font-black tracking-[-0.03em]">{group.title}</h3>
            <span className="text-xs font-semibold text-muted">{group.skills.length + group.also.length} skill</span>
          </div>
          <p className="mt-2 text-sm leading-relaxed text-muted">{group.note}</p>

          <ul className="mt-6 space-y-2">
            {group.skills.map((s) => (
              <li key={s.name} data-skill-row className="-mx-2 rounded-xl px-2 py-1.5 transition-colors hover:bg-paper/[0.04]">
                <div className="mb-2 flex justify-between text-sm">
                  <span className="font-semibold text-paper">{s.name}</span>
                  <span className="inline-block font-semibold tabular-nums text-muted" data-count={s.percent}>
                    {s.percent}%
                  </span>
                </div>
                <div className="h-2 overflow-hidden rounded-full bg-soot" role="progressbar" aria-label={s.name} aria-valuenow={s.percent} aria-valuemin={0} aria-valuemax={100}>
                  <div className="h-full" style={{ width: `${s.percent}%` }}>
                    <div className="bar-fill h-full origin-left rounded-full" style={{ background: group.color }} />
                  </div>
                </div>
              </li>
            ))}
          </ul>

          {group.also.length > 0 && (
            <div className="mt-6 border-t border-line pt-5">
              <p className="mb-3 text-xs font-semibold text-muted">Juga dipakai di proyek</p>
              <ul className="flex flex-wrap gap-2">
                {group.also.map((a) => (
                  <li
                    key={a}
                    data-wobble
                    className="cursor-default rounded-full border border-line bg-soot px-3 py-1 text-xs font-medium text-paper transition-colors hover:border-[color:var(--accent)]"
                  >
                    {a}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </article>
    </div>
  );
}

export function Skills() {
  return (
    <section
      id="skills"
      style={{ "--cv-sm": "2800px", "--cv-md": "1900px", "--cv-lg": "1500px" }}
      className="cv scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <div className="relative">
          <SectionHeading label="Keahlian" title="Yang biasa saya pakai.">
            Persentasenya penilaian saya sendiri, bukan hasil tes. Masih nambah terus.
          </SectionHeading>
          <div className="pointer-events-none absolute -bottom-2 right-4 hidden items-end gap-1 text-lime md:flex" aria-hidden="true">
            <Note className="text-lime" rotate={4}>jujur kok, nggak dilebih-lebihkan</Note>
            <HandArrow dir="down" className="h-11 w-11" />
          </div>
        </div>
        <div data-stagger="110" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SKILL_GROUPS.map((g, i) => (
            <SkillCard key={g.id} group={g} wide={i === SKILL_GROUPS.length - 1} />
          ))}
        </div>
      </div>
    </section>
  );
}
