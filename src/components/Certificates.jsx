import { useCallback, useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { Award, Maximize2, X } from "lucide-react";
import { CERTIFICATES } from "../data/content";
import { SectionHeading } from "./SectionHeading";
import { HandArrow, Note } from "./Note";
import { useT } from "../i18n";

export function Lightbox({ cert, onClose }) {
  const c = useT().certs;
  const closeBtn = useRef(null);
  useEffect(() => {
    const opener = document.activeElement;
    document.documentElement.classList.add("locked");
    closeBtn.current?.focus({ preventScroll: true });
    const onKey = (e) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      document.documentElement.classList.remove("locked");
      opener?.focus?.({ preventScroll: true });
    };
  }, [onClose]);

  return (
    <div role="dialog" aria-modal="true" aria-label={c.dialog(cert.title, cert.issuer)} className="fixed inset-0 z-[60] flex items-center justify-center p-4 sm:p-10">
      <div className="modal-backdrop absolute inset-0 bg-ink/90" onClick={onClose} />
      <img
        src={`/certificates/${cert.image}-1920.webp`}
        srcSet={`/certificates/${cert.image}-1280.webp 1280w, /certificates/${cert.image}-1920.webp 1920w`}
        sizes="92vw"
        width="1920"
        height="1357"
        alt={c.alt(cert.title, cert.issuer)}
        className="modal-panel relative max-h-full w-auto max-w-full rounded-xl shadow-2xl"
      />
      <button
        ref={closeBtn}
        type="button"
        onClick={onClose}
        className="absolute right-4 top-4 flex h-11 w-11 items-center justify-center rounded-full bg-paper text-ink transition-transform hover:rotate-90"
        aria-label={c.close}
      >
        <X size={20} />
      </button>
    </div>
  );
}

export function Certificates() {
  const [open, setOpen] = useState(null);
  const close = useCallback(() => setOpen(null), []);
  const c = useT().certs;
  const cert = { ...CERTIFICATES[0], ...c[CERTIFICATES[0].id] };

  return (
    <section
      id="certificates"
      style={{ "--cv-sm": "1500px", "--cv-md": "1300px", "--cv-lg": "900px" }}
      className="cv scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading label={c.label} title={c.title} />

        <div className="grid items-center gap-14 lg:grid-cols-[1.25fr_1fr]">
          <div data-reveal className="relative px-2 pt-4 sm:px-6">
            <div data-sway className="[perspective:1400px]">
              <button
                type="button"
                data-tilt
                data-rubber
                data-tilt-x="7"
                data-tilt-y="9"
                onClick={() => setOpen(cert)}
                aria-label={c.zoom(cert.title, cert.issuer)}
                className="tilt-card tape group relative block w-full -rotate-2 rounded-xl bg-paper p-2 shadow-[0_40px_80px_-20px_rgba(0,0,0,0.85)] sm:p-3"
              >
                <img
                  src={`/certificates/${cert.image}-640.webp`}
                  srcSet={`/certificates/${cert.image}-640.webp 640w, /certificates/${cert.image}-1280.webp 1280w`}
                  sizes="(min-width: 1024px) 640px, 92vw"
                  width="1280"
                  height="905"
                  loading="lazy"
                  decoding="async"
                  draggable={false}
                  alt={c.alt(cert.title, cert.issuer)}
                  className="w-full rounded-md"
                />
                <span className="card-glare pointer-events-none absolute inset-0 rounded-xl opacity-0 transition-opacity group-[.is-hover]:opacity-100" />
                <span
                  data-z="40"
                  style={{ "--z": 40 }}
                  className="absolute bottom-4 right-4 flex h-11 w-11 items-center justify-center rounded-full bg-ink text-paper opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100"
                  aria-hidden="true"
                >
                  <Maximize2 size={17} />
                </span>
              </button>
            </div>
            <div className="pointer-events-none absolute -bottom-12 left-4 flex items-start gap-1 text-lime" aria-hidden="true">
              <HandArrow dir="up" className="h-10 w-10" />
              <Note rotate={-3} className="mt-6">
                {c.note}
              </Note>
            </div>
          </div>

          <div data-stagger="90" className="mt-10 lg:mt-0">
            <p className="inline-flex items-center gap-2 rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">
              <Award size={14} aria-hidden="true" /> {cert.issuer}
            </p>
            <h3 className="mt-5 text-4xl font-black tracking-[-0.04em]">{cert.title}</h3>
            <p className="mt-1 text-sm font-semibold text-muted">{cert.date}</p>
            <p className="mt-5 text-lg leading-relaxed text-paper/90">{cert.desc}</p>
            <div className="mt-7 flex items-end gap-4 border-y border-line py-5">
              <span className="text-6xl font-black tracking-[-0.05em] text-iris">{cert.score}</span>
              <span className="pb-2 text-sm font-semibold text-muted">{cert.scoreLabel}</span>
            </div>
            <ul className="mt-6 flex flex-wrap gap-2">
              {cert.tags.map((t) => (
                <li key={t} data-wobble className="cursor-default rounded-full border border-line px-3 py-1 text-sm font-medium text-paper">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
      {open && createPortal(<Lightbox cert={open} onClose={close} />, document.body)}
    </section>
  );
}
