import { useEffect, useRef } from "react";
import { X, ExternalLink, Github, Check, Lock, Server, User } from "lucide-react";
import { ProjectShot } from "./ProjectCard";

export function ProjectModal({ project, onClose }) {
  const panel = useRef(null);
  const backdrop = useRef(null);
  const closeBtn = useRef(null);

  useEffect(() => {
    if (!project) return;
    const opener = document.activeElement;
    const root = document.documentElement;
    root.classList.add("locked");
    closeBtn.current?.focus({ preventScroll: true });
    const p = panel.current;
    const b = backdrop.current;
    import("../lib/motion").then(({ animateModal }) => animateModal(p, b));

    const onKey = (e) => {
      if (e.key === "Escape") onClose();
      if (e.key !== "Tab" || !panel.current) return;
      const items = panel.current.querySelectorAll("a[href], button:not([disabled])");
      if (!items.length) return;
      const first = items[0];
      const last = items[items.length - 1];
      if (e.shiftKey && document.activeElement === first) {
        e.preventDefault();
        last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault();
        first.focus();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      root.classList.remove("locked");
      opener?.focus?.({ preventScroll: true });
    };
  }, [project, onClose]);

  if (!project) return null;

  return (
    <div className="fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6">
      <div ref={backdrop} className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={onClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-title"
        className="relative max-h-[92svh] w-full max-w-3xl overflow-y-auto overscroll-contain rounded-t-2xl border border-zinc-800 bg-zinc-950 shadow-2xl sm:rounded-2xl"
        style={{ "--accent": project.accent }}
      >
        <div className="relative aspect-[16/8] overflow-hidden border-b border-zinc-800">
          <ProjectShot project={project} sizes="(min-width: 768px) 768px, 100vw" eager />
          <div className="absolute inset-0 bg-gradient-to-t from-zinc-950 via-zinc-950/75 to-zinc-950/10" />
          <button
            ref={closeBtn}
            type="button"
            onClick={onClose}
            className="absolute right-3 top-3 rounded-full border border-white/10 bg-black/60 p-2 text-zinc-100 backdrop-blur hover:bg-black/80"
            aria-label="Tutup detail proyek"
          >
            <X size={18} />
          </button>
          <div className="absolute inset-x-6 bottom-5">
            <p className="font-mono text-xs" style={{ color: project.accent }}>
              {project.tagline}
            </p>
            <h2 id="project-title" className="mt-1 text-3xl font-semibold tracking-tight sm:text-4xl">
              {project.title}
            </h2>
          </div>
        </div>

        <div className="space-y-8 p-6 sm:p-8">
          <div data-modal-item className="flex flex-wrap gap-3">
            <a
              href={project.site}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold text-zinc-950 transition hover:brightness-110"
              style={{ background: project.accent }}
            >
              Buka website <ExternalLink size={15} aria-hidden="true" />
            </a>
            {project.repo ? (
              <a
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2.5 text-sm font-semibold text-zinc-100 transition hover:border-zinc-400"
              >
                <Github size={15} aria-hidden="true" /> Source code
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 rounded-lg border border-zinc-800 px-4 py-2.5 text-sm text-zinc-400">
                <Lock size={14} aria-hidden="true" /> Repository privat
              </span>
            )}
          </div>
          {project.membersOnly && (
            <p data-modal-item className="-mt-5 text-xs text-zinc-400">
              Aplikasi ini hanya bisa dipakai oleh anggota kelas yang masuk lewat website Mibers Duo Anam.
            </p>
          )}

          <div data-modal-item className="space-y-4 leading-relaxed text-zinc-300">
            {project.overview.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>

          <div data-modal-item>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-400">Fitur utama</h3>
            <ul className="grid gap-2.5 sm:grid-cols-2">
              {project.features.map((f) => (
                <li key={f} className="flex gap-2.5 text-sm text-zinc-200">
                  <Check size={16} className="mt-0.5 shrink-0" style={{ color: project.accent }} aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <div data-modal-item>
            <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-zinc-400">Tantangan & solusi</h3>
            <div className="grid gap-3 sm:grid-cols-2">
              {project.challenges.map((c) => (
                <div key={c.title} className="rounded-xl border border-zinc-800 bg-zinc-900/50 p-4">
                  <p className="text-sm font-semibold text-zinc-100">{c.title}</p>
                  <p className="mt-1.5 text-sm leading-relaxed text-zinc-400">{c.text}</p>
                </div>
              ))}
            </div>
          </div>

          <div data-modal-item className="grid gap-6 border-t border-zinc-800 pt-6 sm:grid-cols-[1fr_auto]">
            <div>
              <h3 className="mb-3 text-sm font-semibold uppercase tracking-wider text-zinc-400">Teknologi</h3>
              <ul className="flex flex-wrap gap-2">
                {project.stack.map((t) => (
                  <li key={t} className="rounded-md border border-zinc-800 bg-zinc-900 px-2.5 py-1 font-mono text-xs text-zinc-200">
                    {t}
                  </li>
                ))}
              </ul>
            </div>
            <dl className="space-y-2 text-sm">
              <div className="flex items-center gap-2 text-zinc-400">
                <User size={14} aria-hidden="true" />
                <dt className="sr-only">Peran</dt>
                <dd className="text-zinc-200">{project.role}</dd>
              </div>
              <div className="flex items-center gap-2 text-zinc-400">
                <Server size={14} aria-hidden="true" />
                <dt className="sr-only">Hosting</dt>
                <dd className="text-zinc-200">{project.hosting}</dd>
              </div>
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
