import { Github, Instagram, Linkedin, Mail, MapPin } from "lucide-react";
import { SOCIALS } from "../data/content";
import { SectionHeading } from "./SectionHeading";
import { ContactForm } from "./ContactForm";

const LINKS = [
  { href: SOCIALS.instagram, label: "Instagram", Icon: Instagram },
  { href: SOCIALS.linkedin, label: "LinkedIn", Icon: Linkedin },
  { href: SOCIALS.github, label: "GitHub", Icon: Github },
];

export function Contact() {
  return (
    <section id="contact" style={{ "--cv-sm": "1095px", "--cv-md": "734px", "--cv-lg": "718px" }} className="cv scroll-mt-16 border-b border-zinc-900 px-5 py-24 sm:px-8 sm:py-32">
      <div className="mx-auto grid max-w-6xl gap-12 md:grid-cols-2">
        <div>
          <SectionHeading index="04" label="Kontak" title="Mari terhubung">
            Punya proyek, tawaran magang, atau sekadar ingin ngobrol soal teknologi? Kirim pesan atau sapa saya lewat sosial media.
          </SectionHeading>
          <div data-stagger="80" className="-mt-4 space-y-4">
            <p className="flex items-center gap-2.5 text-sm text-zinc-300">
              <MapPin size={16} className="text-sky-400" aria-hidden="true" /> Padang, Sumatera Barat, Indonesia
            </p>
            <a href={`mailto:${SOCIALS.email}`} className="flex w-fit items-center gap-2.5 text-sm text-zinc-300 hover:text-sky-300">
              <Mail size={16} className="text-sky-400" aria-hidden="true" /> {SOCIALS.email}
            </a>
            <div className="flex flex-wrap gap-3 pt-2">
              {LINKS.map(({ href, label, Icon }) => (
                <a
                  key={label}
                  href={href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-2 rounded-lg border border-zinc-800 px-4 py-2.5 text-sm text-zinc-200 transition-colors hover:border-zinc-500"
                >
                  <Icon size={16} aria-hidden="true" /> {label}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div data-reveal className="rounded-2xl border border-zinc-800 bg-zinc-950/70 p-6 sm:p-8">
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
