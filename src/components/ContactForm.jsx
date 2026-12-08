import { useRef, useState } from "react";
import { Send, Check, RotateCcw } from "lucide-react";
import { SOCIALS, WHATSAPP_NUMBER } from "../data/content";

const ENDPOINT = `https://formsubmit.co/ajax/${SOCIALS.email}`;
const field =
  "w-full rounded-lg border border-zinc-800 bg-zinc-900/80 px-3.5 py-2.5 text-sm text-zinc-100 placeholder-zinc-500 transition focus:border-sky-400 focus:bg-zinc-900 focus:outline-none focus:ring-4 focus:ring-sky-400/10";

export function ContactForm() {
  const [form, setForm] = useState({ name: "", email: "", message: "" });
  const [status, setStatus] = useState("idle");
  const plane = useRef(null);
  const honey = useRef(null);

  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value });

  const fly = async () => {
    if (!plane.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { animate } = await import("animejs");
    await animate(plane.current, {
      x: [0, 60, 420],
      y: [0, -30, -220],
      rotate: [0, -12, -28],
      scale: [1, 1.2, 0.6],
      opacity: [1, 1, 0],
      duration: 1100,
      ease: "inQuad",
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.message.trim() || status === "sending") return;
    if (honey.current?.value) return;
    setStatus("sending");
    try {
      const res = await fetch(ENDPOINT, {
        method: "POST",
        headers: { "Content-Type": "application/json", Accept: "application/json" },
        body: JSON.stringify({
          name: form.name.trim(),
          email: form.email.trim() || "tidak diisi",
          message: form.message.trim(),
          _subject: `Pesan portofolio dari ${form.name.trim()}`,
          _template: "box",
          _captcha: "false",
          ...(form.email.trim() ? { _replyto: form.email.trim() } : {}),
        }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok || String(data.success) !== "true") throw new Error(data.message || "gagal");
      await fly();
      setStatus("sent");
      setForm({ name: "", email: "", message: "" });
    } catch {
      setStatus("error");
    }
  };

  const waText = `Halo Gani, saya ${form.name || "..."}.\n\n${form.message}`;

  if (status === "sent") {
    return (
      <div className="flex min-h-[22rem] flex-col items-center justify-center text-center" role="status">
        <span className="flex h-14 w-14 items-center justify-center rounded-full bg-emerald-400/15 text-emerald-300">
          <Check size={26} aria-hidden="true" />
        </span>
        <p className="mt-5 text-lg font-semibold">Pesanmu sudah sampai</p>
        <p className="mt-2 max-w-xs text-sm leading-relaxed text-zinc-400">Makasih sudah menyapa. Saya baca dan balas secepatnya, biasanya dalam sehari.</p>
        <button
          type="button"
          onClick={() => setStatus("idle")}
          className="mt-6 inline-flex items-center gap-2 rounded-lg border border-zinc-700 px-4 py-2 text-sm text-zinc-200 transition hover:border-zinc-400"
        >
          <RotateCcw size={14} aria-hidden="true" /> Kirim pesan lain
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-2">
        <div>
          <label htmlFor="cf-name" className="mb-1.5 block text-xs text-zinc-400">Nama</label>
          <input id="cf-name" required autoComplete="name" value={form.name} onChange={set("name")} placeholder="Nama kamu" className={field} />
        </div>
        <div>
          <label htmlFor="cf-email" className="mb-1.5 block text-xs text-zinc-400">
            Email <span className="text-zinc-400">(biar bisa saya balas)</span>
          </label>
          <input id="cf-email" type="email" autoComplete="email" value={form.email} onChange={set("email")} placeholder="kamu@email.com" className={field} />
        </div>
      </div>
      <div>
        <label htmlFor="cf-message" className="mb-1.5 block text-xs text-zinc-400">Pesan</label>
        <textarea id="cf-message" required value={form.message} onChange={set("message")} placeholder="Ceritain proyek atau idemu..." rows={5} className={`${field} resize-none`} />
      </div>
      <input ref={honey} type="text" name="_honey" tabIndex={-1} autoComplete="off" className="hidden" aria-hidden="true" />

      <div className="flex flex-wrap items-center gap-4">
        <button
          type="submit"
          data-magnetic="0.25"
          disabled={status === "sending"}
          className="group relative inline-flex items-center gap-2 rounded-lg bg-sky-400 px-5 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-sky-300 disabled:cursor-wait disabled:opacity-80"
        >
          {status === "sending" ? "Mengirim..." : "Kirim ke email saya"}
          <span ref={plane} className="inline-flex">
            <Send size={15} aria-hidden="true" className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
          </span>
        </button>
        <a
          href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(waText)}`}
          target="_blank"
          rel="noopener noreferrer"
          className="text-sm text-zinc-400 underline decoration-zinc-700 underline-offset-4 transition hover:text-emerald-300 hover:decoration-emerald-300"
        >
          atau lewat WhatsApp
        </a>
      </div>

      <p className="text-xs text-zinc-400" role={status === "error" ? "alert" : undefined}>
        {status === "error"
          ? "Pesannya belum terkirim. Coba sekali lagi, atau pakai WhatsApp dulu ya."
          : "Pesan langsung masuk ke email saya, tanpa perlu buka aplikasi lain."}
      </p>
    </form>
  );
}
