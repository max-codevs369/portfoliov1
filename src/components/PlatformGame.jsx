import { useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUp, Coffee, Heart, Pause, Play, RotateCcw, Trophy, Volume2, VolumeX } from "lucide-react";
import { SectionHeading } from "./SectionHeading";
import { useT } from "../i18n";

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
  const t = useT().game;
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
        {pad("left", t.left, ArrowLeft, "w-16")}
        {pad("right", t.right, ArrowRight, "w-16")}
      </div>
      {pad("jump", t.jump, ArrowUp, "w-28")}
    </div>
  );
}

/**
 * The game. On the normal page it is a section with a heading; `bare` gives just the cabinet screen (HUD
 * and canvas), for the rooftop studio's arcade, which zooms in through `onStart`.
 */
export function PlatformGame({ bare = false, onStart }) {
  const t = useT().game;
  const words = useRef(t.words);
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
      // The game was closed before its code arrived.
      if (!canvas.current) return null;
      setBest(Number(read(BEST_KEY)) || 0);
      const m = read(MUTE_KEY) === "1";
      setMuted(m);
      game.current = createGame(canvas.current, {
        words: words.current,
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
    if (!g) return;
    setResult(null);
    setPhase("playing");
    g.start();
    onStart?.();
    if (matchMedia("(pointer: coarse)").matches) requestAnimationFrame(() => frame.current?.scrollIntoView({ block: "end", behavior: "smooth" }));
  };

  const resume = () => {
    game.current?.resume();
    onStart?.();
  };

  // The studio moved the camera away from the cabinet: stop the run so nothing happens off screen.
  useEffect(() => {
    if (!bare) return;
    const away = () => game.current?.pause();
    addEventListener("studio:unfocus", away);
    return () => removeEventListener("studio:unfocus", away);
  }, [bare]);
  const pause = () => game.current?.pause();

  const toggleMute = () => {
    const m = !muted;
    setMuted(m);
    save(MUTE_KEY, m ? "1" : "0");
    game.current?.mute(m);
  };

  const playing = phase === "playing";
  const live = playing || phase === "paused";

  const screen = (
        <div ref={frame} data-reveal={bare ? undefined : ""} className="pixel-frame relative scroll-mb-6 bg-ink p-2 [touch-action:manipulation] sm:p-3">
          <div className={`${px} flex items-center justify-between gap-2 bg-[#120e24] px-3 py-3 text-[10px] leading-none text-paper sm:gap-3 sm:px-5 sm:text-xs`}>
            <span role="img" className="flex items-center gap-1" aria-label={t.lives(hud.lives)}>
              {[0, 1, 2].map((i) => (
                <Heart key={i} size={14} aria-hidden="true" className={i < hud.lives ? "fill-[#f472b6] text-[#f472b6]" : "text-line"} />
              ))}
            </span>
            <span className="hidden text-muted md:inline">
              {t.stage} <span className="text-paper">{hud.stage}/{hud.stages}</span>
            </span>
            <span className="whitespace-nowrap">
              <span className="hidden sm:inline">{t.commit} </span>
              <span className="sm:hidden">{t.commit[0]} </span>
              <span className="text-lime tabular-nums">{String(hud.coins).padStart(2, "0")}</span>
              <span className="text-muted">/{hud.total || "--"}</span>
            </span>
            <span className="tabular-nums text-muted">
              <span className="hidden sm:inline">{t.score} </span>
              <span className={hud.power ? "text-lime" : "text-paper"}>{String(hud.score).padStart(5, "0")}</span>
              {hud.power && <Coffee size={12} aria-label={t.coffee} className="ml-1 inline text-lime" />}
            </span>
            <span className="flex items-center gap-1 sm:gap-3">
              <span className="hidden tabular-nums text-muted lg:inline">
                {t.best} <span className="text-iris">{String(best).padStart(5, "0")}</span>
              </span>
              {live && (
                <button type="button" onClick={playing ? pause : resume} aria-label={playing ? t.pause : t.resume} className="-my-2 flex h-9 w-7 items-center justify-center text-muted hover:text-lime sm:w-9">
                  {playing ? <Pause size={16} aria-hidden="true" /> : <Play size={16} aria-hidden="true" />}
                </button>
              )}
              <button type="button" onClick={toggleMute} aria-label={muted ? t.unmute : t.mute} aria-pressed={muted} className="-my-2 flex h-9 w-7 items-center justify-center text-muted hover:text-lime sm:w-9">
                {muted ? <VolumeX size={16} aria-hidden="true" /> : <Volume2 size={16} aria-hidden="true" />}
              </button>
            </span>
          </div>

          <div className={`crt relative ${bare ? "h-[360px]" : "h-[16rem] sm:h-[30rem]"} overflow-hidden bg-[#0d0a1a]`}>
            <canvas
              ref={canvas}
              tabIndex={playing ? 0 : -1}
              className="absolute inset-0 h-full w-full outline-none [image-rendering:pixelated]"
              aria-label={t.canvas}
            />

            {!playing && (
              <div className={`${px} absolute inset-0 z-10 flex flex-col items-center justify-center-safe gap-3 overflow-y-auto bg-[#0d0a1a]/70 px-4 py-4 text-center [scrollbar-width:none] sm:gap-6 sm:p-6`}>
                {phase === "paused" ? (
                  <>
                    <p className="pixel-shadow text-2xl leading-normal text-lime sm:text-5xl">{t.paused}</p>
                    <p className="max-w-xs text-[8px] leading-[1.9] text-muted sm:text-[10px] sm:leading-loose">{t.pausedNote(hud.stage, hud.score)}</p>
                  </>
                ) : phase === "over" && result ? (
                  <>
                    <p className={`text-sm leading-normal sm:text-xl ${result.win ? "text-lime" : "text-[#f472b6]"}`}>{result.win ? t.won : t.lost}</p>
                    <p className="pixel-shadow text-4xl leading-normal text-paper sm:text-6xl">{result.score}</p>
                    {result.record && (
                      <p className="blink inline-flex items-center gap-2 bg-iris px-3 py-2 text-[10px] text-ink">
                        <Trophy size={12} aria-hidden="true" /> {t.record}
                      </p>
                    )}
                    <p className="max-w-sm text-[8px] leading-[1.9] text-muted sm:text-[10px] sm:leading-loose">{t.stats(result)}</p>
                  </>
                ) : (
                  <>
                    <h3 className="pixel-shadow text-2xl leading-[1.25] text-lime sm:text-5xl sm:leading-tight">
                      <span className="block">{t.name[0]}</span>
                      <span className="block text-iris">{t.name[1]}</span>
                    </h3>
                    <p className="max-w-xs text-[8px] leading-[1.9] text-muted sm:text-[10px] sm:leading-loose">{t.tagline}</p>
                  </>
                )}
                <button
                  type="button"
                  onClick={phase === "paused" ? resume : start}
                  disabled={phase === "loading"}
                  className="pixel-btn inline-flex shrink-0 items-center gap-3 border-2 border-ink bg-lime px-5 py-3 text-[11px] text-ink sm:px-6 sm:py-4 sm:text-xs hover:bg-paper active:translate-y-1 disabled:cursor-wait"
                >
                  {phase === "over" ? <RotateCcw size={14} aria-hidden="true" /> : <Play size={14} aria-hidden="true" />}
                  {phase === "paused" ? t.cont : phase === "over" ? t.again : phase === "loading" ? t.loading : <span className="blink">{t.start}</span>}
                </button>
                {phase === "paused" && (
                  <button type="button" onClick={start} className="text-[10px] text-muted underline decoration-line underline-offset-4 hover:text-paper">
                    {t.restart}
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
  );

  if (bare) return <div ref={section}>{screen}</div>;

  return (
    <section
      ref={section}
      id="game"
      style={{ "--cv-sm": "1150px", "--cv-md": "1200px", "--cv-lg": "1200px" }}
      className="cv scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36"
    >
      <div className="mx-auto max-w-5xl">
        <SectionHeading label={t.label} title={t.title}>
          {t.intro}
        </SectionHeading>

        {screen}
      </div>
    </section>
  );
}
