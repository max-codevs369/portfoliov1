import { lazy, Suspense, useEffect, useRef, useState } from "react";
import { MessageCircle } from "lucide-react";
import { SectionHeading } from "./SectionHeading";

const GlobalChat = lazy(() => import("./GlobalChat").then((m) => ({ default: m.GlobalChat })));

function Placeholder({ onLoad }) {
  return (
    <div className="flex h-[30rem] flex-col items-center justify-center gap-4 rounded-[26px] border border-line bg-coal p-6 text-center">
      <MessageCircle size={28} className="text-flame" aria-hidden="true" />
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
      <div className="mx-auto max-w-3xl">
        <SectionHeading label="Ruang ngobrol" title="Tinggalin jejak di sini.">
          Siapa pun yang mampir boleh nulis di sini. Pesannya nggak hilang, jadi yang datang belakangan bisa ikut baca.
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
