import { ArrowDown, Download } from "lucide-react";
import { BarcodeIDCard } from "./BarcodeIDCard";
import { PROJECTS, TECH_STACK } from "../data/content";
import { downloadCV } from "../utils/downloadCV";

const CHIPS = [
  { text: "</>", className: "left-[6%] top-[22%] text-sky-300", depth: 0.55, mouse: 1.4 },
  { text: "SELECT *", className: "left-[38%] top-[13%] text-amber-300", depth: 0.35, mouse: 0.9 },
  { text: "go run .", className: "right-[8%] top-[16%] text-emerald-300", depth: 0.7, mouse: 1.6 },
  { text: "{ api }", className: "left-[12%] bottom-[16%] text-fuchsia-300", depth: 0.45, mouse: 1.1 },
  { text: "php artisan", className: "right-[30%] bottom-[9%] text-rose-300", depth: 0.6, mouse: 1.3 },
];

export function Hero({ onNavigate }) {
  return (
    <section id="home" className="relative min-h-[100svh] overflow-hidden pt-28 pb-20 px-5 sm:px-8 flex items-center">
      <div className="pointer-events-none absolute inset-x-0 top-0 h-[100svh]" aria-hidden="true">
        <div data-depth="0.25" className="absolute inset-0">
          <div data-mouse="0.3" className="absolute -inset-20 grid-bg" />
        </div>
        <div data-depth="0.5" className="absolute inset-0">
          <div data-mouse="0.8" className="absolute left-[8%] top-[18%] h-80 w-80 rounded-full bg-sky-500/15 blur-3xl" />
          <div data-mouse="1.2" className="absolute right-[6%] top-[30%] h-72 w-72 rounded-full bg-amber-400/10 blur-3xl" />
        </div>
        <div data-depth="0.15" className="absolute inset-x-0 bottom-[6%] select-none overflow-hidden">
          <p data-mouse="0.5" className="outline-text whitespace-nowrap text-center text-[18vw] font-bold leading-none tracking-tighter">
            FULLSTACK
          </p>
        </div>
        <div className="hidden md:block absolute inset-0">
          {CHIPS.map((c, i) => (
            <div key={c.text} data-depth={c.depth} className={`absolute ${c.className}`}>
              <span data-mouse={c.mouse} style={{ "--i": i }} className="hero-chip inline-block rounded-lg border border-white/10 bg-zinc-900/70 px-3 py-1.5 font-mono text-xs shadow-xl shadow-black/40 backdrop-blur-sm">
                {c.text}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="relative z-10 mx-auto grid w-full max-w-6xl items-center gap-14 md:grid-cols-[1.25fr_0.75fr]">
        <div className="hero-fade">
          <p className="mb-6 inline-flex items-center gap-2.5 rounded-full border border-emerald-400/25 bg-emerald-400/10 px-3.5 py-1.5 text-xs font-medium text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="pulse-ring absolute inline-flex h-full w-full rounded-full bg-emerald-400" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            Terbuka untuk magang & proyek freelance
          </p>
          <p className="font-mono text-sm text-sky-400 mb-3">Halo, saya</p>
          <h1 className="text-5xl sm:text-6xl lg:text-7xl font-semibold leading-[1.02] tracking-tight">
            Gani Gustio
          </h1>
          <p className="mt-3 text-2xl sm:text-3xl font-semibold tracking-tight text-zinc-300">
            Full Stack Developer{" "}
            <span className="relative inline-block whitespace-nowrap text-sky-400">
              dari Padang
              <span className="hero-underline absolute -bottom-1 left-0 h-[3px] w-full origin-left rounded-full bg-gradient-to-r from-sky-400 to-amber-300" />
            </span>
          </p>
          <p className="mt-6 max-w-lg text-base sm:text-lg leading-relaxed text-zinc-400">
            Saya membangun aplikasi web dari database, API, sampai tampilan, lalu menjalankannya di server sendiri. Semua proyek di bawah ini benar-benar online dan bisa kamu coba.
          </p>

          <div className="mt-9 flex flex-wrap gap-3">
            <button
              type="button"
              onClick={() => onNavigate("projects")}
              data-magnetic="0.3"
              className="group inline-flex items-center gap-2 rounded-lg bg-sky-400 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-sky-300"
            >
              Lihat proyek
              <ArrowDown size={16} className="transition group-hover:translate-y-0.5" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("contact")}
              data-magnetic="0.3"
              className="rounded-lg border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-100 transition hover:border-zinc-400"
            >
              Hubungi saya
            </button>
            <button
              type="button"
              onClick={downloadCV}
              data-magnetic="0.3"
              className="inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-5 py-3 text-sm font-semibold text-zinc-100 transition hover:border-amber-300 hover:text-amber-200"
            >
              <Download size={16} /> Unduh CV
            </button>
          </div>

          <dl className="mt-12 grid max-w-md grid-cols-3 gap-4 border-t border-zinc-800/80 pt-6">
            <div>
              <dt className="text-xs text-zinc-400">Proyek online</dt>
              <dd className="mt-1 text-2xl font-semibold">{PROJECTS.length}</dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-400">Teknologi</dt>
              <dd className="mt-1 text-2xl font-semibold">{TECH_STACK.length}+</dd>
            </div>
            <div>
              <dt className="text-xs text-zinc-400">Mulai ngoding</dt>
              <dd className="mt-1 text-2xl font-semibold">2023</dd>
            </div>
          </dl>
        </div>

        <div className="hero-card">
          <BarcodeIDCard />
        </div>
      </div>
    </section>
  );
}
