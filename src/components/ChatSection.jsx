import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const GlobalChat = lazy(() => import("./GlobalChat").then((m) => ({ default: m.GlobalChat })));

function Placeholder({ onLoad }) {
  return (
    <div className="flex h-[30rem] flex-col items-center justify-center gap-4 rounded-2xl border border-zinc-800 bg-zinc-950/70 p-6 text-center">
      <MessageCircle size={28} className="text-sky-400" aria-hidden="true" />
      <p className="max-w-xs text-sm text-zinc-400">Obrolan dimuat saat kamu sampai di sini, supaya halaman tetap ringan.</p>
      <button
        type="button"
        onClick={onLoad}
        className="rounded-lg border border-zinc-700 px-4 py-2 text-sm font-medium text-zinc-100 transition hover:border-sky-400"
      >
        Buka chat sekarang
      </button>
    </div>
  );
}

export function ChatSection() {
  const [load, setLoad] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (load || !ref.current) return;
    let io;
    const arm = () => {
      window.removeEventListener("scroll", arm);
      io = new IntersectionObserver(
        (entries) => {
          if (entries.some((e) => e.isIntersecting)) {
            setLoad(true);
            io.disconnect();
          }
        },
        { rootMargin: "400px 0px" },
      );
      io.observe(ref.current);
    };
    window.addEventListener("scroll", arm, { passive: true, once: true });
    return () => {
      window.removeEventListener("scroll", arm);
      io?.disconnect();
    };
  }, [load]);

  return (
    <section id="chat" style={{ "--cv-sm": "880px", "--cv-md": "925px", "--cv-lg": "938px" }} ref={ref} className="cv scroll-mt-16 border-b border-zinc-900 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-3xl">
        <SectionHeading index="05" label="Diskusi" title="Chat global">
          Ruang obrolan terbuka untuk semua pengunjung. Pesan tersimpan dan tetap ada meski halaman di-refresh.
        </SectionHeading>
        <div data-reveal>
          {load ? (
            <Suspense fallback={<Placeholder onLoad={() => {}} />}>
              <GlobalChat />
            </Suspense>
          ) : (
            <Placeholder onLoad={() => setLoad(true)} />
          )}
        </div>
      </div>
    </section>
  );
}
