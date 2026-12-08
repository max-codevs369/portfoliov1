import { useEffect, useState } from "react";
import { Menu, X } from "lucide-react";
import { NAV_ITEMS } from "../data/content";

export function Navbar({ active, onNavigate }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const go = (e, id) => {
    e.preventDefault();
    setOpen(false);
    onNavigate(id);
  };

  const links = NAV_ITEMS.filter((n) => n.id !== "home" && n.id !== "contact");

  return (
    <header className={`fixed inset-x-0 top-0 z-50 transition-colors duration-300 ${scrolled || open ? "bg-ink/90 backdrop-blur-md" : "bg-transparent"}`}>
      <div className="scroll-progress absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-flame" />
      <nav className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:px-8" aria-label="Navigasi utama">
        <a href="#home" onClick={(e) => go(e, "home")} className="text-lg font-black tracking-[-0.04em]">
          Gani Gustio<span className="text-flame">.</span>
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
          className="-mr-2 p-2 text-paper md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          aria-controls="menu-ponsel"
        >
          {open ? <X size={24} /> : <Menu size={24} />}
        </button>
      </nav>

      {open && (
        <div id="menu-ponsel" className="flex flex-col gap-1 border-t border-line px-5 pb-6 pt-3 md:hidden">
          {NAV_ITEMS.filter((n) => n.id !== "home").map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => go(e, item.id)}
              className={`py-2 text-3xl font-black tracking-[-0.04em] ${active === item.id ? "text-flame" : "text-paper"}`}
            >
              {item.label}
            </a>
          ))}
        </div>
      )}
    </header>
  );
}
