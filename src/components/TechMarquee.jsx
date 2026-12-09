import { TECH_STACK } from "../data/content";

export function TechMarquee() {
  const names = TECH_STACK.map((t) => t.name);
  return (
    <div className="relative z-10 border-y border-line py-6 sm:py-8">
      <p className="sr-only">Teknologi yang saya pakai: {names.join(", ")}</p>
      <div data-band="1" className="marquee relative overflow-hidden [mask-image:linear-gradient(to_right,transparent,#000_8%,#000_92%,transparent)]">
        <div className="marquee-track flex w-max">
          {[0, 1].map((copy) => (
            <ul key={copy} className="flex shrink-0 items-center" aria-hidden="true">
              {names.map((t, i) => (
                <li key={t} className="flex items-center whitespace-nowrap text-3xl font-extrabold tracking-[-0.03em] sm:text-5xl">
                  <span className={`px-6 transition-colors duration-300 hover:text-lime sm:px-9 ${i % 3 === 1 ? "font-hand font-normal text-iris" : "text-paper"}`}>
                    {t}
                  </span>
                  <span className="h-2 w-2 rounded-full bg-line" />
                </li>
              ))}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
