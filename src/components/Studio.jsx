import { lazy, Suspense, useCallback, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowDown, ArrowUp, ArrowUpRight, Award, Download, Github, Instagram, Linkedin, Lock, Mail, Maximize2, MessageCircle } from "lucide-react";
import { CERTIFICATES, JOURNEY, PROJECTS, SKILL_GROUPS, SOCIALS } from "../data/content";
import { ContactForm } from "./ContactForm";
import { Lightbox } from "./Certificates";
import { VisitCounter } from "./Footer";
import { downloadCV } from "../utils/downloadCV";
import { useT } from "../i18n";

const GlobalChat = lazy(() => import("./GlobalChat").then((m) => ({ default: m.GlobalChat })));
const PlatformGame = lazy(() => import("./PlatformGame").then((m) => ({ default: m.PlatformGame })));

// The page content of the rooftop studio. Each panel is rendered into an element the 3D engine placed in
// the room (a billboard, a pinboard, a monitor...), so it stays real HTML: readable, translatable, clickable.

const SOCIAL_LINKS = [
  { href: `mailto:${SOCIALS.email}`, label: "Email", value: SOCIALS.email, Icon: Mail },
  { href: SOCIALS.linkedin, label: "LinkedIn", value: "Gani Gustio", Icon: Linkedin },
  { href: SOCIALS.github, label: "GitHub", value: "max-codevs369", Icon: Github },
  { href: SOCIALS.instagram, label: "Instagram", value: "@ganzeventeen", Icon: Instagram },
];

const external = (href) => (href.startsWith("mailto:") ? {} : { target: "_blank", rel: "noopener noreferrer" });

function Pin({ color = "#e0453a", className = "" }) {
  return <span className={`studio-pin absolute ${className}`} style={{ "--pin": color }} aria-hidden="true" />;
}

function Billboard({ go }) {
  const t = useT();
  return (
    <section aria-label={t.nav.home} className="studio-billboard">
      <p className="font-hand text-[34px] leading-none text-lime">{t.hero.hi}</p>
      <h1 className="mt-3 text-[124px] font-black leading-[0.8] tracking-[-0.065em] text-paper">
        <span className="block">Gani</span>
        <span className="block pl-[0.55em]">
          Gustio<span className="text-iris">.</span>
        </span>
      </h1>
      <p className="mt-8 max-w-[600px] text-[22px] leading-relaxed text-muted">
        <span className="font-semibold text-paper">Full stack developer.</span> {t.hero.lead}
      </p>
      <div className="mt-9 flex items-center gap-3">
        <button type="button" onClick={() => go("projects")} className="inline-flex items-center gap-2 rounded-full bg-iris px-7 py-4 text-[17px] font-bold text-ink transition-colors hover:bg-lime">
          {t.hero.projects} <ArrowDown size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={() => go("contact")} className="inline-flex items-center gap-1.5 rounded-full border border-paper/25 px-7 py-4 text-[17px] font-bold text-paper transition-colors hover:border-paper">
          {t.hero.talk} <ArrowUpRight size={18} aria-hidden="true" />
        </button>
        <button type="button" onClick={downloadCV} className="inline-flex items-center gap-2 px-4 py-4 text-[16px] font-semibold text-muted underline decoration-paper/30 underline-offset-4 hover:text-paper">
          <Download size={16} aria-hidden="true" /> {t.hero.cv}
        </button>
      </div>
    </section>
  );
}

function Pinboard() {
  const t = useT();
  const a = t.about;
  const notes = ["#dcf763", "#c4b8ff", "#f4efe6"];
  return (
    <section aria-label={a.label} className="studio-cork grid grid-cols-[1.12fr_1fr] gap-10 p-12">
      <div>
        <article className="relative -rotate-[0.8deg] bg-paper p-9 text-ink shadow-[0_18px_30px_-12px_rgba(0,0,0,0.7)]">
          <Pin className="left-1/2 top-3" />
          <p className="text-[15px] font-bold uppercase tracking-[0.18em] text-ink/50">{a.label}</p>
          <h2 className="mt-2 text-[46px] font-black leading-[0.95] tracking-[-0.04em]">{a.title}</h2>
          <p className="mt-5 text-[21px] font-medium leading-snug">{a.lead}</p>
          <p className="mt-4 text-[17px] leading-relaxed text-ink/70">{a.body}</p>
        </article>
        <ul className="mt-8 grid grid-cols-3 gap-4">
          {a.facts.map((f, i) => (
            <li key={f.k} className="relative p-4 pt-6 text-ink shadow-[0_12px_22px_-10px_rgba(0,0,0,0.7)]" style={{ background: notes[i], rotate: `${[-2, 1.5, -1][i]}deg` }}>
              <Pin className="left-1/2 top-1.5" color={["#3b82f6", "#e0453a", "#22a35a"][i]} />
              <p className="font-hand text-[24px] leading-none">{f.k}</p>
              <p className="mt-2 text-[14px] font-medium leading-snug">{f.v}</p>
            </li>
          ))}
        </ul>
      </div>
      <div className="relative">
        <p className="font-hand text-[30px] leading-none text-lime [text-shadow:0_2px_6px_rgba(0,0,0,0.6)]">{a.note}</p>
        <ol className="mt-4 space-y-5">
          {t.journey.map((j, i) => (
            <li key={j.title} className="relative bg-[#fbf8f1] p-6 pt-7 text-ink shadow-[0_14px_24px_-12px_rgba(0,0,0,0.75)]" style={{ rotate: `${[1.2, -1, 0.8][i]}deg` }}>
              <Pin className="right-6 top-2" color={JOURNEY[i] === "work" ? "#22a35a" : "#7c5cff"} />
              <p className="text-[14px] font-semibold text-ink/55">{j.period}</p>
              <h3 className="mt-1 text-[22px] font-black leading-tight tracking-[-0.02em]">{j.title}</h3>
              <p className="text-[15px] font-semibold text-[#5b47d6]">{j.place}</p>
              <p className="mt-2 text-[15px] leading-relaxed text-ink/70">{j.desc}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

function Neon() {
  const t = useT();
  return (
    <p className="studio-neon" aria-hidden="true">
      {t.divider}
    </p>
  );
}

function Whiteboard() {
  const t = useT();
  const s = t.skills;
  return (
    <section aria-label={s.label} className="studio-glass p-11">
      <div className="flex items-end justify-between gap-8">
        <div>
          <p className="font-hand text-[28px] leading-none text-lime">{s.label}</p>
          <h2 className="mt-2 text-[44px] font-black tracking-[-0.04em] text-paper">{s.title}</h2>
        </div>
        <p className="max-w-[380px] text-right text-[15px] leading-relaxed text-muted">{s.intro}</p>
      </div>
      <div className="mt-8 grid grid-cols-3 gap-x-9 gap-y-8">
        {SKILL_GROUPS.map((group) => {
          const g = s.groups[group.id];
          return (
            <div key={group.id}>
              <h3 className="flex items-baseline justify-between border-b-2 pb-2 text-[21px] font-black tracking-[-0.02em] text-paper" style={{ borderColor: group.color }}>
                {g.title}
                <span className="text-[12px] font-semibold text-muted">{s.count(group.skills.length + group.also.length)}</span>
              </h3>
              <ul className="mt-3 space-y-2.5">
                {group.skills.map((k) => (
                  <li key={k.name}>
                    <div className="flex justify-between text-[14px]">
                      <span className="font-semibold text-paper">{k.name}</span>
                      <span className="tabular-nums text-muted">{k.percent}%</span>
                    </div>
                    <div className="mt-1 h-[6px] rounded-full bg-paper/10" role="progressbar" aria-label={k.name} aria-valuenow={k.percent} aria-valuemin={0} aria-valuemax={100}>
                      <div className="h-full rounded-full" style={{ width: `${k.percent}%`, background: group.color }} />
                    </div>
                  </li>
                ))}
              </ul>
              {group.also.length > 0 && <p className="mt-3 text-[13px] leading-relaxed text-muted">+ {group.also.join(", ")}</p>}
            </div>
          );
        })}
      </div>
    </section>
  );
}

function Monitor({ onOpen }) {
  const t = useT();
  const p = t.projects;
  return (
    <section aria-label={p.label} className="studio-screen">
      <div className="flex items-center gap-2 border-b border-white/10 bg-[#16151c] px-5 py-3">
        {["#ff5f57", "#febc2e", "#28c840"].map((c) => (
          <span key={c} className="h-3 w-3 rounded-full" style={{ background: c }} aria-hidden="true" />
        ))}
        <span className="mx-auto text-[13px] font-medium text-muted">proyek — ganigustio</span>
        <span className="inline-flex items-center gap-1.5 text-[12px] font-semibold text-lime">
          <span className="h-1.5 w-1.5 rounded-full bg-lime" /> {p.online}
        </span>
      </div>
      <div className="p-9">
        <div className="flex items-end justify-between gap-8">
          <h2 className="text-[40px] font-black tracking-[-0.04em] text-paper">{p.title}</h2>
          <p className="max-w-[440px] text-right text-[15px] leading-relaxed text-muted">{p.intro}</p>
        </div>
        <ul className="mt-7 grid grid-cols-3 gap-5">
          {PROJECTS.map((raw) => {
            const project = { ...raw, ...p.items[raw.id] };
            return (
              <li key={raw.id}>
                <button
                  type="button"
                  onClick={() => onOpen(project)}
                  className="group block w-full overflow-hidden rounded-2xl border border-white/10 bg-[#121117] text-left transition-colors hover:border-[color:var(--accent)]"
                  style={{ "--accent": raw.accent }}
                >
                  <span className="block aspect-[16/10] overflow-hidden">
                    <img
                      src={`/projects/${raw.id}-480.webp`}
                      width="480"
                      height="300"
                      alt={p.shot(raw.title)}
                      decoding="async"
                      draggable={false}
                      className="h-full w-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
                    />
                  </span>
                  <span className="block p-4">
                    <span className="flex items-center justify-between gap-2">
                      <span className="text-[19px] font-black tracking-[-0.02em] text-paper">{raw.title}</span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/15 px-2 py-0.5 text-[11px] text-muted">
                        {raw.private && <Lock size={10} aria-hidden="true" />}
                        {raw.private ? p.private : p.public}
                      </span>
                    </span>
                    <span className="mt-1 block truncate text-[13px] text-muted">{project.tagline}</span>
                    <span className="mt-3 flex items-center justify-between text-[12px] font-semibold" style={{ color: raw.accent }}>
                      {raw.stack.slice(0, 3).join(" · ")}
                      <ArrowUpRight size={15} className="transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}

function Certificate() {
  const c = useT().certs;
  const cert = { ...CERTIFICATES[0], ...c[CERTIFICATES[0].id] };
  const [open, setOpen] = useState(false);
  const close = useCallback(() => setOpen(false), []);
  return (
    <section aria-label={c.label} className="grid grid-cols-[1.15fr_1fr] items-center gap-9 bg-[#f1ece2] p-9 text-ink">
      <button type="button" onClick={() => setOpen(true)} aria-label={c.zoom(cert.title, cert.issuer)} className="group relative block bg-white p-3 shadow-[0_10px_24px_-10px_rgba(0,0,0,0.45)]">
        <img src={`/certificates/${cert.image}-640.webp`} width="640" height="452" alt={c.alt(cert.title, cert.issuer)} decoding="async" draggable={false} className="w-full" />
        <span className="absolute bottom-5 right-5 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper opacity-0 transition-opacity group-hover:opacity-100" aria-hidden="true">
          <Maximize2 size={16} />
        </span>
      </button>
      <div>
        <p className="font-hand text-[26px] leading-none text-[#5b47d6]">{c.label}</p>
        <p className="mt-3 inline-flex items-center gap-2 rounded-full bg-ink px-3 py-1 text-[12px] font-bold text-lime">
          <Award size={13} aria-hidden="true" /> {cert.issuer}
        </p>
        <h2 className="mt-3 text-[34px] font-black leading-none tracking-[-0.04em]">{cert.title}</h2>
        <p className="mt-1 text-[13px] font-semibold text-ink/55">{cert.date}</p>
        <p className="mt-3 text-[15px] leading-relaxed text-ink/80">{cert.desc}</p>
        <p className="mt-4 flex items-end gap-3 border-y border-ink/15 py-3">
          <span className="text-[48px] font-black leading-none tracking-[-0.05em] text-[#5b47d6]">{cert.score}</span>
          <span className="pb-1 text-[13px] font-semibold text-ink/55">{cert.scoreLabel}</span>
        </p>
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {cert.tags.map((tag) => (
            <li key={tag} className="rounded-full border border-ink/20 px-2.5 py-0.5 text-[12px] font-medium">
              {tag}
            </li>
          ))}
        </ul>
      </div>
      {open && createPortal(<Lightbox cert={cert} onClose={close} />, document.body)}
    </section>
  );
}

function ArcadeTitle() {
  const g = useT().game;
  return (
    <div className="flex h-[400px] flex-col items-center justify-center">
      <p className="text-[44px] leading-[1.15] text-lime [text-shadow:4px_4px_0_#5b3fd6]">
        {g.name[0]}
        <br />
        <span className="text-paper">{g.name[1]}</span>
      </p>
      <p className="mt-6 text-[11px] text-muted">{g.loading}</p>
    </div>
  );
}

// The game runs on the cabinet's own screen. Starting it makes the camera lean in until the screen fills
// the view; scrolling away pauses it and steps back.
function Arcade({ near, onStart }) {
  const g = useT().game;
  return (
    <section aria-label={g.label} className="studio-arcade font-pixel">
      <p className="mb-2 flex items-center justify-between px-1 text-[10px] text-muted">
        <span>{g.label}</span>
        <span className="text-iris">{g.hint}</span>
      </p>
      {near ? (
        <Suspense fallback={<ArcadeTitle />}>
          <PlatformGame bare onStart={onStart} />
        </Suspense>
      ) : (
        <ArcadeTitle />
      )}
    </section>
  );
}

function DraftingPaper() {
  const t = useT().contact;
  return (
    <section aria-label={t.label} className="bg-paper p-10 text-ink">
      <p className="font-hand text-[28px] leading-none text-[#5b47d6]">{t.label}</p>
      <h2 className="mt-2 text-[44px] font-black leading-[0.95] tracking-[-0.04em]">{t.title}</h2>
      <p className="mt-3 text-[16px] leading-relaxed text-ink/70">{t.intro}</p>
      <ul className="mt-5 grid grid-cols-2 gap-2">
        {SOCIAL_LINKS.map(({ href, label, value, Icon }) => (
          <li key={label}>
            <a href={href} {...external(href)} className="group flex items-center gap-3 rounded-xl border border-ink/15 px-3 py-2.5 transition-colors hover:border-ink">
              <Icon size={16} className="shrink-0 text-ink/60" aria-hidden="true" />
              <span className="min-w-0">
                <span className="block text-[11px] font-semibold text-ink/50">{label}</span>
                <span className="block truncate text-[14px] font-semibold">{value}</span>
              </span>
              <ArrowUpRight size={15} className="ml-auto shrink-0 text-ink/40 group-hover:text-ink" aria-hidden="true" />
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-6 border-t border-ink/15 pt-6">
        <ContactForm />
      </div>
    </section>
  );
}

function Television({ active }) {
  const t = useT().chat;
  const [opened, setOpened] = useState(false);
  const load = active || opened;
  return (
    <section aria-label={t.label} className="bg-[#0e0d12] p-8">
      <div className="mb-5 flex items-end justify-between gap-6">
        <div>
          <p className="font-hand text-[26px] leading-none text-lime">{t.label}</p>
          <h2 className="mt-1 text-[36px] font-black tracking-[-0.04em] text-paper">{t.title}</h2>
        </div>
        <p className="max-w-[360px] text-right text-[14px] leading-relaxed text-muted">{t.intro}</p>
      </div>
      {load ? (
        <Suspense fallback={<div className="h-[30rem]" />}>
          <GlobalChat />
        </Suspense>
      ) : (
        <div className="flex h-[30rem] flex-col items-center justify-center gap-4 rounded-[22px] border border-line text-center">
          <MessageCircle size={28} className="text-iris" aria-hidden="true" />
          <p className="max-w-xs text-sm text-muted">{t.lazy}</p>
          <button type="button" onClick={() => setOpened(true)} className="rounded-full border border-line px-5 py-2.5 text-sm font-bold text-paper hover:border-paper">
            {t.openNow}
          </button>
        </div>
      )}
    </section>
  );
}

function Sign({ go }) {
  const t = useT().footer;
  const links = [
    { href: SOCIALS.github, label: "GitHub", value: "max-codevs369" },
    { href: SOCIALS.linkedin, label: "LinkedIn", value: "Gani Gustio" },
    { href: SOCIALS.instagram, label: "Instagram", value: "@ganzeventeen" },
    { href: `mailto:${SOCIALS.email}`, label: "Email", value: t.sendMsg },
  ];
  return (
    <footer className="studio-sign text-center">
      <p className="studio-neon studio-neon--lime text-[86px]">{t.big}</p>
      <p className="mt-6 font-hand text-[30px] text-lime">{t.idea}</p>
      <a href={`mailto:${SOCIALS.email}`} className="mt-1 inline-flex items-center gap-2 text-[38px] font-black tracking-[-0.03em] text-paper hover:text-iris">
        {SOCIALS.email} <ArrowUpRight size={34} aria-hidden="true" />
      </a>
      <ul className="mx-auto mt-7 grid max-w-[860px] grid-cols-4 gap-3">
        {links.map(({ href, label, value }) => (
          <li key={label}>
            <a href={href} {...external(href)} className="flex flex-col rounded-2xl border border-paper/20 bg-ink/50 px-4 py-3 text-left transition-colors hover:border-iris">
              <span className="text-[15px] font-bold text-paper">{label}</span>
              <span className="truncate text-[12px] text-muted">{value}</span>
            </a>
          </li>
        ))}
      </ul>
      <div className="mt-7 flex items-center justify-between gap-6 rounded-2xl bg-ink/50 px-6 py-4">
        <VisitCounter />
        <p className="text-[13px] text-muted">© 2026 Gani Gustio. {t.made}</p>
        <button type="button" onClick={() => go("home")} className="inline-flex items-center gap-2 rounded-full border border-paper/20 py-1.5 pl-4 pr-1.5 text-[14px] font-semibold text-paper hover:border-paper">
          {t.top}
          <span className="flex h-8 w-8 items-center justify-center rounded-full bg-paper text-ink">
            <ArrowUp size={15} aria-hidden="true" />
          </span>
        </button>
      </div>
    </footer>
  );
}

export function Studio({ world, onOpen }) {
  const { hosts, go } = world;
  // The furthest stop reached: the chat loads once the visitor gets close to it, then stays.
  const [reached, setReached] = useState(0);

  useEffect(() => {
    const on = (e) => setReached((r) => Math.max(r, e.detail.index));
    addEventListener("studio:station", on);
    return () => removeEventListener("studio:station", on);
  }, []);

  // Tell the engine the panels are filled, so it can measure them and lift the loading screen.
  useEffect(() => {
    const id = requestAnimationFrame(() => world.ready());
    return () => cancelAnimationFrame(id);
  }, [world]);

  return (
    <>
      {createPortal(<Billboard go={go} />, hosts.home)}
      {createPortal(<Pinboard />, hosts.about)}
      {createPortal(<Neon />, hosts.divider)}
      {createPortal(<Whiteboard />, hosts.skills)}
      {createPortal(<Monitor onOpen={onOpen} />, hosts.projects)}
      {createPortal(<Certificate />, hosts.certificates)}
      {createPortal(<Arcade near={reached >= 4} onStart={world.focusGame} />, hosts.game)}
      {createPortal(<DraftingPaper />, hosts.contact)}
      {createPortal(<Television active={reached >= 7} />, hosts.chat)}
      {createPortal(<Sign go={go} />, hosts.footer)}
    </>
  );
}
