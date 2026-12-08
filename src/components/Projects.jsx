import { PROJECTS } from "../data/content";
import { SectionHeading } from "./SectionHeading";
import { ProjectCard } from "./ProjectCard";

export function Projects({ onOpen }) {
  return (
    <section id="projects" style={{ "--cv-sm": "3856px", "--cv-md": "2166px", "--cv-lg": "1638px" }} className="cv scroll-mt-16 border-b border-zinc-900 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="03" label="Karya" title="Enam proyek yang sudah online">
          Semuanya saya kerjakan sendiri dari nol sampai rilis. Klik salah satu untuk melihat fitur, tantangan, dan teknologi di baliknya.
        </SectionHeading>
        <div data-stagger="120" className="grid gap-6 [perspective:1200px] sm:grid-cols-2 lg:grid-cols-3">
          {PROJECTS.map((p, i) => (
            <ProjectCard key={p.id} project={p} index={i} onOpen={onOpen} />
          ))}
        </div>
      </div>
    </section>
  );
}
