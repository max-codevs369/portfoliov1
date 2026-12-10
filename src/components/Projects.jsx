import { PROJECTS } from "../data/content";
import { SectionHeading } from "./SectionHeading";
import { ProjectCard } from "./ProjectCard";

export function Projects({ onOpen }) {
  return (
    <section id="projects" style={{ "--cv-sm": "5000px", "--cv-md": "6000px", "--cv-lg": "3900px" }} className="cv-lite scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="relative">
          <SectionHeading label="Proyek" title="Enam aplikasi yang sudah online.">
            Semuanya bisa dibuka dan dicoba sekarang juga. Klik kartunya buat lihat fiturnya apa aja.
          </SectionHeading>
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
