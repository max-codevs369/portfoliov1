import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { LanyardCard } from "./LanyardCard";
import { HandArrow } from "./Note";
import { PROJECTS, TECH_STACK } from "../data/content";
import { downloadCV } from "../utils/downloadCV";

function Badge() {
  return (
    <svg viewBox="0 0 120 120" className="spin-slow h-full w-full" aria-hidden="true">
      <defs>
        <path id="badge-circle" d="M60 60 m-44 0 a44 44 0 1 1 88 0 a44 44 0 1 1 -88 0" />
      </defs>
      <circle cx="60" cy="60" r="58" fill="#dcf763" />
      <text fontSize="11.5" fontWeight="700" letterSpacing="2.6" fill="#0c0b0a">
        <textPath href="#badge-circle">TERBUKA UNTUK MAGANG • FREELANCE •</textPath>
      </text>
      <path d="M60 44 l4 12 12 4 -12 4 -4 12 -4 -12 -12 -4 12 -4z" fill="#0c0b0a" />
    </svg>
  );
}

export function Hero({ onNavigate }) {
  return (
    <section id="home" className="relative isolate min-h-[100svh] pb-16 pt-24 sm:pt-28 lg:pb-24">
      <div className="pointer-events-none absolute inset-0 -z-10 overflow-hidden" aria-hidden="true">
        <div data-depth="0.12" className="absolute inset-x-0 -bottom-[2%]">
          <p data-drift="-160" className="outline-text whitespace-nowrap pl-[4vw] text-[22vw] font-black leading-none tracking-[-0.06em]">
            DEVELOPER
          </p>
        </div>
        <div data-depth="0.55" className="absolute left-[3%] top-[17%] hidden sm:block">
          <svg data-mouse="1.4" viewBox="0 0 40 40" className="hero-pop h-12 w-12 text-flame" style={{ "--i": 0 }}>
            <path d="M20 2 L24 15 L37 12 L27 21 L35 33 L22 27 L17 39 L15 26 L2 27 L12 19 L5 7 L17 13 Z" fill="currentColor" />
          </svg>
        </div>
        <div data-depth="0.35" className="absolute right-[38%] top-[13%] hidden lg:block">
          <svg data-mouse="1" viewBox="0 0 120 30" className="hero-pop h-8 w-32 text-lime" style={{ "--i": 1 }} fill="none">
            <path d="M2 18 C 14 2, 24 30, 38 14 S 62 2, 74 16 S 100 28, 118 10" stroke="currentColor" strokeWidth="4" strokeLinecap="round" />
          </svg>
        </div>
        <div data-depth="0.8" className="absolute bottom-[19%] left-[47%] hidden h-28 w-28 lg:block">
          <div data-mouse="1.8" className="hero-pop h-full w-full" style={{ "--i": 2 }}>
            <Badge />
          </div>
        </div>
      </div>

      <div className="relative mx-auto max-w-7xl px-5 sm:px-8">
        <div className="hero-fade max-w-3xl">
          <p className="hero-pop inline-flex items-center gap-2 rounded-full border border-line bg-coal px-3.5 py-1.5 text-xs font-medium text-paper" style={{ "--i": 0 }}>
            <span className="relative flex h-2 w-2">
              <span className="pulse-ring absolute inset-0 rounded-full bg-lime" />
              <span className="relative h-2 w-2 rounded-full bg-lime" />
            </span>
            Terbuka untuk magang & proyek freelance
          </p>

          <h1 className="mt-6 text-[clamp(4.4rem,17vw,12.5rem)] font-black leading-[0.8] tracking-[-0.065em]">
            <span className="block overflow-hidden pb-[0.06em]">
              <span data-drift="-90" className="block">
                <span className="hero-line block" style={{ "--i": 0 }}>Gani</span>
              </span>
            </span>
            <span className="block overflow-hidden pb-[0.08em]">
              <span data-drift="110" className="block pl-[0.55em]">
                <span className="hero-line block" style={{ "--i": 1 }}>
                  Gustio<span className="text-flame">.</span>
                </span>
              </span>
            </span>
          </h1>

          <p className="mt-8 max-w-md text-lg leading-relaxed text-muted sm:text-xl">
            <span className="font-semibold text-paper">Full stack developer.</span> Saya bikin aplikasi web dari database sampai tampilan, dan memastikan semuanya benar-benar bisa dipakai orang.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate("projects")}
              data-magnetic="0.3"
              className="group inline-flex items-center gap-2 rounded-full bg-flame px-6 py-3.5 text-sm font-bold text-ink transition-colors hover:bg-lime"
            >
              Lihat proyek
              <ArrowDown size={16} className="transition-transform group-hover:translate-y-0.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => onNavigate("contact")}
              data-magnetic="0.3"
              className="group inline-flex items-center gap-1.5 rounded-full border border-line px-6 py-3.5 text-sm font-bold text-paper transition-colors hover:border-paper"
            >
              Ajak ngobrol
              <ArrowUpRight size={16} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={downloadCV}
              data-magnetic="0.3"
              className="inline-flex items-center gap-2 rounded-full px-4 py-3.5 text-sm font-semibold text-muted underline decoration-line underline-offset-4 transition-colors hover:text-paper hover:decoration-flame"
            >
              <Download size={15} aria-hidden="true" /> Unduh CV
            </button>
          </div>

          <dl className="mt-12 flex max-w-md gap-10 border-t border-line pt-6">
            <div>
              <dt className="text-xs text-muted">Proyek online</dt>
              <dd className="mt-1 text-3xl font-extrabold tracking-tight">{PROJECTS.length}</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Teknologi</dt>
              <dd className="mt-1 text-3xl font-extrabold tracking-tight">{TECH_STACK.length}+</dd>
            </div>
            <div>
              <dt className="text-xs text-muted">Mulai ngoding</dt>
              <dd className="mt-1 text-3xl font-extrabold tracking-tight">2023</dd>
            </div>
          </dl>
        </div>
      </div>

      <LanyardCard className="relative mx-auto mt-12 h-[calc(var(--L)+var(--W)*1.62)] w-full [--L:70px] [--W:220px] lg:absolute lg:right-[7%] lg:top-0 lg:mt-0 lg:h-full lg:w-[300px] lg:[--L:210px] lg:[--W:250px] xl:right-[10%]" />

      <p className="mt-4 text-center font-hand text-xl text-lime lg:hidden" aria-hidden="true">
        tarik kartunya, ketuk dua kali buat balik
      </p>

      <div className="pointer-events-none absolute right-[calc(7%+300px)] top-[300px] hidden flex-col items-end text-lime lg:flex xl:right-[calc(10%+300px)]" aria-hidden="true">
        <span className="font-hand text-2xl leading-none" style={{ rotate: "-8deg" }}>
          tarik aja, bebas! klik 2x buat balik
        </span>
        <HandArrow dir="right" hero className="mt-1 h-10 w-12" />
      </div>
    </section>
  );
}
