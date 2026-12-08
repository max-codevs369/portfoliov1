import { ArrowUpRight, Github, Instagram, Linkedin, Mail } from "lucide-react";
import { SOCIALS } from "../data/content";
import { SectionHeading } from "./SectionHeading";
import { ContactForm } from "./ContactForm";
import { HandArrow, Note } from "./Note";

const LINKS = [
  { href: `mailto:${SOCIALS.email}`, label: "Email", value: SOCIALS.email, Icon: Mail },
  { href: SOCIALS.linkedin, label: "LinkedIn", value: "Gani Gustio", Icon: Linkedin },
  { href: SOCIALS.github, label: "GitHub", value: "max-codevs369", Icon: Github },
  { href: SOCIALS.instagram, label: "Instagram", value: "@ganzeventeen", Icon: Instagram },
];

export function Contact() {
  return (
    <section
      id="contact"
      style={{ "--cv-sm": "1500px", "--cv-md": "1100px", "--cv-lg": "850px" }}
      className="cv scroll-mt-16 px-5 py-28 sm:px-8 sm:py-36"
    >
      <div className="mx-auto grid max-w-7xl gap-14 [&>*]:min-w-0 lg:grid-cols-[1fr_1.1fr]">
        <div>
          <SectionHeading label="Kontak" title="Ada proyek? Ayo ngobrol.">
            Mau nawarin magang, punya ide aplikasi, atau cuma mau nanya soal ngoding, kirim aja. Saya baca dan balas sendiri.
          </SectionHeading>
          <ul data-stagger="80" className="-mt-4 divide-y divide-line border-y border-line">
            {LINKS.map(({ href, label, value, Icon }) => (
              <li key={label}>
                <a
                  href={href}
                  target={href.startsWith("mailto:") ? undefined : "_blank"}
                  rel="noopener noreferrer"
                  className="group flex items-center gap-4 py-4 transition-colors hover:text-flame"
                >
                  <Icon size={18} className="text-muted transition-colors group-hover:text-flame" aria-hidden="true" />
                  <span className="hidden w-24 shrink-0 text-sm font-semibold text-muted sm:inline">{label}</span>
                  <span className="min-w-0 truncate font-semibold">{value}</span>
                  <ArrowUpRight size={18} className="ml-auto shrink-0 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                </a>
              </li>
            ))}
          </ul>
        </div>

        <div data-reveal className="relative self-start rounded-[28px] bg-paper p-6 text-ink sm:p-9">
          <div className="pointer-events-none absolute -top-12 right-6 flex items-end gap-1 text-lime" aria-hidden="true">
            <Note rotate={-5}>langsung masuk inbox saya</Note>
            <HandArrow dir="down" className="h-10 w-10" />
          </div>
          <ContactForm />
        </div>
      </div>
    </section>
  );
}
