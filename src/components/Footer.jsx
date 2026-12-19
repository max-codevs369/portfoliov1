import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Asterisk } from "lucide-react";
import { SOCIALS } from "../data/content";
import { useT } from "../i18n";
import { visits } from "../lib/visits";

const DIGITS = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];

// A small flip-clock odometer: every digit is a 0-9 strip that rolls into place once the footer is on screen.
function Odometer({ value, run }) {
  const text = String(value).padStart(3, "0");
  const lead = text.length - String(value).length;
  return (
    <span className="flex gap-1" aria-hidden="true">
      {[...text].map((d, i) => (
        <span
          key={text.length - i}
          className={`relative block h-[1.55em] w-[1.1em] overflow-hidden rounded-lg border text-center text-2xl font-black leading-[1.55em] tabular-nums after:absolute after:inset-x-0 after:top-1/2 after:h-px after:bg-ink/70 sm:text-[1.7rem] ${i < lead ? "border-line bg-paper/[0.03] text-muted/30" : "border-lime/25 bg-lime/[0.08] text-lime"}`}
        >
          <span className="odo-strip block" style={{ transform: `translateY(${run ? -Number(d) * 10 : 0}%)`, transitionDelay: `${(text.length - 1 - i) * 110}ms` }}>
            {DIGITS.map((n) => (
              <span key={n} className="block h-[1.55em]">
                {n}
              </span>
            ))}
          </span>
        </span>
      ))}
    </span>
  );
}

export function VisitCounter() {
  const t = useT().footer.visits;
  const ref = useRef(null);
  const [data, setData] = useState(null);
  const [seen, setSeen] = useState(false);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    let live = true;
    visits().then((d) => live && (d ? setData(d) : setFailed(true)));
    const io = new IntersectionObserver(([e]) => e.isIntersecting && (setSeen(true), io.disconnect()), { rootMargin: "0px 0px -10% 0px" });
    if (ref.current) io.observe(ref.current);
    return () => {
      live = false;
      io.disconnect();
    };
  }, []);

  if (failed) return null;
  const today = data?.today || 0;
  const shown = seen && !!data;

  return (
    <div ref={ref} title={t.label} className={`flex items-center gap-3.5 transition-opacity duration-500 ${data ? "opacity-100" : "opacity-0"}`}>
      <p className="sr-only">{`${today} ${t.today(today)}`}</p>
      <Odometer value={today} run={shown} />
      <div className="text-left" aria-hidden="true">
        <p className="text-sm font-semibold leading-tight text-paper/85">{t.today(today)}</p>
        <p className={`odo-note mt-0.5 font-hand text-lg leading-none text-lime ${shown ? "is-in" : ""}`}>{t.you}</p>
      </div>
    </div>
  );
}

export function BigText({ children, dir = -1, star = false, id }) {
  return (
    <div id={id} className="cv py-10 sm:py-16" style={{ "--cv-sm": "calc(16vw + 5rem)", "--cv-md": "calc(16vw + 8rem)", "--cv-lg": "calc(16vw + 8rem)" }} aria-hidden="true">
      <p data-slide={dir} className="outline-text whitespace-nowrap text-[16vw] font-black leading-none tracking-[-0.06em]">
        {children}
        {star && <Asterisk className="ml-[0.12em] inline h-[0.62em] w-[0.62em] align-[0.02em] text-paper/10" strokeWidth={2.4} aria-hidden="true" />}
      </p>
    </div>
  );
}

export function Footer() {
  const t = useT().footer;
  const links = [
    { href: SOCIALS.github, label: "GitHub", value: "max-codevs369" },
    { href: SOCIALS.linkedin, label: "LinkedIn", value: "Gani Gustio" },
    { href: SOCIALS.instagram, label: "Instagram", value: "@ganzeventeen" },
    { href: `mailto:${SOCIALS.email}`, label: "Email", value: t.sendMsg },
  ];
  return (
    <footer
      className="cv relative px-5 pb-8 sm:px-8 sm:pb-10"
      style={{ "--cv-sm": "900px", "--cv-md": "820px", "--cv-lg": "860px" }}
    >
      <BigText dir={1} star>
        {t.big}
      </BigText>

      <div className="mx-auto max-w-7xl">
        <div className="flex flex-col gap-8 border-t border-line pt-10 lg:flex-row lg:items-end lg:justify-between">
          <div className="min-w-0">
            <p className="font-hand text-2xl text-lime">{t.idea}</p>
            <a
              href={`mailto:${SOCIALS.email}`}
              className="group mt-2 inline-flex max-w-full items-center gap-2 text-[clamp(1.15rem,5.2vw,2.25rem)] font-black tracking-[-0.03em] text-paper transition-colors hover:text-iris"
            >
              <span className="truncate">{SOCIALS.email}</span>
              <ArrowUpRight className="h-[1em] w-[1em] shrink-0 transition-transform group-hover:-translate-y-1 group-hover:translate-x-1" aria-hidden="true" />
            </a>
          </div>

          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:gap-3 lg:w-auto">
            {links.map(({ href, label, value }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className="group flex min-h-14 flex-col justify-center rounded-2xl border border-line px-4 py-3 transition-colors hover:border-iris lg:min-w-36"
                >
                  <span className="flex items-center justify-between text-sm font-bold text-paper">
                    {label}
                    <ArrowUpRight size={14} className="text-muted transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-iris" aria-hidden="true" />
                  </span>
                  <span className="mt-0.5 truncate text-xs text-muted">{value}</span>
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div className="footer-stage mt-14 overflow-hidden" aria-hidden="true">
          <p data-footer-rise className="footer-word select-none text-center text-[21vw] font-black leading-[0.78] tracking-[-0.07em] lg:text-[17vw] 2xl:text-[15rem]">
            Gani<span className="text-iris [-webkit-text-fill-color:var(--color-iris)]">.</span>
          </p>
        </div>

        <div className="mt-6 flex flex-col-reverse items-center gap-4 border-t border-line pt-6 text-center sm:flex-row sm:justify-between sm:text-left">
          <div className="flex flex-col items-center gap-5 sm:items-start">
            <VisitCounter />
            <p className="text-xs leading-relaxed text-muted sm:text-sm">
              © 2026 Gani Gustio. {t.made}
            </p>
          </div>
          <a
            href="#home"
            className="group inline-flex shrink-0 items-center gap-3 whitespace-nowrap rounded-full border border-line py-1.5 pl-4 pr-1.5 text-sm font-semibold text-paper transition-colors hover:border-paper"
          >
            {t.top}
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-paper text-ink transition-transform group-hover:-translate-y-0.5">
              <ArrowUp size={16} aria-hidden="true" />
            </span>
          </a>
        </div>
      </div>
    </footer>
  );
}
