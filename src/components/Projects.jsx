import { PROJECTS } from "../data/content";
import { SectionHeading } from "./SectionHeading";
import { ProjectCard } from "./ProjectCard";
import { useT } from "../i18n";

export function Projects({ onOpen }) {
  const t = useT();
  return (
    <section id="projects" style={{ "--cv-sm": "5000px", "--cv-md": "6000px", "--cv-lg": "3900px" }} className="cv-lite scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36">
      <div className="mx-auto max-w-7xl">
        <div className="relative">
          <SectionHeading label={t.projects.label} title={t.projects.title}>
            {t.projects.intro}
          </SectionHeading>
        </div>

        <div className="space-y-8 lg:space-y-0">
          {PROJECTS.map((p, i) => (
            <div key={p.id} data-stack-item className="lg:sticky lg:pb-[14vh] last:lg:pb-0" style={{ top: `calc(5.5rem + ${i * 1.1}rem)` }}>
              <div data-stack className="origin-top">
                <ProjectCard project={{ ...p, ...t.projects.items[p.id] }} index={i} total={PROJECTS.length} onOpen={onOpen} />
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
