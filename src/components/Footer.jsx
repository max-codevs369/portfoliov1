import { Github, Instagram, Linkedin, Mail } from "lucide-react";
import { SOCIALS } from "../data/content";

export function BigText({ children, dir = -1 }) {
  return (
    <div className="overflow-hidden py-10 sm:py-14" aria-hidden="true">
      <p data-slide={dir} className="outline-text whitespace-nowrap text-[15vw] font-bold leading-none tracking-tighter">
        {children}
      </p>
    </div>
  );
}

export function Footer() {
  const links = [
    { href: SOCIALS.instagram, label: "Instagram", Icon: Instagram },
    { href: SOCIALS.linkedin, label: "LinkedIn", Icon: Linkedin },
    { href: SOCIALS.github, label: "GitHub", Icon: Github },
    { href: `mailto:${SOCIALS.email}`, label: "Email", Icon: Mail },
  ];
  return (
    <footer className="cv px-5 pb-10 sm:px-8" style={{ "--cv-sm": "288px", "--cv-md": "340px", "--cv-lg": "441px" }}>
      <BigText dir={1}>LET&apos;S BUILD SOMETHING</BigText>
      <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-4 border-t border-zinc-900 pt-8 sm:flex-row">
        <p className="font-mono text-sm text-zinc-400">
          <span className="text-sky-400">&lt;</span>Gani.Gustio<span className="text-sky-400">/&gt;</span>
          <span className="ml-2">© 2026</span>
        </p>
        <ul className="flex items-center gap-2">
          {links.map(({ href, label, Icon }) => (
            <li key={label}>
              <a
                href={href}
                target={href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                aria-label={label}
                className="flex h-10 w-10 items-center justify-center rounded-full text-zinc-400 transition hover:bg-zinc-900 hover:text-zinc-100"
              >
                <Icon size={18} aria-hidden="true" />
              </a>
            </li>
          ))}
        </ul>
      </div>
    </footer>
  );
}
