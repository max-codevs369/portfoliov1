import { lazy, Suspense, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { NAV_ITEMS } from "./data/content";
import { useScrollSpy } from "./hooks/useScrollSpy";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { TechMarquee } from "./components/TechMarquee";
import { ProjectModal } from "./components/ProjectModal";
import { allHydrated, markHydrated } from "./lib/hydrated";

const pick = (load, name) => lazy(() => load().then((m) => ({ default: m[name] })));
const loadFooter = () => import("./components/Footer");
const About = pick(() => import("./components/About"), "About");
const Skills = pick(() => import("./components/Skills"), "Skills");
const Projects = pick(() => import("./components/Projects"), "Projects");
const Certificates = pick(() => import("./components/Certificates"), "Certificates");
const PlatformGame = pick(() => import("./components/PlatformGame"), "PlatformGame");
const Contact = pick(() => import("./components/Contact"), "Contact");
const ChatSection = pick(() => import("./components/ChatSection"), "ChatSection");
const BigText = pick(loadFooter, "BigText");
const Footer = pick(loadFooter, "Footer");

function Mark({ id }) {
  useEffect(() => markHydrated(id), [id]);
  return null;
}

function Part({ id, children }) {
  return (
    <Suspense fallback={null}>
      {children}
      <Mark id={id} />
    </Suspense>
  );
}

export default function App() {
  const navIds = useMemo(() => NAV_ITEMS.map((n) => n.id), []);
  const spyActive = useScrollSpy(navIds);
  const [manualActive, setManualActive] = useState(null);
  const manualTimeout = useRef(null);
  const active = manualActive ?? spyActive;
  const [selected, setSelected] = useState(null);

  const goTo = useCallback((id) => {
    setManualActive(id);
    const reduce = matchMedia("(prefers-reduced-motion: reduce)").matches;
    document.getElementById(id)?.scrollIntoView({ behavior: reduce ? "auto" : "smooth" });
    history.replaceState(null, "", id === "home" ? location.pathname : `#${id}`);
    clearTimeout(manualTimeout.current);
    manualTimeout.current = setTimeout(() => setManualActive(null), 900);
  }, []);

  const close = useCallback(() => setSelected(null), []);

  useEffect(() => {
    let stop = () => {};
    let cancelled = false;
    allHydrated
      .then(() => import("./lib/motion"))
      .then(({ initMotion }) => {
        if (!cancelled) stop = initMotion();
      });
    return () => {
      cancelled = true;
      stop();
      clearTimeout(manualTimeout.current);
    };
  }, []);

  return (
    <>
      <a
        href="#main"
        className="sr-only z-[70] rounded-full bg-lime px-4 py-2 text-sm font-bold text-ink focus:not-sr-only focus:fixed focus:left-3 focus:top-3"
      >
        Lewati ke konten
      </a>
      <div className="grain pointer-events-none fixed inset-0 z-[55]" aria-hidden="true" />
      <Navbar active={active} onNavigate={goTo} />
      <main id="main">
        <Hero onNavigate={goTo} />
        <TechMarquee />
        <Part id="about">
          <About />
        </Part>
        <Part id="divider">
          <BigText>DARI DATABASE SAMPAI LAYAR ✱</BigText>
        </Part>
        <Part id="skills">
          <Skills />
        </Part>
        <Part id="projects">
          <Projects onOpen={setSelected} />
        </Part>
        <Part id="certificates">
          <Certificates />
        </Part>
        <Part id="game">
          <PlatformGame />
        </Part>
        <Part id="contact">
          <Contact />
        </Part>
        <Part id="chat">
          <ChatSection />
        </Part>
      </main>
      <Part id="footer">
        <Footer />
      </Part>
      <ProjectModal project={selected} onClose={close} />
    </>
  );
}
