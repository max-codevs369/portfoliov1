import { ArrowUpRight, Lock } from "lucide-react";

export function ProjectShot({ project, sizes, className = "", parallax = false, eager = false }) {
  return (
    <img
      src={`/projects/${project.id}-480.webp`}
      srcSet={`/projects/${project.id}-480.webp 480w, /projects/${project.id}-960.webp 960w`}
      sizes={sizes}
      width="960"
      height="600"
      alt={`Tampilan ${project.title}`}
      loading={eager ? "eager" : "lazy"}
      decoding="async"
      className={`${parallax ? "shot-parallax scale-[1.16]" : ""} h-full w-full object-cover object-top ${className}`}
    />
  );
}

export function ProjectCard({ project, index, onOpen }) {
  return (
    <article
      data-tilt
      className="group relative isolate flex flex-col overflow-hidden rounded-2xl border border-zinc-800 bg-zinc-950/80 transition-colors duration-300 [transform-style:preserve-3d] hover:border-[color:var(--accent)] focus-within:border-[color:var(--accent)]"
      style={{ "--accent": project.accent }}
    >
      <span className="card-glow pointer-events-none absolute inset-0 -z-10 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
      <div className="relative m-3 mb-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900">
        <div className="flex items-center gap-1.5 border-b border-zinc-800 bg-zinc-950 px-3 py-2" aria-hidden="true">
          <span className="h-2 w-2 rounded-full bg-zinc-700" />
          <span className="h-2 w-2 rounded-full bg-zinc-700" />
          <span className="h-2 w-2 rounded-full bg-zinc-700" />
          <span className="ml-2 truncate font-mono text-[11px] text-zinc-400">{project.site.replace("https://", "")}</span>
        </div>
        <div className="aspect-[16/10] overflow-hidden">
          <ProjectShot project={project} parallax sizes="(min-width: 1024px) 360px, (min-width: 640px) 45vw, 92vw" />
        </div>
      </div>

      <div className="flex flex-1 flex-col p-6">
        <div className="flex items-center gap-2 font-mono text-xs">
          <span style={{ color: project.accent }}>{String(index + 1).padStart(2, "0")}</span>
          <span className="text-zinc-400">/</span>
          <span className="inline-flex items-center gap-1 text-zinc-400">
            {project.visibility === "Privat" && <Lock size={11} aria-hidden="true" />}
            {project.visibility}
          </span>
          <span className="ml-auto inline-flex items-center gap-1.5 text-emerald-300">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" /> Online
          </span>
        </div>
        <h3 className="mt-3 text-xl font-semibold tracking-tight">
          <button
            type="button"
            onClick={() => onOpen(project)}
            aria-haspopup="dialog"
            className="text-left after:absolute after:inset-0 after:content-[''] focus-visible:outline-none"
          >
            {project.title}
          </button>
        </h3>
        <p className="mt-2 flex-1 text-sm leading-relaxed text-zinc-400">{project.summary}</p>
        <ul className="mt-5 flex flex-wrap gap-1.5">
          {project.stack.slice(0, 4).map((t) => (
            <li key={t} className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
              {t}
            </li>
          ))}
        </ul>
        <span className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium" style={{ color: project.accent }} aria-hidden="true">
          Lihat detail
          <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </span>
      </div>
    </article>
  );
}
