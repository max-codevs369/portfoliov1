import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const GlobalChat = lazy(() => import("./GlobalChat").then((m) => ({ default: m.GlobalChat })));

function Placeholder({ onLoad }) {
  return (
    <div className="flex h-[32.5rem] flex-col sm:h-[34.5rem] items-center justify-center gap-4 rounded-[26px] border border-line bg-coal p-6 text-center">
      <MessageCircle size={28} className="text-iris" aria-hidden="true" />
      <p className="max-w-xs text-sm text-muted">Chatnya baru dimuat pas kamu sampai sini, biar halamannya nggak berat.</p>
      <button
        type="button"
        onClick={onLoad}
        className="rounded-full border border-line px-5 py-2.5 text-sm font-bold text-paper transition-colors hover:border-paper"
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
    <section
      id="chat"
      ref={ref}
      style={{ "--cv-sm": "1000px", "--cv-md": "1000px", "--cv-lg": "1000px" }}
      className="cv scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36"
    >
      <div className="relative mx-auto max-w-3xl">
        <div className="pointer-events-none absolute inset-0 -z-10" aria-hidden="true">
          <span data-speed="1.1" className="absolute -right-2 top-40 rotate-6 rounded-[18px] rounded-br-md bg-iris px-4 py-2 text-sm font-bold text-ink shadow-[0_20px_40px_-20px_rgba(155,135,255,0.8)] sm:-right-24">
            halo! 👋
          </span>
          <span data-speed="-0.8" className="absolute -left-3 bottom-24 -rotate-6 rounded-[18px] rounded-bl-md bg-soot px-4 py-2 text-sm font-semibold text-paper ring-1 ring-line sm:-left-28">
            webnya keren
          </span>
          <span data-speed="1.6" className="absolute right-10 bottom-0 h-16 w-16 rounded-full bg-lime/10 blur-xl" />
        </div>
        <SectionHeading label="Ruang ngobrol" title="Mampir, terus sapa.">
          Siapa pun yang mampir boleh nulis di sini. Pesannya nggak hilang, jadi yang datang belakangan bisa ikut baca.
        </SectionHeading>
        <div className="chat-stage">
          <div data-reveal data-tilt-in className="chat-3d">
          {load ? (
            <Suspense fallback={<Placeholder onLoad={() => {}} />}>
              <GlobalChat />
            </Suspense>
          ) : (
            <Placeholder onLoad={() => setLoad(true)} />
          )}
          </div>
        </div>
      </div>
    </section>
  );
}
