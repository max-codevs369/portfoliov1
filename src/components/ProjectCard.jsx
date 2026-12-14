import { ArrowUpRight, Lock } from "lucide-react";
import { HandArrow } from "./Note";
import { useT } from "../i18n";

export function ProjectShot({ project, sizes, className = "", parallax = false, eager = false }) {
  const t = useT();
  return (
    <img
      src={`/projects/${project.id}-480.webp`}
      srcSet={`/projects/${project.id}-480.webp 480w, /projects/${project.id}-960.webp 960w`}
      sizes={sizes}
      width="960"
      height="600"
      alt={t.projects.shot(project.title)}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      draggable={false}
      className={`${parallax ? "shot-parallax scale-[1.18]" : ""} h-full w-full object-cover object-top ${className}`}
    />
  );
}

export function ProjectCard({ project, index, total, onOpen }) {
  const t = useT();
  return (
    <div className="[perspective:1400px]">
      <article
        data-tilt
        data-tilt-x="3"
        data-tilt-y="4"
        onClick={() => onOpen(project)}
        className="tilt-card group relative isolate cursor-pointer select-none rounded-[30px] border border-line bg-coal"
        style={{ "--accent": project.accent }}
      >
        <span className="stack-dim pointer-events-none absolute inset-0 z-30 rounded-[30px] bg-ink opacity-0" aria-hidden="true" />

        {project.note && (
          <span data-note data-z="50" style={{ "--z": 50 }} className="pointer-events-none absolute -top-5 right-6 z-20 flex items-end gap-1 text-lime" aria-hidden="true">
            <HandArrow dir="left" className="h-8 w-9" />
            <span className="sticker tape relative rotate-[5deg] rounded-md bg-lime px-3 pb-1 pt-1.5 text-xl text-ink shadow-lg shadow-black/40">{project.note}</span>
          </span>
        )}

        <div className="grid gap-2 lg:grid-cols-[1fr_1.2fr]">
          <div className="flex flex-col p-7 sm:p-10">
            <div data-z="16" style={{ "--z": 16 }} className="flex items-center gap-3 text-sm font-semibold">
              <span className="text-muted tabular-nums">
                {String(index + 1).padStart(2, "0")}
                <span className="text-muted/80"> / {String(total).padStart(2, "0")}</span>
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-line px-2.5 py-0.5 text-xs text-muted">
                {project.private && <Lock size={11} aria-hidden="true" />}
                {project.private ? t.projects.private : t.projects.public}
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 text-xs text-lime">
                <span className="h-1.5 w-1.5 rounded-full bg-lime" /> {t.projects.online}
              </span>
            </div>

            <h3 data-z="40" style={{ "--z": 40 }} className="mt-8 text-[clamp(2.4rem,5vw,3.8rem)] font-black leading-[0.9] tracking-[-0.05em]">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpen(project);
                }}
                aria-haspopup="dialog"
                className="text-left transition-colors group-hover:text-[color:var(--accent)]"
              >
                {project.title}
              </button>
            </h3>
            <p data-z="24" style={{ "--z": 24 }} className="mt-3 text-lg font-semibold">
              <span style={{ color: project.accent }}>{project.tagline}</span>
            </p>
            <p data-z="12" style={{ "--z": 12 }} className="mt-4 leading-relaxed text-muted">
              {project.summary}
            </p>

            <ul data-z="20" style={{ "--z": 20 }} className="mt-6 flex flex-wrap gap-1.5">
              {project.stack.map((t) => (
                <li key={t} className="rounded-full bg-soot px-3 py-1 text-xs font-medium text-paper">
                  {t}
                </li>
              ))}
            </ul>

            <span
              data-z="30"
              style={{ "--z": 30 }}
              className="mt-auto inline-flex w-fit items-center gap-2 pt-8 text-sm font-bold text-paper"
              aria-hidden="true"
            >
              <span className="flex h-11 w-11 items-center justify-center rounded-full bg-paper text-ink transition-transform duration-500 group-hover:rotate-45 group-hover:bg-[color:var(--accent)]">
                <ArrowUpRight size={18} />
              </span>
              {t.projects.detail}
            </span>
          </div>

          <div data-z="34" style={{ "--z": 34 }} className="shot-frame relative m-3 mt-0 overflow-hidden rounded-[22px] bg-coal lg:m-3 lg:ml-0">
            <div className="absolute inset-x-0 top-0 z-10 flex items-center gap-1.5 bg-ink px-4 py-2.5" aria-hidden="true">
              <span className="h-2.5 w-2.5 rounded-full bg-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-line" />
              <span className="h-2.5 w-2.5 rounded-full bg-line" />
              <span className="ml-2 truncate text-xs font-medium text-muted">{project.site.replace("https://", "")}</span>
            </div>
            <div className="aspect-[16/11] h-full overflow-hidden lg:aspect-auto lg:min-h-[420px]">
              <ProjectShot project={project} parallax sizes="(min-width: 1024px) 640px, 94vw" className="transition-transform duration-700 group-[.is-hover]:scale-[1.22]" />
            </div>
            <span className="card-glare pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-[.is-hover]:opacity-100" />
            <span className="pointer-events-none absolute -inset-px z-20 rounded-[23px] shadow-[inset_0_0_0_3px_var(--color-coal)]" aria-hidden="true" />
          </div>
        </div>
      </article>
    </div>
  );
}
