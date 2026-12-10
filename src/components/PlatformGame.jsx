import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, Coffee, Heart, Pause, Play, RotateCcw, Trophy, Volume2, VolumeX } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const BEST_KEY = "lari-deploy-best";
const MUTE_KEY = "lari-deploy-mute";

function read(key) {
  try {
    return localStorage.getItem(key);
  } catch {
    return null;
  }
}

function save(key, v) {
  try {
    localStorage.setItem(key, String(v));
  } catch {
    return false;
  }
  return true;
}

function Controls({ game }) {
  const touches = useRef(new Map());
  const [lit, setLit] = useState({});

  const sync = () => {
    const on = { left: false, right: false, jump: false };
    touches.current.forEach((k) => k && (on[k] = true));
    for (const k of Object.keys(on)) game.current?.press(k, on[k]);
    setLit(on);
  };

  const keyAt = (e) => document.elementFromPoint(e.clientX, e.clientY)?.closest("[data-pad]")?.dataset.pad ?? null;

  const down = (e) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    touches.current.set(e.pointerId, keyAt(e));
    sync();
  };
  const move = (e) => {
    if (!touches.current.has(e.pointerId)) return;
    const k = keyAt(e);
    if (touches.current.get(e.pointerId) === k) return;
    touches.current.set(e.pointerId, k);
    sync();
  };
  const up = (e) => {
    touches.current.delete(e.pointerId);
    sync();
  };

  const pad = (k, label, Icon, extra = "") => (
    <span
      data-pad={k}
      role="img"
      aria-label={label}
      className={`pixel-btn flex h-16 items-center justify-center border-2 border-paper ${lit[k] ? "translate-y-1 bg-iris text-ink shadow-none" : "bg-ink text-paper"} ${extra}`}
    >
      <Icon size={24} aria-hidden="true" />
    </span>
  );

  return (
    <div
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      onContextMenu={(e) => e.preventDefault()}
      className="flex touch-none select-none items-center justify-between gap-3 bg-[#120e24] p-3 [-webkit-touch-callout:none]"
    >
      <div className="flex gap-3">
        {pad("left", "Kiri", ArrowLeft, "w-16")}
        {pad("right", "Kanan", ArrowRight, "w-16")}
      </div>
      {pad("jump", "Lompat", ArrowUp, "w-28")}
    </div>
  );
}

export function PlatformGame() {
  const section = useRef(null);
  const canvas = useRef(null);
  const game = useRef(null);
  const loading = useRef(null);
  const frame = useRef(null);
  const [phase, setPhase] = useState("idle");
  const [hud, setHud] = useState({ coins: 0, total: 0, lives: 3, time: 0, score: 0, stage: 1, stages: 3, power: false });
  const [result, setResult] = useState(null);
  const [best, setBest] = useState(0);
  const [muted, setMuted] = useState(false);
  const [near, setNear] = useState(false);
  const px = near ? "font-pixel" : "";

  const load = () => {
    loading.current ??= import("../game/platformer").then(({ createGame }) => {
      setBest(Number(read(BEST_KEY)) || 0);
      const m = read(MUTE_KEY) === "1";
      setMuted(m);
      game.current = createGame(canvas.current, {
        onHud: setHud,
        onPause: (paused) => setPhase(paused ? "paused" : "playing"),
        onEnd: (s) => {
          const prev = Number(read(BEST_KEY)) || 0;
          const record = s.score > prev;
          if (record) save(BEST_KEY, s.score);
          setBest(Math.max(prev, s.score));
          setResult({ ...s, record });
          setPhase("over");
        },
      });
      game.current.mute(m);
      return game.current;
    });
    return loading.current;
  };

  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          io.disconnect();
          setNear(true);
          if (window.requestIdleCallback) requestIdleCallback(() => load(), { timeout: 1500 });
          else setTimeout(load, 200);
        }
      },
      { rootMargin: "300px" }
    );
    io.observe(section.current);
    return () => {
      io.disconnect();
      game.current?.destroy();
    };
  }, []);

  const start = async () => {
    if (phase === "loading") return;
    setPhase("loading");
    const g = await load();
    setResult(null);
    setPhase("playing");
    g.start();
    if (matchMedia("(pointer: coarse)").matches) requestAnimationFrame(() => frame.current?.scrollIntoView({ block: "end", behavior: "smooth" }));
  };

  const resume = () => game.current?.resume();
  const pause = () => game.current?.pause();

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    save(MUTE_KEY, m ? "1" : "0");
    game.current?.mute(m);
  };

  const playing = phase === "playing";
  const live = playing || phase === "paused";

  return (
    <section
      ref={section}
      id="game"
      style={{ "--cv-sm": "1150px", "--cv-md": "1200px", "--cv-lg": "1200px" }}
      className="cv scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHeading label="Main sebentar" title="Antar kodenya sampai live.">
          Tiga stage, dari staging, produksi, sampai hotfix melawan boss Bug Produksi. Balok pink rapuh runtuh kalau diinjak. Injak bug dari atas berturut-turut buat combo, minum kopi biar ngebut dan kebal, dan tekan lompat sekali lagi di udara buat lompat ganda. Panah atau A/D buat jalan, spasi buat lompat, P buat jeda.
        </SectionHeading>

        <div ref={frame} data-reveal className="pixel-frame relative scroll-mb-6 bg-ink p-2 [touch-action:manipulation] sm:p-3">
          <div className={`${px} flex items-center justify-between gap-3 bg-[#120e24] px-3 py-3 text-[10px] leading-none text-paper sm:px-5 sm:text-xs`}>
            <span role="img" className="flex items-center gap-1" aria-label={`Nyawa ${hud.lives}`}>
              {[0, 1, 2].map((i) => (
                <Heart key={i} size={14} aria-hidden="true" className={i < hud.lives ? "fill-[#f472b6] text-[#f472b6]" : "text-line"} />
              ))}
            </span>
            <span className="hidden text-muted md:inline">
              STAGE <span className="text-paper">{hud.stage}/{hud.stages}</span>
            </span>
            <span>
              <span className="hidden sm:inline">COMMIT </span>
              <span className="sm:hidden">C </span>
              <span className="text-lime tabular-nums">{String(hud.coins).padStart(2, "0")}</span>
              <span className="text-muted">/{hud.total || "--"}</span>
            </span>
            <span className="tabular-nums text-muted">
              <span className="hidden sm:inline">SKOR </span>
              <span className={hud.power ? "text-lime" : "text-paper"}>{String(hud.score).padStart(5, "0")}</span>
              {hud.power && <Coffee size={12} aria-label="Mode kopi" className="ml-1 inline text-lime" />}
            </span>
            <span className="flex items-center gap-3">
              <span className="hidden tabular-nums text-muted lg:inline">
                HI <span className="text-iris">{String(best).padStart(5, "0")}</span>
              </span>
              {live && (
                <button type="button" onClick={playing ? pause : resume} aria-label={playing ? "Jeda" : "Lanjut"} className="-m-2 flex h-9 w-9 items-center justify-center text-muted hover:text-lime">
                  {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                </button>
              )}
              <button type="button" onClick={toggleMute} aria-label={muted ? "Nyalakan suara" : "Matikan suara"} aria-pressed={muted} className="-m-2 flex h-9 w-9 items-center justify-center text-muted hover:text-lime">
                {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
              </button>
            </span>
          </div>

          <div className="crt relative h-[16rem] overflow-hidden bg-[#0d0a1a] sm:h-[30rem]">
            <canvas
              ref={canvas}
              tabIndex={playing ? 0 : -1}
              className="absolute inset-0 h-full w-full outline-none [image-rendering:pixelated]"
              aria-label="Area permainan Lari Deploy. Panah kiri dan kanan untuk jalan, spasi untuk lompat."
            />

            {!playing && (
              <div className={`${px} absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 bg-[#0d0a1a]/70 p-6 text-center`}>
                {phase === "paused" ? (
                  <>
                    <p className="pixel-shadow text-3xl text-lime sm:text-5xl">JEDA</p>
                    <p className="max-w-xs text-[10px] leading-loose text-muted">
                      Stage {hud.stage} · skor {hud.score}. Game otomatis jeda kalau kamu scroll pergi.
                    </p>
                  </>
                ) : phase === "over" && result ? (
                  <>
                    <p className={`text-base sm:text-xl ${result.win ? "text-lime" : "text-[#f472b6]"}`}>{result.win ? "DEPLOY SUKSES!" : "GAME OVER"}</p>
                    <p className="pixel-shadow text-5xl text-paper sm:text-6xl">{result.score}</p>
                    {result.record && (
                      <p className="blink inline-flex items-center gap-2 bg-iris px-3 py-2 text-[10px] text-ink">
                        <Trophy size={12} aria-hidden="true" /> REKOR BARU
                      </p>
                    )}
                    <p className="max-w-sm text-[10px] leading-loose text-muted">
                      {result.coins}/{result.total} commit · {result.stomps} bug · combo x{result.combo} · stage {result.stage} · {result.time} detik
                    </p>
                  </>
                ) : (
                  <>
                    <p className="pixel-shadow text-3xl leading-tight text-lime sm:text-5xl">
                      LARI
                      <br />
                      <span className="text-iris">DEPLOY</span>
                    </p>
                    <p className="max-w-xs text-[10px] leading-loose text-muted">Tiga nyawa, tiga stage, satu boss. Pegas ungu buat lompat tinggi, kopi buat ngebut, bendera kecil buat titik simpan.</p>
                  </>
                )}
                <button
                  type="button"
                  onClick={phase === "paused" ? resume : start}
                  disabled={phase === "loading"}
                  className="pixel-btn inline-flex items-center gap-3 border-2 border-ink bg-lime px-6 py-4 text-xs text-ink hover:bg-paper active:translate-y-1 disabled:cursor-wait"
                >
                  {phase === "over" ? <RotateCcw size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                  {phase === "paused" ? "LANJUT" : phase === "over" ? "MAIN LAGI" : phase === "loading" ? "MEMUAT..." : <span className="blink">TEKAN MULAI</span>}
                </button>
                {phase === "paused" && (
                  <button type="button" onClick={start} className="text-[10px] text-muted underline decoration-line underline-offset-4 hover:text-paper">
                    ULANG DARI AWAL
                  </button>
                )}
              </div>
            )}
          </div>

          {playing && (
            <div className="hidden pointer-coarse:block">
              <Controls game={game} />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
