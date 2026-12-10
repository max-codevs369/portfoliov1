import { useEffect, useRef, useState } from "react";
import { ArrowUp, ArrowUpRight, Asterisk } from "lucide-react";
import { SOCIALS } from "../data/content";
import { useT } from "../i18n";
import { visits } from "../lib/visits";

function useCountUp(target, run) {
  const [value, setValue] = useState(0);
  useEffect(() => {
    if (!run || !target) return;
    let raf = 0;
    const began = performance.now();
    const duration = matchMedia("(prefers-reduced-motion: reduce)").matches ? 1 : Math.min(1400, 500 + Math.log10(target + 1) * 260);
    const tick = (now) => {
      const p = Math.min(1, (now - began) / duration);
      setValue(Math.round(target * (1 - (1 - p) ** 3)));
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [target, run]);
  return value;
}

function Num({ text, n, fmt }) {
  const [before, after] = text.split("{n}");
  return (
    <>
      {before}
      <b className="font-bold tabular-nums text-paper">{fmt.format(n)}</b>
      {after}
    </>
  );
}

function VisitCounter() {
  const dict = useT();
  const t = dict.footer.visits;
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

  const total = useCountUp(data?.total || 0, seen);
  const today = useCountUp(data?.today || 0, seen);
  if (failed) return null;
  const fmt = new Intl.NumberFormat(dict.locale);

  return (
    <p
      ref={ref}
      title={t.label}
      className={`inline-flex h-8 items-center gap-2.5 rounded-full border border-line px-3.5 text-xs text-muted transition-opacity duration-500 sm:text-[13px] ${data ? "opacity-100" : "opacity-0"}`}
    >
      <span className="relative flex h-2 w-2" aria-hidden="true">
        <span className="pulse-ring absolute inset-0 rounded-full bg-lime" />
        <span className="relative h-2 w-2 rounded-full bg-lime" />
      </span>
      <span className="sr-only">{t.label}: </span>
      <span aria-live="off">
        <Num text={t.total} n={total} fmt={fmt} />
        <span className="mx-2 text-line" aria-hidden="true">/</span>
        <Num text={t.today} n={today} fmt={fmt} />
      </span>
    </p>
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
        <div className="flex flex-col gap-8 border-t border-line pt-10 md:flex-row md:items-end md:justify-between">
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

          <ul className="grid grid-cols-2 gap-2 sm:grid-cols-4 md:w-auto md:gap-3">
            {links.map(({ href, label, value }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className="group flex min-h-14 flex-col justify-center rounded-2xl border border-line px-4 py-3 transition-colors hover:border-iris md:min-w-36"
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
          <div className="flex flex-col items-center gap-3 sm:items-start">
            <VisitCounter />
            <p className="text-xs leading-relaxed text-muted sm:text-sm">
              © 2026 Gani Gustio. {t.made}
            </p>
          </div>
          <a
            href="#home"
            className="group inline-flex items-center gap-3 rounded-full border border-line py-1.5 pl-4 pr-1.5 text-sm font-semibold text-paper transition-colors hover:border-paper"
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
