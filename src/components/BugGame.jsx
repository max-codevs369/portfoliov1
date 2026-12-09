import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Trophy } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { HandArrow, Note } from "./Note";

const BEST_KEY = "tangkap-bug-best";

function verdict(score) {
  if (score < 15) return "Pemanasan dulu ya. Coba sekali lagi!";
  if (score < 35) return "Lumayan, bug-nya mulai takut sama kamu.";
  if (score < 60) return "Wah, cocok jadi QA nih.";
  return "Gila, bug-nya habis. Bantuin debug proyek saya aja deh.";
}

function readBest() {
  try {
    return Number(localStorage.getItem(BEST_KEY)) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    localStorage.setItem(BEST_KEY, String(score));
    return true;
  } catch {
    return false;
  }
}

function Legend() {
  return (
    <ul className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-sm text-paper">
      <li className="flex items-center gap-2">
        <span className="h-3.5 w-3 rounded-full bg-paper" aria-hidden="true" /> bug biasa <b className="text-lime">+1</b>
      </li>
      <li className="flex items-center gap-2">
        <span className="h-3.5 w-3 rounded-full bg-iris" aria-hidden="true" /> bug ngebut <b className="text-lime">+3</b>
      </li>
      <li className="flex items-center gap-2">
        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-lime text-[10px] font-black text-ink" aria-hidden="true">✓</span> fitur, jangan dipencet <b className="text-[#ff6b81]">−2</b>
      </li>
    </ul>
  );
}

export function BugGame() {
  const canvas = useRef(null);
  const game = useRef(null);
  const [phase, setPhase] = useState("idle");
  const [stats, setStats] = useState({ score: 0, combo: 0 });
  const [time, setTime] = useState(30);
  const [result, setResult] = useState(null);
  const [best, setBest] = useState(0);

  useEffect(() => () => game.current?.destroy(), []);

  const start = async () => {
    if (phase === "loading") return;
    setPhase("loading");
    if (!game.current) {
      const { createGame } = await import("../game/bugGame");
      setBest(readBest());
      game.current = createGame(canvas.current, {
        onScore: (s) => setStats({ score: s.score, combo: s.combo }),
        onTime: setTime,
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
  const mult = 1 + Math.floor(stats.combo / 5);

  return (
    <section
      id="game"
      style={{ "--cv-sm": "1100px", "--cv-md": "1150px", "--cv-lg": "1150px" }}
      className="cv scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36"
    >
      <div className="mx-auto max-w-5xl">
        <div className="relative">
          <SectionHeading label="Main sebentar" title="Ada bug kabur, bantuin tangkap.">
            Pencet bug sebanyak mungkin dalam 30 detik. Pencet beruntun biar combo-nya naik. Tapi hati-hati, yang centang hijau itu fitur.
          </SectionHeading>
          <div className="pointer-events-none absolute -bottom-4 right-2 hidden items-end gap-1 text-lime md:flex" aria-hidden="true">
            <Note rotate={-5}>skor tertinggimu disimpan lho</Note>
            <HandArrow dir="down" className="h-11 w-11" />
          </div>
        </div>

        <div data-reveal className="relative overflow-hidden rounded-[28px] border border-line bg-coal">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 text-sm font-semibold sm:px-6">
            <span>
              Skor <b className="ml-1 text-xl font-black tabular-nums text-lime">{stats.score}</b>
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${playing && mult > 1 ? "bg-iris text-ink" : "bg-soot text-muted"}`}>
              combo x{playing ? mult : 1}
            </span>
            <span className="tabular-nums">
              <b className={`text-xl font-black ${playing && time <= 5 ? "text-[#ff6b81]" : "text-paper"}`}>{time}</b> detik
            </span>
          </div>

          <div className="relative h-[24rem] sm:h-[28rem]">
            <canvas
              ref={canvas}
              className={`absolute inset-0 h-full w-full ${playing ? "cursor-crosshair touch-none" : ""}`}
              aria-label="Area permainan Tangkap Bug"
            />

            {!playing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-coal/85 p-6 text-center">
                {phase === "over" && result ? (
                  <>
                    <div>
                      <p className="text-sm font-semibold text-muted">Skor kamu</p>
                      <p className="text-7xl font-black tracking-[-0.05em] text-lime">{result.score}</p>
                      {result.record && (
                        <p className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-iris px-3 py-1 text-xs font-bold text-ink">
                          <Trophy size={13} aria-hidden="true" /> rekor baru!
                        </p>
                      )}
                    </div>
                    <p className="max-w-sm text-lg font-semibold">{verdict(result.score)}</p>
                    <p className="text-sm text-muted">
                      {result.hits} bug ketangkap · combo terpanjang {result.maxCombo} · {result.features} fitur kepencet · rekor {best}
                    </p>
                  </>
                ) : (
                  <>
                    <p className="font-hand text-3xl text-lime" style={{ rotate: "-3deg" }}>
                      siap jadi tukang debug?
                    </p>
                    <Legend />
                  </>
                )}
                <button
                  type="button"
                  onClick={start}
                  disabled={phase === "loading"}
                  data-magnetic="0.25"
                  className="inline-flex items-center gap-2 rounded-full bg-iris px-7 py-3.5 text-sm font-bold text-ink transition-colors hover:bg-lime disabled:cursor-wait"
                >
                  {phase === "over" ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                  {phase === "over" ? "Main lagi" : phase === "loading" ? "Siap-siap..." : "Mulai main"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
