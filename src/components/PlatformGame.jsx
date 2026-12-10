import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, Heart, Play, RotateCcw, Trophy, Volume2, VolumeX } from "lucide-react";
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
      className={`pixel-btn flex h-14 w-14 touch-none select-none items-center justify-center border-2 border-paper bg-ink text-paper active:translate-y-1 active:bg-iris active:text-ink ${className}`}
    >
      <Icon size={22} aria-hidden="true" />
    </button>
  );
}

export function PlatformGame() {
  const section = useRef(null);
  const canvas = useRef(null);
  const game = useRef(null);
  const loading = useRef(null);
  const [phase, setPhase] = useState("idle");
  const [hud, setHud] = useState({ coins: 0, total: 0, lives: 3, time: 0 });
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
          load();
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
  };

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    save(MUTE_KEY, m ? "1" : "0");
    game.current?.mute(m);
  };

  const playing = phase === "playing";

  return (
    <section
      ref={section}
      id="game"
      style={{ "--cv-sm": "1150px", "--cv-md": "1200px", "--cv-lg": "1200px" }}
      className="cv scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHeading label="Main sebentar" title="Antar kodenya sampai live.">
          Lari, lompat, injak bug-nya dari atas, dan kumpulin commit sebanyak-banyaknya sampai bendera LIVE. Pakai panah atau A/D buat jalan, spasi buat lompat.
        </SectionHeading>

        <div data-reveal className="pixel-frame relative bg-ink p-2 sm:p-3">
          <div className={`${px} flex items-center justify-between gap-3 bg-[#120e24] px-3 py-3 text-[10px] leading-none text-paper sm:px-5 sm:text-xs`}>
            <span role="img" className="flex items-center gap-1" aria-label={`Nyawa ${hud.lives}`}>
              {[0, 1, 2].map((i) => (
                <Heart key={i} size={14} aria-hidden="true" className={i < hud.lives ? "fill-[#f472b6] text-[#f472b6]" : "text-line"} />
              ))}
            </span>
            <span>
              COMMIT <span className="text-lime tabular-nums">{String(hud.coins).padStart(2, "0")}</span>
              <span className="text-muted">/{hud.total || "--"}</span>
            </span>
            <span className="hidden tabular-nums text-muted sm:inline">
              WAKTU <span className="text-paper">{String(hud.time).padStart(3, "0")}</span>
            </span>
            <span className="flex items-center gap-3">
              <span className="tabular-nums text-muted">
                HI <span className="text-iris">{String(best).padStart(4, "0")}</span>
              </span>
              <button type="button" onClick={toggleMute} aria-label={muted ? "Nyalakan suara" : "Matikan suara"} aria-pressed={muted} className="-m-2 flex h-9 w-9 items-center justify-center text-muted hover:text-lime">
                {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
              </button>
            </span>
          </div>

          <div className="crt relative h-[22rem] overflow-hidden bg-[#0d0a1a] sm:h-[30rem]">
            <canvas
              ref={canvas}
              tabIndex={playing ? 0 : -1}
              className="absolute inset-0 h-full w-full outline-none [image-rendering:pixelated]"
              aria-label="Area permainan Lari Deploy. Panah kiri dan kanan untuk jalan, spasi untuk lompat."
            />

            {!playing && (
              <div className={`${px} absolute inset-0 z-10 flex flex-col items-center justify-center gap-6 bg-[#0d0a1a]/70 p-6 text-center`}>
                {phase === "over" && result ? (
                  <>
                    <p className={`text-base sm:text-xl ${result.win ? "text-lime" : "text-[#f472b6]"}`}>{result.win ? "DEPLOY SUKSES!" : "GAME OVER"}</p>
                    <p className="pixel-shadow text-5xl text-paper sm:text-6xl">{result.score}</p>
                    {result.record && (
                      <p className="blink inline-flex items-center gap-2 bg-iris px-3 py-2 text-[10px] text-ink">
                        <Trophy size={12} aria-hidden="true" /> REKOR BARU
                      </p>
                    )}
                    <p className="max-w-sm text-[10px] leading-loose text-muted">
                      {result.coins}/{result.total} commit · {result.stomps} bug · {result.time} detik
                    </p>
                  </>
                ) : (
                  <>
                    <p className="pixel-shadow text-3xl leading-tight text-lime sm:text-5xl">
                      LARI
                      <br />
                      <span className="text-iris">DEPLOY</span>
                    </p>
                    <p className="max-w-xs text-[10px] leading-loose text-muted">Tiga nyawa. Pegas ungu buat lompat tinggi, bendera kecil buat titik simpan.</p>
                  </>
                )}
                <button
                  type="button"
                  onClick={start}
                  disabled={phase === "loading"}
                  className="pixel-btn inline-flex items-center gap-3 border-2 border-ink bg-lime px-6 py-4 text-xs text-ink hover:bg-paper active:translate-y-1 disabled:cursor-wait"
                >
                  {phase === "over" ? <RotateCcw size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                  {phase === "over" ? "MAIN LAGI" : phase === "loading" ? "MEMUAT..." : <span className="blink">TEKAN MULAI</span>}
                </button>
              </div>
            )}
          </div>

          {playing && (
            <div className="hidden items-center justify-between bg-[#120e24] p-3 pointer-coarse:flex">
              <div className="flex gap-3">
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
