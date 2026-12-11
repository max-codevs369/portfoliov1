import { lazy, memo, Suspense, useCallback, useEffect, useRef, useState } from "react";
import { NAV_ITEMS } from "./data/content";
import { useScrollSpy } from "./hooks/useScrollSpy";
import { Navbar } from "./components/Navbar";
import { Hero } from "./components/Hero";
import { TechMarquee } from "./components/TechMarquee";
import { markReady } from "./lib/ready";
import { scrollToSection } from "./lib/scrollTo";
import { visits } from "./lib/visits";
import { useT } from "./i18n";

const ENGAGE = ["scroll", "wheel", "pointermove", "pointerdown", "touchstart", "keydown"];

const near = (id) =>
  new Promise((resolve) => {
    const el = typeof document !== "undefined" && document.getElementById(id);
    if (!el || typeof IntersectionObserver === "undefined") return resolve();
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return;
        io.disconnect();
        resolve();
      },
      { rootMargin: "100% 0px" },
    );
    io.observe(el);
  });

const pick = (load, name, id) => lazy(() => near(id).then(load).then((m) => ({ default: m[name] })));
const loadFooter = () => import("./components/Footer");
let modalChunk;
let ReadyModal = null;
const loadModal = () =>
  (modalChunk ??= import("./components/ProjectModal").then((m) => {
    ReadyModal = m.ProjectModal;
    return m;
  }));
const LazyModal = lazy(() => loadModal().then((m) => ({ default: m.ProjectModal })));
const About = pick(() => import("./components/About"), "About", "about");
const Skills = pick(() => import("./components/Skills"), "Skills", "skills");
const Projects = pick(() => Promise.all([import("./components/Projects"), loadModal()]).then(([m]) => m), "Projects", "projects");
const Certificates = pick(() => import("./components/Certificates"), "Certificates", "certificates");
const PlatformGame = pick(() => import("./components/PlatformGame"), "PlatformGame", "game");
const Contact = pick(() => import("./components/Contact"), "Contact", "contact");
const ChatSection = pick(() => import("./components/ChatSection"), "ChatSection", "chat");
const BigText = pick(loadFooter, "BigText", "skills");
const Footer = pick(loadFooter, "Footer", "chat");

function Mark({ sel }) {
  useEffect(() => markReady(sel), [sel]);
  return null;
}

function Part({ sel, children }) {
  return (
    <Suspense fallback={null}>
      {children}
      <Mark sel={sel} />
    </Suspense>
  );
}

const Sections = memo(function Sections({ onNavigate, onOpen }) {
  const t = useT();
  return (
    <>
      <main id="main">
        <Hero onNavigate={onNavigate} />
        <TechMarquee />
        <Part sel="#about">
          <About />
        </Part>
        <Part sel="#divider">
          <BigText star id="divider">{t.divider}</BigText>
        </Part>
        <Part sel="#skills">
          <Skills />
        </Part>
        <Part sel="#projects">
          <Projects onOpen={onOpen} />
        </Part>
        <Part sel="#certificates">
          <Certificates />
        </Part>
        <Part sel="#game">
          <PlatformGame />
        </Part>
        <Part sel="#contact">
          <Contact />
        </Part>
        <Part sel="#chat">
          <ChatSection />
        </Part>
      </main>
      <Part sel="footer">
        <Footer />
      </Part>
    </>
  );
});

export default function App() {
  const t = useT();
  const spyActive = useScrollSpy(NAV_ITEMS);
  const [manualActive, setManualActive] = useState(null);
  const manualTimeout = useRef(null);
  const active = manualActive ?? spyActive;
  const [selected, setSelected] = useState(null);
  const [modal, setModal] = useState(false);
  const open = useCallback((project) => {
    setModal((kind) => kind || (ReadyModal ? "ready" : "lazy"));
    setSelected(project);
  }, []);

  const goTo = useCallback((id) => {
    setManualActive(id);
    clearTimeout(manualTimeout.current);
    history.replaceState(null, "", id === "home" ? location.pathname : `#${id}`);
    scrollToSection(id, {
      onDone: () => {
        manualTimeout.current = setTimeout(() => setManualActive(null), 150);
      },
    });
  }, []);

  useEffect(() => {
    const onClick = (e) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
      const a = e.target.closest?.('a[href^="#"]');
      const id = a?.getAttribute("href").slice(1);
      if (!id || id === "main" || (id !== "home" && !document.getElementById(id))) return;
      e.preventDefault();
      goTo(id);
    };
    document.addEventListener("click", onClick);
    const id = decodeURIComponent(location.hash.slice(1));
    if (id && id !== "main" && document.getElementById(id)) scrollToSection(id, { focus: false });
    const count = () => {
      ENGAGE.forEach((type) => removeEventListener(type, count));
      visits();
    };
    ENGAGE.forEach((type) => addEventListener(type, count, { passive: true, once: true }));
    return () => {
      document.removeEventListener("click", onClick);
      ENGAGE.forEach((type) => removeEventListener(type, count));
    };
  }, [goTo]);

  const close = useCallback(() => setSelected(null), []);

  useEffect(() => {
    let stop = () => {};
    let cancelled = false;
    let started = false;
    const io = new IntersectionObserver((entries) => {
      io.disconnect();
      if (entries.some((e) => e.isIntersecting)) go();
    });
    const release = () => {
      ENGAGE.forEach((type) => removeEventListener(type, go));
      io.disconnect();
    };
    function go() {
      if (started) return;
      started = true;
      release();
      import("./lib/motion").then(({ initMotion }) => {
        if (!cancelled) stop = initMotion();
      });
    }
    ENGAGE.forEach((type) => addEventListener(type, go, { passive: true, once: true }));
    document.querySelectorAll("[data-reveal], [data-stagger]").forEach((el) => io.observe(el));
    if (scrollY > 0) go();
    return () => {
      cancelled = true;
      release();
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
        {t.skip}
      </a>
      <div className="grain pointer-events-none fixed inset-0 z-[55]" aria-hidden="true" />
      <Navbar active={active} onNavigate={goTo} />
      <Sections onNavigate={goTo} onOpen={open} />
      {modal &&
        (modal === "ready" ? (
          <ReadyModal project={selected} onClose={close} />
        ) : (
          <Suspense fallback={null}>
            <LazyModal project={selected} onClose={close} />
          </Suspense>
        ))}
    </>
  );
}
