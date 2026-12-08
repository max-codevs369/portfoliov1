import { SectionHeading } from "./SectionHeading";
import { TypingTerminal } from "./TypingTerminal";
import { JourneyTimeline } from "./JourneyTimeline";

const TERMINAL = ["I'm Gani Gustio", "I'm a Full Stack Developer", "I ship to production"];

export function About() {
  return (
    <section id="about" style={{ "--cv-sm": "1852px", "--cv-md": "1247px", "--cv-lg": "1088px" }} className="cv scroll-mt-16 border-b border-zinc-900 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto max-w-6xl">
        <SectionHeading index="01" label="Tentang saya" title="Kode adalah cara saya bercerita" />

        <div className="grid gap-14 md:grid-cols-2">
          <div>
            <p data-words className="text-xl sm:text-2xl leading-relaxed text-zinc-100">
              Saya terbiasa memegang proyek dari awal sampai akhir: merancang struktur data, membangun API yang andal, menyusun tampilan yang nyaman, lalu memasangnya di server sendiri.
            </p>
            <p data-reveal className="mt-6 leading-relaxed text-zinc-400">
              Bagi saya, kode yang rapi, performa yang kencang, dan pengalaman pengguna yang enak bukan sekadar target, melainkan standar kerja. Di luar coding, saya senang mencoba tools baru dan membaca dokumentasi teknis sampai tuntas.
            </p>
            <div data-reveal className="mt-10">
              <TypingTerminal lines={TERMINAL} />
            </div>
          </div>

          <div>
            <p className="mb-3 font-mono text-sm text-amber-300">Perjalanan</p>
            <h3 className="mb-8 text-xl font-semibold">Pendidikan &amp; pengalaman</h3>
            <JourneyTimeline />
          </div>
        </div>
      </div>
    </section>
  );
}
