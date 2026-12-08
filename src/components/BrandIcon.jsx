const slug = (name) => `si-${name.toLowerCase().replace(/[^a-z0-9]/g, "")}`;

export function BrandIcon({ name, size = 20, className = "" }) {
  return (
    <svg width={size} height={size} className={className} aria-hidden="true" focusable="false">
      <use href={`#${slug(name)}`} />
    </svg>
  );
}
