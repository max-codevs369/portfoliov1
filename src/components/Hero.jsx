import { ArrowDown, ArrowUpRight, Download } from "lucide-react";
import { LanyardCard } from "./LanyardCard";
import { downloadCV } from "../utils/downloadCV";

function Name({ echo = false }) {
  const line = echo ? "block" : "hero-line block";
  return (
    <>
      <span className={echo ? "block" : "block overflow-hidden pb-[0.06em]"}>
        <span className={line} style={{ "--i": 0 }}>
          Gani
        </span>
      </span>
      <span className={echo ? "block pl-[0.55em]" : "block overflow-hidden pb-[0.08em] pl-[0.55em]"}>
        <span className={line} style={{ "--i": 1 }}>
          Gustio<span className={echo ? "" : "text-iris"}>.</span>
        </span>
      </span>
    </>
  );
}

export function Hero({ onNavigate }) {
  return (
    <section id="home" className="relative isolate min-h-[100svh] pb-16 pt-24 sm:pt-28 lg:flex lg:items-center lg:pb-24">
      <div className="relative mx-auto w-full max-w-7xl px-5 sm:px-8">
        <div className="hero-fade max-w-3xl">
          <div className="hero-stage">
            <div data-hero-fold className="hero-3d">
              <div data-hero-tilt className="hero-3d relative">
                <p className="hero-pop hero-near font-hand text-2xl leading-none text-lime sm:text-3xl" style={{ "--i": 0 }}>
                  halo, saya
                </p>
                <div className="relative mt-2 text-[clamp(4.4rem,17vw,12.5rem)] font-black leading-[0.8] tracking-[-0.065em]">
                  <p className="hero-echo pointer-events-none absolute inset-0 select-none" aria-hidden="true">
                    <Name echo />
                  </p>
                  <h1 className="hero-face relative">
                    <Name />
                  </h1>
                </div>
              </div>
            </div>
          </div>

          <p className="mt-8 max-w-md text-lg leading-relaxed text-muted sm:text-xl">
            <span className="font-semibold text-paper">Full stack developer.</span> Biasanya saya ngerjain backend pakai Laravel atau Go, terus nyambungin ke tampilan React.
          </p>

          <div className="mt-9 flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => onNavigate("projects")}
              data-magnetic="0.3"
              className="group inline-flex items-center gap-2 rounded-full bg-iris px-6 py-3.5 text-sm font-bold text-ink transition-colors hover:bg-lime"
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
              className="inline-flex items-center gap-2 rounded-full px-4 py-3.5 text-sm font-semibold text-muted underline decoration-line underline-offset-4 transition-colors hover:text-paper hover:decoration-iris"
            >
              <Download size={15} aria-hidden="true" /> Unduh CV
            </button>
          </div>
        </div>
      </div>

      <LanyardCard className="relative mx-auto mt-12 h-[calc(var(--L)+var(--W)*1.62)] w-full [--L:70px] [--W:220px] lg:absolute lg:right-[7%] lg:top-0 lg:mt-0 lg:h-full lg:w-[300px] lg:[--L:210px] lg:[--W:250px] xl:right-[10%]" />

      <p className="mt-4 text-center font-hand text-xl text-lime lg:hidden" aria-hidden="true">
        tarik kartunya, ketuk dua kali buat balik
      </p>
    </section>
  );
}
