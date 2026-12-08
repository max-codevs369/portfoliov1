import { SectionHeading } from "./SectionHeading";
import { JourneyTimeline } from "./JourneyTimeline";
import { Note } from "./Note";

const FACTS = [
  { k: "Sekarang", v: "Kuliah D3 Manajemen Informatika di Politeknik Negeri Padang" },
  { k: "Sehari-hari", v: "Laravel, React, Go, dan sekarang juga Express.js" },
  { k: "Terbuka untuk", v: "Magang, proyek freelance, atau sekadar diskusi" },
];

export function About() {
  return (
    <section
      id="about"
      style={{ "--cv-sm": "1900px", "--cv-md": "1400px", "--cv-lg": "1150px" }}
      className="cv scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36"
    >
      <div className="mx-auto max-w-7xl">
        <SectionHeading label="Tentang saya" title="Senang bikin hal yang dipakai orang." />

        <div className="grid gap-16 lg:grid-cols-[1.15fr_1fr]">
          <div>
            <p data-words className="text-2xl font-medium leading-snug tracking-[-0.02em] text-paper sm:text-3xl">
              Saya biasa memegang proyek dari awal sampai akhir: merancang database, membangun API, menyusun tampilan yang nyaman, lalu memasangnya sampai bisa diakses siapa saja.
            </p>
            <p data-reveal className="mt-7 max-w-xl text-lg leading-relaxed text-muted">
              Kode yang rapi dan aplikasi yang cepat itu standar buat saya. Di luar ngoding, saya suka mencoba tools baru dan membaca dokumentasi sampai tuntas.
            </p>

            <dl data-stagger="90" className="mt-12 divide-y divide-line border-y border-line">
              {FACTS.map((f) => (
                <div key={f.k} className="grid gap-1 py-5 sm:grid-cols-[10rem_1fr] sm:gap-6">
                  <dt className="text-sm font-semibold text-flame">{f.k}</dt>
                  <dd className="text-paper">{f.v}</dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative">
            <Note className="absolute -top-10 right-0 text-lime" rotate={-5}>
              perjalanan sejauh ini
            </Note>
            <JourneyTimeline />
          </div>
        </div>
      </div>
    </section>
  );
}
