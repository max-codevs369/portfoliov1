import { useEffect, useRef, useState } from "react";
import { ArrowUpRight } from "lucide-react";
import { NAV_ITEMS, SOCIALS } from "../data/content";

const SOCIAL_LINKS = [
  { href: SOCIALS.github, label: "GitHub" },
  { href: SOCIALS.linkedin, label: "LinkedIn" },
  { href: SOCIALS.instagram, label: "Instagram" },
];

export function Navbar({ active, onNavigate }) {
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

  const links = NAV_ITEMS.filter((n) => n.id !== "home" && n.id !== "contact");
  const solid = scrolled || open;

  return (
    <header className={`nav-shell fixed inset-x-0 top-0 z-50 ${open ? "is-open" : ""}`}>
      <div className={`nav-glass absolute inset-x-0 top-0 h-16 ${solid ? "opacity-100" : "opacity-0"}`} aria-hidden="true" />
      <div className="scroll-progress absolute inset-x-0 top-[62px] z-20 h-[2px] origin-left scale-x-0 bg-iris" />
      <nav className="relative z-10 mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Navigasi utama">
        <a href="#home" onClick={(e) => go(e, "home")} className="text-lg font-black tracking-[-0.04em]">
          Gani Gustio<span className="text-iris">.</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {links.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => go(e, item.id)}
                aria-current={active === item.id ? "true" : undefined}
                className={`relative block rounded-full px-4 py-2 text-sm font-semibold transition-colors ${
                  active === item.id ? "bg-paper text-ink" : "text-muted hover:text-paper"
                }`}
              >
                {item.label}
              </a>
            </li>
          ))}
        </ul>

        <a
          href="#contact"
          onClick={(e) => go(e, "contact")}
          data-magnetic="0.25"
          className="hidden rounded-full bg-lime px-5 py-2.5 text-sm font-bold text-ink transition-colors hover:bg-paper md:inline-block"
        >
          Kontak
        </a>

        <button
          type="button"
          className="burger -mr-2 flex h-11 w-11 items-center justify-center rounded-full text-paper md:hidden"
          onClick={() => {
            if (!menu) {
              pending.current = true;
              setMenu(true);
            } else setOpen((o) => !o);
          }}
          aria-label={open ? "Tutup menu" : "Buka menu"}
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
          {NAV_ITEMS.filter((n) => n.id !== "home").map((item, i) => (
            <li key={item.id} className="menu-item overflow-hidden" style={{ "--i": i }}>
              <a
                href={`#${item.id}`}
                onClick={(e) => go(e, item.id)}
                aria-current={active === item.id ? "true" : undefined}
                className={`menu-link flex items-baseline gap-4 border-b border-line/70 py-3 text-[clamp(2rem,10vw,2.75rem)] font-black leading-none tracking-[-0.045em] ${
                  active === item.id ? "text-iris" : "text-paper"
                }`}
              >
                <span className="w-7 text-xs font-semibold tabular-nums tracking-normal text-muted">{String(i + 1).padStart(2, "0")}</span>
                {item.label}
                {active === item.id && <span className="ml-auto h-2.5 w-2.5 self-center rounded-full bg-lime" aria-hidden="true" />}
              </a>
            </li>
          ))}
        </ol>
        <div className="menu-item mt-auto flex flex-wrap items-center gap-x-5 gap-y-3 pt-8" style={{ "--i": 7 }}>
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
