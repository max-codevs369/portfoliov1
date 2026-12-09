import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, Heart, Play, RotateCcw, Trophy } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const BEST_KEY = "lari-deploy-best";

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(v) {
  try {
    localStorage.setItem(BEST_KEY, String(v));
  } catch {
    return false;
  }
  return true;
}

function Pad({ label, icon: Icon, k, game, className = "" }) {
  const set = (down) => (e) => {
    e.preventDefault();
    game.current?.press(k, down);
  };
  return (
    <button
      type="button"
      aria-label={label}
      onPointerDown={set(true)}
      onPointerUp={set(false)}
      onPointerLeave={set(false)}
      onPointerCancel={set(false)}
      onContextMenu={(e) => e.preventDefault()}
      className={`flex h-14 w-14 touch-none select-none items-center justify-center rounded-2xl border border-line bg-ink/70 text-paper active:bg-iris active:text-ink ${className}`}
    >
      <Icon size={22} aria-hidden="true" />
    </button>
  );
}

export function PlatformGame() {
  const canvas = useRef(null);
  const game = useRef(null);
  const [phase, setPhase] = useState("idle");
  const [hud, setHud] = useState({ coins: 0, total: 0, lives: 3, time: 0 });
  const [result, setResult] = useState(null);
  const [best, setBest] = useState(0);

  useEffect(() => () => game.current?.destroy(), []);

  const start = async () => {
    if (phase === "loading") return;
    setPhase("loading");
    if (!game.current) {
      const { createGame } = await import("../game/platformer");
      setBest(readBest());
      game.current = createGame(canvas.current, {
        onHud: setHud,
        onEnd: (s) => {
          const prev = readBest();
          const record = s.score > prev;
          if (record) saveBest(s.score);
          setBest(Math.max(prev, s.score));
          setResult({ ...s, record });
          setPhase("over");
        },
      });
    }
    setResult(null);
    setPhase("playing");
    game.current.start();
  };

  const playing = phase === "playing";

  return (
    <section
      id="game"
      style={{ "--cv-sm": "1150px", "--cv-md": "1200px", "--cv-lg": "1200px" }}
      className="cv scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHeading label="Main sebentar" title="Antar kodenya sampai live.">
          Lari, lompat, injak bug-nya dari atas, dan kumpulin commit sebanyak-banyaknya sampai bendera LIVE. Pakai panah atau A/D buat jalan, spasi buat lompat.
        </SectionHeading>

        <div data-reveal className="relative overflow-hidden rounded-[28px] border border-line bg-coal">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 text-sm font-semibold sm:px-6">
            <span role="img" className="flex items-center gap-1" aria-label={`Nyawa ${hud.lives}`}>
              {[0, 1, 2].map((i) => (
                <Heart key={i} size={16} aria-hidden="true" className={i < hud.lives ? "fill-[#f472b6] text-[#f472b6]" : "text-line"} />
              ))}
            </span>
            <span>
              commit <b className="ml-1 tabular-nums text-lime">{hud.coins}</b>
              <span className="text-muted">/{hud.total || "–"}</span>
            </span>
            <span className="tabular-nums text-muted">
              {hud.time}s · rekor <b className="text-paper">{best}</b>
            </span>
          </div>

          <div className="relative h-[22rem] sm:h-[30rem]">
            <canvas
              ref={canvas}
              tabIndex={playing ? 0 : -1}
              className="absolute inset-0 h-full w-full outline-none"
              aria-label="Area permainan Lari Deploy. Panah kiri dan kanan untuk jalan, spasi untuk lompat."
            />

            {!playing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-coal/80 p-6 text-center">
                {phase === "over" && result ? (
                  <>
                    <div>
                      <p className="text-sm font-semibold text-muted">{result.win ? "Berhasil deploy!" : "Yah, kena bug."}</p>
                      <p className="text-7xl font-black tracking-[-0.05em] text-lime">{result.score}</p>
                      {result.record && (
                        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-iris px-3 py-1 text-xs font-bold text-ink">
                          <Trophy size={13} aria-hidden="true" /> rekor baru!
                        </p>
                      )}
                    </div>
                    <p className="max-w-sm text-sm text-muted">
                      {result.coins}/{result.total} commit · {result.stomps} bug diinjak · {result.time} detik
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-hand text-3xl text-lime" style={{ rotate: "-3deg" }}>
                      bisa sampai bendera LIVE?
                    </p>
                    <p className="max-w-xs text-sm text-muted">Nyawanya tiga. Ada pegas ungu buat lompat tinggi, dan bendera kecil buat titik simpan.</p>
                  </>
                )}
                <button
                  type="button"
                  onClick={start}
                  disabled={phase === "loading"}
                  className="inline-flex items-center gap-2 rounded-full bg-iris px-7 py-3.5 text-sm font-bold text-ink transition-colors hover:bg-lime disabled:cursor-wait"
                >
                  {phase === "over" ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                  {phase === "over" ? "Main lagi" : phase === "loading" ? "Siap-siap..." : "Mulai main"}
                </button>
              </div>
            )}
          </div>

          {playing && (
            <div className="hidden items-center justify-between border-t border-line p-3 pointer-coarse:flex">
              <div className="flex gap-2">
                <Pad label="Kiri" icon={ArrowLeft} k="left" game={game} />
                <Pad label="Kanan" icon={ArrowRight} k="right" game={game} />
              </div>
              <Pad label="Lompat" icon={ArrowUp} k="jump" game={game} className="w-24 bg-iris text-ink" />
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
