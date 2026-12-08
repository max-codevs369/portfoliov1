import { ArrowUpRight, Lock } from "lucide-react";
import { HandArrow } from "./Note";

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
      draggable={false}
      className={`${parallax ? "shot-parallax scale-[1.16]" : ""} h-full w-full object-cover object-top ${className}`}
    />
  );
}

export function ProjectCard({ project, index, onOpen, wide = false, className = "" }) {
  return (
    <div className={`[perspective:1100px] ${className}`}>
      <article
        data-tilt
        data-rubber
        data-tilt-x={wide ? 5 : 8}
        data-tilt-y={wide ? 6 : 11}
        className="tilt-card group relative isolate flex h-full cursor-pointer select-none flex-col rounded-2xl bg-zinc-950/80"
        style={{ "--accent": project.accent }}
        onClick={() => onOpen(project)}
      >
        <span className="pointer-events-none absolute inset-0 rounded-2xl border border-zinc-800" />
        <span className="card-edge pointer-events-none absolute inset-0 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100 group-focus-within:opacity-100" />
        <span className="card-glow pointer-events-none absolute inset-0 -z-10 rounded-2xl opacity-0 transition-opacity duration-300 group-hover:opacity-100" />

        {project.note && (
          <span
            data-z="60"
            style={{ "--z": 60 }}
            className="pointer-events-none absolute -right-2 -top-4 z-20 flex items-end gap-1 sm:-right-4"
            aria-hidden="true"
          >
            <HandArrow dir="left" className="h-8 w-9 text-amber-200" />
            <span className="sticker relative rotate-6 rounded-md bg-amber-200 px-2.5 pb-1 pt-1.5 text-lg text-zinc-900 shadow-lg shadow-black/40">
              {project.note}
            </span>
          </span>
        )}

        <div className={`flex h-full flex-col ${wide ? "lg:flex-row" : ""}`}>
          <div
            data-z="34"
            style={{ "--z": 34 }}
            className={`relative m-3 mb-0 overflow-hidden rounded-xl border border-zinc-800 bg-zinc-900 shadow-2xl shadow-black/50 ${wide ? "lg:mb-3 lg:w-[56%] lg:shrink-0" : ""}`}
          >
            <div className="flex items-center gap-1.5 border-b border-zinc-800 bg-zinc-950 px-3 py-2" aria-hidden="true">
              <span className="h-2 w-2 rounded-full bg-red-400/70" />
              <span className="h-2 w-2 rounded-full bg-amber-400/70" />
              <span className="h-2 w-2 rounded-full bg-emerald-400/70" />
              <span className="ml-2 truncate font-mono text-[11px] text-zinc-400">{project.site.replace("https://", "")}</span>
            </div>
            <div className={`overflow-hidden ${wide ? "aspect-[16/10] lg:aspect-auto lg:h-[calc(100%-29px)]" : "aspect-[16/10]"}`}>
              <ProjectShot
                project={project}
                parallax
                sizes={wide ? "(min-width: 1024px) 560px, (min-width: 640px) 90vw, 92vw" : "(min-width: 1024px) 360px, (min-width: 640px) 45vw, 92vw"}
              />
            </div>
            <span className="card-glare pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-300 group-hover:opacity-100" />
          </div>

          <div className={`flex flex-1 flex-col p-6 ${wide ? "lg:justify-center lg:p-8" : ""}`}>
            <div data-z="18" style={{ "--z": 18 }} className="flex items-center gap-2 font-mono text-xs">
              <span style={{ color: project.accent }}>{String(index + 1).padStart(2, "0")}</span>
              <span className="text-zinc-400">/</span>
              <span className="inline-flex items-center gap-1 text-zinc-400">
                {project.visibility === "Privat" && <Lock size={11} aria-hidden="true" />}
                {project.visibility}
              </span>
              <span className="ml-auto inline-flex items-center gap-1.5 text-emerald-300">
                <span className="relative flex h-1.5 w-1.5">
                  <span className="pulse-ring absolute inset-0 rounded-full bg-emerald-400" />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-emerald-400" />
                </span>
                Online
              </span>
            </div>
            <h3 data-z="40" style={{ "--z": 40 }} className={`mt-3 font-semibold tracking-tight ${wide ? "text-2xl lg:text-3xl" : "text-xl"}`}>
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  onOpen(project);
                }}
                aria-haspopup="dialog"
                className="rounded text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[color:var(--accent)] focus-visible:ring-offset-4 focus-visible:ring-offset-zinc-950"
              >
                {project.title}
              </button>
            </h3>
            <p data-z="14" style={{ "--z": 14 }} className={`mt-2 text-sm leading-relaxed text-zinc-400 ${wide ? "" : "flex-1"}`}>
              {project.summary}
            </p>
            <ul data-z="24" style={{ "--z": 24 }} className="mt-5 flex flex-wrap gap-1.5">
              {project.stack.slice(0, wide ? 6 : 4).map((t) => (
                <li key={t} className="rounded-md border border-zinc-800 bg-zinc-900 px-2 py-0.5 font-mono text-[11px] text-zinc-300">
                  {t}
                </li>
              ))}
            </ul>
            <span
              data-z="30"
              style={{ "--z": 30, color: project.accent }}
              className="mt-6 inline-flex w-fit items-center gap-1.5 text-sm font-medium"
              aria-hidden="true"
            >
              Lihat detail
              <ArrowUpRight size={16} className="transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </span>
          </div>
        </div>
      </article>
    </div>
  );
}
