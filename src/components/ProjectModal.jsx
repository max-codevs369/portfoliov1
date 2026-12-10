import { useCallback, useEffect, useRef, useState } from "react";
import { X, ArrowUpRight, Github, Lock } from "lucide-react";
import { ProjectShot } from "./ProjectCard";

export function ProjectModal({ project, onClose }) {
  const panel = useRef(null);
  const backdrop = useRef(null);
  const closeBtn = useRef(null);
  const [closing, setClosing] = useState(false);
  const timer = useRef(0);

  const requestClose = useCallback(() => {
    if (timer.current) return;
    setClosing(true);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    timer.current = setTimeout(() => {
      timer.current = 0;
      setClosing(false);
      onClose();
    }, reduce ? 200 : 270);
  }, [onClose]);

  useEffect(() => () => clearTimeout(timer.current), []);

  useEffect(() => {
    if (!project) return;
    const opener = document.activeElement;
    const root = document.documentElement;
    root.classList.add("locked");
    closeBtn.current?.focus({ preventScroll: true });

    const onKey = (e) => {
      if (e.key === "Escape") requestClose();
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
  }, [project, requestClose]);

  if (!project) return null;

  return (
    <div className={`fixed inset-0 z-[60] flex items-end justify-center sm:items-center sm:p-6 ${closing ? "is-closing" : ""}`}>
      <div ref={backdrop} className="modal-backdrop absolute inset-0 bg-ink/90" onClick={requestClose} />
      <div
        ref={panel}
        role="dialog"
        aria-modal="true"
        aria-labelledby="project-title"
        className="modal-panel relative isolate w-full max-w-3xl overflow-hidden rounded-t-[28px] bg-coal shadow-2xl sm:rounded-[28px]"
        style={{ "--accent": project.accent }}
      >
        <span className="pointer-events-none absolute inset-0 z-10 rounded-[inherit] border border-line shadow-[inset_0_0_0_3px_var(--color-coal)]" aria-hidden="true" />
        <div className="modal-scroll max-h-[94svh] overflow-y-auto overscroll-contain">
        <div className="relative m-2 aspect-[16/9] sm:m-2.5">
          <div className="absolute inset-0 overflow-hidden rounded-t-[22px] [mask-image:linear-gradient(to_bottom,#000_35%,transparent_92%)]">
            <ProjectShot project={project} sizes="(min-width: 1024px) 640px, 94vw" eager className="modal-shot" />
          </div>
          <button
            ref={closeBtn}
            type="button"
            onClick={requestClose}
            className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-paper text-ink transition-transform hover:rotate-90"
            aria-label="Tutup detail proyek"
          >
            <X size={20} />
          </button>
        </div>

        <div className="-mt-16 space-y-9 px-6 pb-8 sm:px-10 sm:pb-10">
          <div data-modal-item style={{ "--i": 0 }} className="relative">
            <p className="text-sm font-semibold" style={{ color: project.accent }}>
              {project.tagline}
            </p>
            <h2 id="project-title" className="mt-1 text-5xl font-black tracking-[-0.05em] sm:text-6xl">
              {project.title}
            </h2>
          </div>

          <div data-modal-item style={{ "--i": 1 }} className="space-y-4 text-lg leading-relaxed text-paper/90">
            {project.overview.map((p) => (
              <p key={p.slice(0, 24)}>{p}</p>
            ))}
          </div>

          <div data-modal-item style={{ "--i": 2 }}>
            <h3 className="mb-4 text-sm font-bold text-muted">Yang bisa dilakukan</h3>
            <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
              {project.features.map((f) => (
                <li key={f} className="flex gap-3 leading-snug text-paper">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full" style={{ background: project.accent }} aria-hidden="true" />
                  {f}
                </li>
              ))}
            </ul>
          </div>

          <div data-modal-item style={{ "--i": 3 }}>
            <h3 className="mb-4 text-sm font-bold text-muted">Dibangun dengan</h3>
            <ul className="flex flex-wrap gap-2">
              {project.stack.map((t) => (
                <li key={t} className="rounded-full bg-soot px-3.5 py-1.5 text-sm font-medium text-paper">
                  {t}
                </li>
              ))}
            </ul>
          </div>

          <div data-modal-item style={{ "--i": 4 }} className="flex flex-wrap items-center gap-3 border-t border-line pt-7">
            <a
              href={project.site}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 rounded-full bg-paper px-5 py-3 text-sm font-bold text-ink transition-colors hover:bg-lime"
            >
              Coba aplikasinya <ArrowUpRight size={16} aria-hidden="true" />
            </a>
            {project.repo ? (
              <a
                href={project.repo}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3 text-sm font-bold text-paper transition-colors hover:border-paper"
              >
                <Github size={16} aria-hidden="true" /> Lihat kodenya
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 px-2 text-sm text-muted">
                <Lock size={14} aria-hidden="true" /> Kode sumbernya privat
              </span>
            )}
            {project.membersOnly && <p className="w-full text-sm text-muted">Khusus anggota kelas, masuknya lewat website Mibers Duo Anam.</p>}
          </div>
        </div>
      </div>
        </div>
    </div>
  );
}
