import { useState, useEffect } from "react";
import { Menu, X, Download } from "lucide-react";
import { NAV_ITEMS } from "../data/content";
import { downloadCV } from "../utils/downloadCV";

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

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 border-b transition-colors duration-300 ${
        scrolled || open ? "border-zinc-800/80 bg-ink/85 backdrop-blur-md" : "border-transparent bg-transparent"
      }`}
    >
      <div className="scroll-progress absolute inset-x-0 bottom-0 h-px origin-left scale-x-0 bg-gradient-to-r from-sky-400 via-amber-300 to-emerald-400" />
      <nav className="mx-auto flex h-16 max-w-6xl items-center justify-between px-5 sm:px-8" aria-label="Navigasi utama">
        <a href="#home" onClick={(e) => go(e, "home")} className="flex items-center gap-1 font-mono text-sm text-zinc-100 sm:text-base">
          <span className="text-sky-400">&lt;</span>
          Gani<span className="text-sky-400">.</span>Gustio
          <span className="text-sky-400">/&gt;</span>
        </a>

        <ul className="hidden items-center gap-1 md:flex">
          {NAV_ITEMS.map((item) => (
            <li key={item.id}>
              <a
                href={`#${item.id}`}
                onClick={(e) => go(e, item.id)}
                aria-current={active === item.id ? "true" : undefined}
                className={`relative block rounded-md px-3.5 py-2 text-sm font-medium transition-colors ${
                  active === item.id ? "bg-zinc-900 text-zinc-50" : "text-zinc-400 hover:text-zinc-100"
                }`}
              >
                {item.label}
                <span
                  className={`absolute inset-x-3.5 -bottom-px h-0.5 origin-left rounded-full bg-sky-400 transition-transform duration-300 ${
                    active === item.id ? "scale-x-100" : "scale-x-0"
                  }`}
                />
              </a>
            </li>
          ))}
        </ul>

        <button
          type="button"
          onClick={downloadCV}
          className="hidden items-center gap-1.5 rounded-md border border-zinc-700 px-3.5 py-2 text-sm font-medium text-zinc-100 transition-colors hover:border-sky-400 hover:text-sky-300 md:inline-flex"
        >
          <Download size={14} /> CV
        </button>

        <button
          type="button"
          className="p-2 text-zinc-100 md:hidden"
          onClick={() => setOpen((o) => !o)}
          aria-label={open ? "Tutup menu" : "Buka menu"}
          aria-expanded={open}
          aria-controls="menu-ponsel"
        >
          {open ? <X size={22} /> : <Menu size={22} />}
        </button>
      </nav>

      {open && (
        <div id="menu-ponsel" className="flex flex-col gap-1 border-t border-zinc-800 px-5 py-3 md:hidden">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.id}
              href={`#${item.id}`}
              onClick={(e) => go(e, item.id)}
              className={`rounded-md px-2 py-2.5 text-sm font-medium ${active === item.id ? "bg-zinc-900 text-sky-300" : "text-zinc-300"}`}
            >
              {item.label}
            </a>
          ))}
          <button
            type="button"
            onClick={() => {
              setOpen(false);
              downloadCV();
            }}
            className="mt-2 inline-flex items-center justify-center gap-1.5 rounded-md border border-zinc-700 px-3.5 py-2.5 text-sm font-medium text-zinc-100"
          >
            <Download size={14} /> Unduh CV
          </button>
        </div>
      )}
    </header>
  );
}
