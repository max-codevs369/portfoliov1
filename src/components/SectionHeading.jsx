export function SectionHeading({ label, title, children, className = "" }) {
  return (
    <div data-speed="0.35" className={`mb-14 max-w-3xl ${className}`}>
      <p data-reveal className="mb-4 inline-flex items-center gap-2 text-sm font-semibold text-iris">
        <span className="h-1.5 w-1.5 rounded-full bg-iris" />
        {label}
      </p>
      <h2 data-reveal className="text-[clamp(2.4rem,6vw,4.5rem)] font-black leading-[0.95] tracking-[-0.045em]">
        {title}
      </h2>
      {children && (
        <p data-reveal className="mt-5 max-w-xl text-lg leading-relaxed text-muted">
          {children}
        </p>
      )}
    </div>
  );
}
