import { useRef, useState } from "react";
import { ArrowUpRight, Check, RotateCcw, Send } from "lucide-react";
import { WHATSAPP_NUMBER } from "../data/content";
import { useT } from "../i18n";

const field =
  "w-full rounded-2xl border-2 border-ink/10 aria-[invalid=true]:border-[#b3261e] bg-white/60 px-4 py-3 text-base text-ink placeholder-ink/45 transition focus:border-ink focus:bg-white focus:outline-none";

export function ContactForm() {
  const t = useT().form;
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle");
  const [error, setError] = useState("");
  const [fields, setFields] = useState({});
  const plane = useRef(null);
  const honey = useRef(null);

  const set = (key) => (e) => {
    setForm({ ...form, [key]: e.target.value });
    if (fields[key]) setFields({ ...fields, [key]: undefined });
  };

  const fly = async () => {
    if (!plane.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { animate } = await import("animejs");
    await animate(plane.current, {
      x: [0, 60, 420],
      y: [0, -30, -220],
      rotate: [0, -12, -28],
      scale: [1, 1.2, 0.6],
      opacity: [1, 1, 0],
      duration: 1000,
      ease: "inQuad",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (status === "sending") return;
    setStatus("sending");
    setError("");
    setFields({});
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({ ...form, website: honey.current?.value || "" }),
        signal: AbortSignal.timeout(20000),
      });
      const data = await res.json().catch(() => ({}));
      if (data.fields) setFields(data.fields);
      if (!res.ok || !data.ok) {
        const bad = data.fields && Object.keys(data.fields)[0];
        const reason = bad
          ? t.errors[bad]
          : data.code === "activation" || data.code === "delivery"
            ? t.errors[data.code]
            : res.status === 429
              ? t.errors.rate
              : t.errors.generic;
        throw new Error(reason || t.errors.generic);
      }
      await fly();
      setStatus("sent");
      setForm({ name: "", email: "", message: "" });
    } catch (err) {
      setError(err.name === "TimeoutError" ? t.errors.timeout : err.name === "TypeError" ? t.errors.generic : err.message);
      setStatus("error");
    }
  };

  const waText = t.wa(form.name, form.message);

  if (status === "sent") {
    return (
      <div className="flex min-h-[24rem] flex-col items-center justify-center text-center" role="status">
        <span className="flex h-16 w-16 items-center justify-center rounded-full bg-lime">
          <Check size={28} aria-hidden="true" />
        </span>
        <p className="mt-5 text-2xl font-black tracking-tight">{t.sentTitle}</p>
        <p className="mt-2 max-w-xs leading-relaxed text-ink/70">{t.sentText}</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 inline-flex items-center gap-2 rounded-full border-2 border-ink/15 px-5 py-2.5 text-sm font-bold transition-colors hover:border-ink"
        >
          <RotateCcw size={14} aria-hidden="true" /> {t.another}
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-5">
      <div className="grid gap-5 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="mb-2 block text-sm font-bold">
            {t.name}
          </label>
          <input id="cf-name" aria-invalid={Boolean(fields.name)} required maxLength={80} autoComplete="name" value={form.name} onChange={set("name")} placeholder={t.namePh} className={field} />
        </div>
        <div>
          <label htmlFor="cf-email" className="mb-2 block text-sm font-bold">
            {t.email}
          </label>
          <input id="cf-email" aria-invalid={Boolean(fields.email)} type="email" required maxLength={120} autoComplete="email" value={form.email} onChange={set("email")} placeholder={t.emailPh} className={field} />
        </div>
      </div>
      <div>
        <label htmlFor="cf-message" className="mb-2 block text-sm font-bold">
          {t.message}
        </label>
        <textarea
          id="cf-message"
          aria-invalid={Boolean(fields.message)}
          required
          minLength={10}
          maxLength={3000}
          value={form.message}
          onChange={set("message")}
          placeholder={t.messagePh}
          rows={5}
          className={`${field} resize-none`}
        />
      </div>
      <div className="absolute -left-[9999px]" aria-hidden="true">
        <label htmlFor="cf-website">Website</label>
        <input ref={honey} id="cf-website" type="text" tabIndex={-1} autoComplete="off" />
      </div>

      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 pt-1">
        <button
          type="submit"
          data-magnetic="0.25"
          disabled={status === "sending"}
          className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-3.5 text-sm font-bold text-paper transition-colors hover:bg-iris hover:text-ink disabled:cursor-wait disabled:opacity-80"
        >
          {status === "sending" ? t.sending : t.send}
          <span ref={plane} className="inline-flex">
            <Send size={16} aria-hidden="true" />
          </span>
        </button>
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1 text-sm font-semibold text-ink/70 underline decoration-ink/25 underline-offset-4 transition-colors hover:text-ink hover:decoration-ink"
        >
          {t.orWa} <ArrowUpRight size={14} aria-hidden="true" />
        </a>
      </div>

      {status === "error" ? (
        <div role="alert" className="rounded-2xl bg-ink/[0.06] p-4 text-sm">
          <p className="font-bold text-[#b3261e]">{error}</p>
          <p className="mt-1 text-ink/75">{t.waHelp}</p>
          <a
            href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 font-bold text-paper transition-colors hover:bg-iris hover:text-ink"
          >
            {t.waSend} <ArrowUpRight size={14} aria-hidden="true" />
          </a>
        </div>
      ) : (
        <p className="text-sm text-ink/65">{t.hint}</p>
      )}
    </form>
  );
}
