import { useState, useEffect } from "react";

export function TypingTerminal({ lines }) {
  const [text, setText] = useState(lines[0]);
  const [lineIndex, setLineIndex] = useState(0);
  const [deleting, setDeleting] = useState(false);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const t = setTimeout(() => setStarted(true), 1600);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (!started) return;
    const current = lines[lineIndex % lines.length];
    let timeout;
    if (!deleting && text.length < current.length) {
      timeout = setTimeout(() => setText(current.slice(0, text.length + 1)), 65);
    } else if (!deleting && text.length === current.length) {
      timeout = setTimeout(() => setDeleting(true), 1400);
    } else if (deleting && text.length > 0) {
      timeout = setTimeout(() => setText(current.slice(0, text.length - 1)), 35);
    } else {
      timeout = setTimeout(() => {
        setDeleting(false);
        setLineIndex((i) => (i + 1) % lines.length);
      }, 350);
    }
    return () => clearTimeout(timeout);
  }, [started, text, deleting, lineIndex, lines]);

  return (
    <div className="overflow-hidden rounded-xl border border-zinc-800 bg-black font-mono text-sm shadow-2xl shadow-black/60">
      <div className="flex items-center gap-1.5 border-b border-zinc-800 bg-zinc-950 px-4 py-2.5">
        <span className="h-2.5 w-2.5 rounded-full bg-red-500/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-amber-500/70" />
        <span className="h-2.5 w-2.5 rounded-full bg-emerald-500/70" />
        <span className="ml-3 text-xs text-zinc-400">gani@portfolio: ~</span>
      </div>
      <div className="min-h-[120px] p-5">
        <p className="text-zinc-400">
          <span className="text-sky-400">gani@dev</span>
          <span className="text-zinc-400">:</span>
          <span className="text-amber-400">~</span>
          <span className="text-zinc-400">$</span> whoami
        </p>
        <p className="mt-2 text-zinc-100" aria-live="off">
          {text}
          <span className="caret-blink ml-0.5 inline-block h-[1em] w-[2px] bg-sky-400 align-middle" />
        </p>
      </div>
    </div>
  );
}
