import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, Check, Globe } from "lucide-react";
import { NAV_ITEMS, SOCIALS } from "../data/content";
import { LANGS, rememberLang, useT } from "../i18n";

const SOCIAL_LINKS = [
  { href: SOCIALS.github, label: "GitHub" },
  { href: SOCIALS.linkedin, label: "LinkedIn" },
  { href: SOCIALS.instagram, label: "Instagram" },
];

const langHref = (l) => l.path;

const pickLang = (e, l) => {
  rememberLang(l.code);
  if (location.hash) {
    e.preventDefault();
    location.href = l.path + location.hash;
  }
};

function LangMenu({ t }) {
  const [open, setOpen] = useState(false);
  const box = useRef(null);
  const current = LANGS.find((l) => l.code === t.code);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !box.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    addEventListener("pointerdown", onDown);
    addEventListener("keydown", onKey);
    return () => {
      removeEventListener("pointerdown", onDown);
      removeEventListener("keydown", onKey);
    };
  }, [open]);

  return (
    <div ref={box} className="relative hidden md:block">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        aria-haspopup="true"
        aria-label={`${current.short} · ${t.nav.language}: ${current.label}`}
        className="inline-flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-full border border-line px-2.5 text-xs font-bold lg:px-3 text-paper transition-colors hover:border-paper"
      >
        <Globe size={15} aria-hidden="true" />
        <span className="hidden lg:inline">{current.short}</span>
      </button>
      {open && (
        <ul className="lang-pop absolute right-0 top-12 w-52 overflow-hidden rounded-2xl border border-line bg-coal p-1.5 shadow-2xl shadow-black/60" aria-label={t.nav.pickLanguage}>
          {LANGS.map((l) => (
            <li key={l.code}>
              <a
                href={langHref(l)}
                hrefLang={l.html}
                lang={l.html}
                onClick={(e) => pickLang(e, l)}
                aria-current={l.code === t.code ? "true" : undefined}
                className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-sm font-semibold transition-colors hover:bg-soot ${l.code === t.code ? "text-lime" : "text-paper"}`}
              >
                {l.label}
                {l.code === t.code ? <Check size={15} aria-hidden="true" /> : <span className="text-[11px] font-bold text-muted">{l.short}</span>}
              </a>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function Navbar({ active, onNavigate }) {
  const t = useT();
  const [open, setOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const panel = useRef(null);
  const pending = useRef(false);

  useEffect(() => {
    if (!menu || !pending.current) return;
    pending.current = false;
    void panel.current?.offsetWidth;
    setOpen(true);
  }, [menu]);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const root = document.documentElement;
    root.classList.add("locked");
    const onKey = (e) => e.key === "Escape" && setOpen(false);
    const wide = matchMedia("(min-width: 768px)");
    const onWide = () => wide.matches && setOpen(false);
    addEventListener("keydown", onKey);
    wide.addEventListener("change", onWide);
    return () => {
      root.classList.remove("locked");
      removeEventListener("keydown", onKey);
      wide.removeEventListener("change", onWide);
    };
  }, [open]);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    onNavigate(id);
  };

  const links = NAV_ITEMS.filter((id) => id !== "home" && id !== "contact");
  const solid = scrolled || open;

  return (
    <header className={`nav-shell fixed inset-x-0 top-0 z-50 ${open ? "is-open" : ""}`}>
      <div className={`nav-glass absolute inset-x-0 top-0 h-16 ${solid ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />
      <div className="scroll-progress absolute inset-x-0 top-[62px] z-20 h-[2px] origin-left scale-x-0 bg-iris" />
      <nav className="relative z-10 mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8" aria-label={t.nav.aria}>
        <a href="#home" onClick={(e) => go(e, "home")} className="text-lg font-black tracking-[-0.04em]">
          Gani Gustio<span className="text-iris">.</span>
        </a>

        <ul className="hidden items-center md:flex lg:gap-1">
          {links.map((id) => (
            <li key={id}>
              <a
                href={`#${id}`}
                onClick={(e) => go(e, id)}
                aria-current={active === id ? "true" : undefined}
                className={`relative block whitespace-nowrap rounded-full px-2.5 py-2 text-[13px] font-semibold transition-colors lg:px-4 lg:text-sm ${
                  active === id ? "bg-paper text-ink" : "text-muted hover:text-paper"
                }`}
              >
                {t.nav[id]}
              </a>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-2 md:flex">
          <LangMenu t={t} />
          <a
            href="#contact"
            onClick={(e) => go(e, "contact")}
            data-magnetic="0.25"
            className="whitespace-nowrap rounded-full bg-lime px-4 py-2.5 text-[13px] font-bold text-ink transition-colors hover:bg-paper lg:px-5 lg:text-sm"
          >
            {t.nav.contact}
          </a>
        </div>

        <button
          type="button"
          className="burger -mr-2 flex h-11 w-11 items-center justify-center rounded-full text-paper md:hidden"
          onClick={() => {
            if (!menu) {
              pending.current = true;
              setMenu(true);
            } else setOpen((o) => !o);
          }}
          aria-label={open ? t.nav.close : t.nav.open}
          aria-expanded={open}
          aria-controls={menu ? "menu-ponsel" : undefined}
        >
          <span className="burger-lines" aria-hidden="true">
            <span />
            <span />
            <span />
          </span>
        </button>
      </nav>

      {menu && (
      <div ref={panel} id="menu-ponsel" inert={!open} className="mobile-menu fixed inset-0 z-0 flex flex-col px-5 pb-8 pt-24 md:hidden">
        <ol className="flex flex-col">
          {NAV_ITEMS.filter((id) => id !== "home").map((id, i) => (
            <li key={id} className="menu-item overflow-hidden" style={{ "--i": i }}>
              <a
                href={`#${id}`}
                onClick={(e) => go(e, id)}
                aria-current={active === id ? "true" : undefined}
                className={`menu-link flex items-baseline gap-4 border-b border-line/70 py-3 text-[clamp(2rem,10vw,2.75rem)] font-black leading-none tracking-[-0.045em] ${
                  active === id ? "text-iris" : "text-paper"
                }`}
              >
                <span className="w-7 text-xs font-semibold tabular-nums tracking-normal text-muted">{String(i + 1).padStart(2, "0")}</span>
                {t.nav[id]}
                {active === id && <span className="ml-auto h-2.5 w-2.5 self-center rounded-full bg-lime" aria-hidden="true" />}
              </a>
            </li>
          ))}
        </ol>
        <div className="menu-item mt-auto pt-8" style={{ "--i": 6 }}>
          <p className="mb-2.5 flex items-center gap-1.5 text-xs font-semibold text-muted">
            <Globe size={13} aria-hidden="true" /> {t.nav.language}
          </p>
          <ul className="flex flex-wrap gap-2" aria-label={t.nav.pickLanguage}>
            {LANGS.map((l) => (
              <li key={l.code}>
                <a
                  href={langHref(l)}
                  hrefLang={l.html}
                  lang={l.html}
                  onClick={(e) => pickLang(e, l)}
                  aria-current={l.code === t.code ? "true" : undefined}
                  className={`block rounded-full border px-3 py-1.5 text-xs font-bold ${l.code === t.code ? "border-lime bg-lime text-ink" : "border-line text-paper"}`}
                >
                  {l.label}
                </a>
              </li>
            ))}
          </ul>
        </div>
        <div className="menu-item flex flex-wrap items-center gap-x-5 gap-y-3 pt-6" style={{ "--i": 7 }}>
          {SOCIAL_LINKS.map(({ href, label }) => (
            <a key={label} href={href} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1 text-sm font-semibold text-muted">
              {label} <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          ))}
          <a href={`mailto:${SOCIALS.email}`} className="w-full truncate font-hand text-2xl text-lime">
            {SOCIALS.email}
          </a>
        </div>
      </div>
      )}
    </header>
  );
}
