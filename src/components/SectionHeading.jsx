export function SectionHeading({ index, label, title, children, align = "left" }) {
  return (
    <div className={`mb-12 ${align === "center" ? "text-center mx-auto max-w-2xl" : "max-w-2xl"}`}>
      <p className="font-mono text-sm text-sky-400 mb-3">
        <span className="text-zinc-400">{index} /</span> <span data-scramble>{label}</span>
      </p>
      <h2 data-reveal className="text-3xl sm:text-4xl lg:text-5xl font-semibold tracking-tight leading-[1.1]">
        {title}
      </h2>
      {children && (
        <p data-reveal className="mt-4 text-zinc-400 leading-relaxed">
          {children}
        </p>
      )}
    </div>
  );
}
