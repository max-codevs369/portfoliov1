import { SKILL_GROUPS } from "../data/content";
import { SectionHeading } from "./SectionHeading";
import { HandArrow, Note } from "./Note";

function SkillCard({ group }) {
  return (
    <div className="[perspective:1000px]">
    <article
      data-skill-card
      data-tilt
      data-tilt-x="6"
      data-tilt-y="8"
      className="tilt-card group relative h-full rounded-2xl border border-zinc-800 bg-zinc-950/70 p-6 sm:p-7"
      style={{ "--accent": group.color }}
    >
      <span className="card-edge pointer-events-none absolute -inset-px rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="pointer-events-none absolute inset-0 overflow-hidden rounded-2xl">
        <div className="absolute -right-16 -top-16 h-40 w-40 rounded-full opacity-20 blur-3xl transition-opacity duration-500 group-hover:opacity-40" style={{ background: group.color }} />
        <span className="card-glare absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      </div>
      <div data-z="26" style={{ "--z": 26 }} className="relative">
        <div className="flex items-center gap-3">
          <span className="h-2.5 w-2.5 rounded-full" style={{ background: group.color }} />
          <h3 className="text-lg font-semibold">{group.title}</h3>
          <span className="ml-auto font-mono text-xs text-zinc-400">{group.skills.length + group.also.length} skill</span>
        </div>
        <p className="mt-2 text-sm leading-relaxed text-zinc-400">{group.note}</p>

        <ul className="mt-5 space-y-2">
          {group.skills.map((s) => (
            <li key={s.name} data-skill-row className="-mx-2 rounded-lg px-2 py-1 transition-colors hover:bg-white/[0.03]">
              <div className="mb-1.5 flex justify-between text-sm">
                <span className="text-zinc-200">{s.name}</span>
                <span className="font-mono text-zinc-400" data-count={s.percent}>
                  {s.percent}%
                </span>
              </div>
              <div
                className="h-1.5 overflow-hidden rounded-full bg-zinc-800"
                role="progressbar"
                aria-label={s.name}
                aria-valuenow={s.percent}
                aria-valuemin={0}
                aria-valuemax={100}
              >
                <div className="h-full" style={{ width: `${s.percent}%` }}>
                  <div className="bar-fill h-full origin-left rounded-full" style={{ background: `linear-gradient(90deg, ${group.color}99, ${group.color})` }} />
                </div>
              </div>
            </li>
          ))}
        </ul>

        {group.also.length > 0 && (
          <div className="mt-6 border-t border-zinc-800/80 pt-5">
            <p className="mb-3 text-xs text-zinc-400">Juga dipakai di proyek</p>
            <ul className="flex flex-wrap gap-2">
              {group.also.map((a) => (
                <li key={a} data-wobble className="cursor-default rounded-full border border-zinc-800 bg-zinc-900/70 px-3 py-1 text-xs text-zinc-300 transition-colors hover:border-[color:var(--accent)] hover:text-zinc-100">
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
    <section id="skills" style={{ "--cv-sm": "2630px", "--cv-md": "1815px", "--cv-lg": "1434px" }} className="cv scroll-mt-16 border-b border-zinc-900 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <div className="relative">
          <SectionHeading index="02" label="Kemampuan" title="Skills per kategori">
            Dikelompokkan sesuai bagian yang biasa saya kerjakan, dari tampilan sampai server.
          </SectionHeading>
          <div className="pointer-events-none absolute -bottom-4 right-4 hidden items-end gap-1 md:flex" aria-hidden="true">
            <Note rotate={4}>angkanya jujur, masih terus belajar</Note>
            <HandArrow dir="down" className="h-11 w-11 text-amber-200" />
          </div>
        </div>
        <div data-stagger="110" className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
          {SKILL_GROUPS.map((g) => (
            <SkillCard key={g.id} group={g} />
          ))}
        </div>
      </div>
    </section>
  );
}
