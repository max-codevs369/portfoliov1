import { useEffect, useRef, useState } from "react";
import { Play, RotateCcw, Trophy } from "lucide-react";
import { TECH_STACK } from "../data/content";
import { SectionHeading } from "./SectionHeading";

const BEST_KEY = "susun-stack-best";

function verdict(h) {
  if (h < 5) return "Baru pondasi nih. Gas sekali lagi!";
  if (h < 12) return "Lumayan, stack-nya mulai kokoh.";
  if (h < 22) return "Rapi banget, kayak arsitektur yang jelas.";
  return "Ini sih udah siap production.";
}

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

export function StackGame() {
  const canvas = useRef(null);
  const game = useRef(null);
  const [phase, setPhase] = useState("idle");
  const [height, setHeight] = useState(0);
  const [streak, setStreak] = useState(0);
  const [result, setResult] = useState(null);
  const [best, setBest] = useState(0);

  useEffect(() => () => game.current?.destroy(), []);

  const start = async () => {
    if (phase === "loading") return;
    setPhase("loading");
    if (!game.current) {
      const { createGame } = await import("../game/stackGame");
      setBest(readBest());
      game.current = createGame(canvas.current, {
        names: TECH_STACK.map((t) => t.name),
        onScore: (s) => {
          setHeight(s.height);
          setStreak(s.streak);
        },
        onEnd: (s) => {
          const prev = readBest();
          const record = s.height > prev;
          if (record) saveBest(s.height);
          setBest(Math.max(prev, s.height));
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
      style={{ "--cv-sm": "1100px", "--cv-md": "1150px", "--cv-lg": "1150px" }}
      className="cv scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHeading label="Main sebentar" title="Susun stack versimu sendiri.">
          Baloknya geser kiri-kanan. Tap atau tekan spasi buat numpuk. Yang meleset kepotong, yang pas bikin baloknya lebar lagi.
        </SectionHeading>

        <div data-reveal className="relative overflow-hidden rounded-[28px] border border-line bg-coal">
          <div className="flex items-center justify-between gap-3 border-b border-line px-5 py-3 text-sm font-semibold sm:px-6">
            <span>
              Tinggi <b className="ml-1 text-xl font-black tabular-nums text-lime">{height}</b> lapis
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold transition-colors ${playing && streak > 1 ? "bg-iris text-ink" : "bg-soot text-muted"}`}>
              {playing && streak > 1 ? `pas ${streak}x beruntun` : "jatuhin yang pas"}
            </span>
            <span className="text-muted">
              rekor <b className="text-paper">{best}</b>
            </span>
          </div>

          <div className="relative h-[26rem] sm:h-[30rem]">
            <canvas
              ref={canvas}
              tabIndex={playing ? 0 : -1}
              className={`absolute inset-0 h-full w-full outline-none ${playing ? "cursor-pointer touch-none" : ""}`}
              aria-label="Area permainan Susun Stack. Tekan spasi atau Enter untuk menjatuhkan balok."
            />

            {!playing && (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-6 bg-coal/80 p-6 text-center">
                {phase === "over" && result ? (
                  <>
                    <div>
                      <p className="text-sm font-semibold text-muted">Stack kamu setinggi</p>
                      <p className="text-7xl font-black tracking-[-0.05em] text-lime">
                        {result.height}
                        <span className="ml-2 text-2xl font-bold text-paper">lapis</span>
                      </p>
                      {result.record && (
                        <p className="mt-2 inline-flex items-center gap-1.5 rounded-full bg-iris px-3 py-1 text-xs font-bold text-ink">
                          <Trophy size={13} aria-hidden="true" /> rekor baru!
                        </p>
                      )}
                    </div>
                    <p className="max-w-sm text-lg font-semibold">{verdict(result.height)}</p>
                    {result.stack.length > 0 && (
                      <p className="max-w-md text-sm text-muted">
                        Stack-mu: {result.stack.slice(0, 6).join(" → ")}
                        {result.stack.length > 6 ? " → …" : ""}
                        {result.perfects > 0 ? ` · ${result.perfects}x pas` : ""}
                      </p>
                    )}
                  </>
                ) : (
                  <>
                    <p className="font-hand text-3xl text-lime" style={{ rotate: "-3deg" }}>
                      berani numpuk setinggi apa?
                    </p>
                    <p className="max-w-xs text-sm text-muted">Tiap balok isinya teknologi yang saya pakai. Rekormu disimpan di browser ini.</p>
                  </>
                )}
                <button
                  type="button"
                  onClick={start}
                  disabled={phase === "loading"}
                  className="inline-flex items-center gap-2 rounded-full bg-iris px-7 py-3.5 text-sm font-bold text-ink transition-colors hover:bg-lime disabled:cursor-wait"
                >
                  {phase === "over" ? <RotateCcw size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                  {phase === "over" ? "Main lagi" : phase === "loading" ? "Siap-siap..." : "Mulai numpuk"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
