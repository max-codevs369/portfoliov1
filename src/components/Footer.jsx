import { ArrowUp } from "lucide-react";
import { SOCIALS } from "../data/content";

export function BigText({ children, dir = -1 }) {
  return (
    <div className="overflow-hidden py-10 sm:py-16" aria-hidden="true">
      <p data-slide={dir} className="outline-text whitespace-nowrap text-[16vw] font-black leading-none tracking-[-0.06em]">
        {children}
      </p>
    </div>
  );
}

export function Footer() {
  const links = [
    { href: SOCIALS.github, label: "GitHub" },
    { href: SOCIALS.linkedin, label: "LinkedIn" },
    { href: SOCIALS.instagram, label: "Instagram" },
    { href: `mailto:${SOCIALS.email}`, label: "Email" },
  ];
  return (
    <footer
      className="cv relative px-5 pb-10 sm:px-8"
      style={{ "--cv-sm": "520px", "--cv-md": "560px", "--cv-lg": "640px" }}
    >
      <BigText dir={1}>AYO BIKIN BARENG ✱</BigText>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 border-t border-line pt-8 sm:flex-row sm:items-center sm:justify-between">
        <p className="text-lg font-black tracking-[-0.04em]">
          Gani Gustio<span className="text-flame">.</span>
          <span className="ml-3 text-sm font-medium tracking-normal text-muted">© 2026, dibuat sendiri dengan React & Express.</span>
        </p>
        <ul className="flex flex-wrap items-center gap-x-6 gap-y-2">
          {links.map(({ href, label }) => (
            <li key={label}>
              <a
                href={href}
                target={href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noopener noreferrer"
                className="text-sm font-semibold text-muted transition-colors hover:text-paper"
              >
                {label}
              </a>
            </li>
          ))}
          <li>
            <a href="#home" aria-label="Kembali ke atas" className="flex h-10 w-10 items-center justify-center rounded-full bg-paper text-ink transition-transform hover:-translate-y-1">
              <ArrowUp size={18} aria-hidden="true" />
            </a>
          </li>
        </ul>
      </div>
    </footer>
  );
}
