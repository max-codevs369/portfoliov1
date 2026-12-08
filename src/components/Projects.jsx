import { PROJECTS } from "../data/content";
import { SectionHeading } from "./SectionHeading";
import { ProjectCard } from "./ProjectCard";
import { HandArrow, Note } from "./Note";

const LAYOUT = [
  { span: "sm:col-span-2 lg:col-span-4", wide: true },
  { span: "lg:col-span-2" },
  { span: "lg:col-span-2" },
  { span: "lg:col-span-2" },
  { span: "lg:col-span-2" },
  { span: "sm:col-span-2 lg:col-span-6", wide: true },
];

export function Projects({ onOpen }) {
  return (
    <section
      id="projects"
      style={{ "--cv-sm": "4100px", "--cv-md": "2500px", "--cv-lg": "1900px" }}
      className="cv scroll-mt-16 border-b border-zinc-900 px-5 py-24 sm:px-8 sm:py-32"
    >
      <div className="mx-auto max-w-6xl">
        <div className="relative">
          <SectionHeading index="03" label="Karya" title="Enam proyek yang sudah online">
            Semuanya saya kerjakan sendiri dari nol sampai rilis. Klik salah satu untuk melihat fitur, tantangan, dan teknologi di baliknya.
          </SectionHeading>
          <div className="pointer-events-none absolute right-2 top-16 hidden items-end gap-1 lg:flex" aria-hidden="true">
            <Note rotate={-6}>coba gerakin kartunya</Note>
            <HandArrow dir="down" className="h-12 w-12 text-amber-200" />
          </div>
        </div>
        <div data-stagger="120" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-6">
          {PROJECTS.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} onOpen={onOpen} wide={LAYOUT[i]?.wide} className={LAYOUT[i]?.span} />
          ))}
        </div>
      </div>
    </section>
  );
}
