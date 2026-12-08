import * as icons from "./icons.js";

const LIGHT = new Set(["siNextdotjs", "siPrisma", "siGithub"]);

export const ICON_NAMES = {
  JavaScript: "siJavascript", TypeScript: "siTypescript", React: "siReact", "Next.js": "siNextdotjs",
  "Node.js": "siNodedotjs", Laravel: "siLaravel", Livewire: "siLivewire", PHP: "siPhp", Go: "siGo",
  Flask: "siFlask", Dart: "siDart", "C++": "siCplusplus", PostgreSQL: "siPostgresql", MySQL: "siMysql",
  Redis: "siRedis", Prisma: "siPrisma", "Tailwind CSS": "siTailwindcss", Bootstrap: "siBootstrap",
  Git: "siGit", GitHub: "siGithub", Docker: "siDocker", Nginx: "siNginx", Linux: "siLinux", Postman: "siPostman",
};

export const slug = (name) => `si-${name.toLowerCase().replace(/[^a-z0-9]/g, "")}`;

export function spriteMarkup() {
  const symbols = Object.entries(ICON_NAMES).map(([name, key]) => {
    const icon = icons[key];
    const fill = LIGHT.has(key) ? "#e4e4e7" : `#${icon.hex}`;
    return `<symbol id="${slug(name)}" viewBox="0 0 24 24"><path d="${icon.path}" fill="${fill}"/></symbol>`;
  });
  return `<svg width="0" height="0" style="position:absolute" aria-hidden="true" focusable="false">${symbols.join("")}</svg>`;
}
