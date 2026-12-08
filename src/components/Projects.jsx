import { PROJECTS } from "../data/content";
import { SectionHeading } from "./SectionHeading";
import { ProjectCard } from "./ProjectCard";
import { HandArrow, Note } from "./Note";

export function Projects({ onOpen }) {
  return (
    <section id="projects" className="scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="relative">
          <SectionHeading label="Proyek" title="Enam aplikasi yang sudah online.">
            Semuanya saya kerjakan sendiri dari nol sampai rilis. Klik salah satu untuk lihat fitur dan teknologinya.
          </SectionHeading>
          <div className="pointer-events-none absolute bottom-0 right-2 hidden items-end gap-1 text-lime lg:flex" aria-hidden="true">
            <Note rotate={-6}>scroll pelan-pelan, kartunya numpuk</Note>
            <HandArrow dir="down" className="h-12 w-12" />
          </div>
        </div>

        <div className="space-y-8 lg:space-y-0">
          {PROJECTS.map((p, i) => (
            <div key={p.id} data-stack-item className="lg:sticky lg:pb-[14vh] last:lg:pb-0" style={{ top: `calc(5.5rem + ${i * 1.1}rem)` }}>
              <div data-stack className="origin-top">
                <ProjectCard project={p} index={i} total={PROJECTS.length} onOpen={onOpen} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
