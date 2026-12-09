const SECTIONS = ["about", "divider", "skills", "projects", "certificates", "game", "contact", "chat", "footer"];
const seen = new Set();
let release;

export const allHydrated = new Promise((resolve) => (release = resolve));

export function markHydrated(id) {
  seen.add(id);
  if (SECTIONS.every((s) => seen.has(s))) release();
}
