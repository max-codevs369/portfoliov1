import { readFileSync, readdirSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const ssr = join(root, "dist-ssr");

const { render, spriteMarkup } = await import(pathToFileURL(join(ssr, "entry-server.js")).href);
const appHtml = await render();

let html = readFileSync(join(dist, "index.html"), "utf8");

html = html.replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/, (_, href) => {
  return `<style>${readFileSync(join(dist, href), "utf8")}</style>`;
});

const sora = readdirSync(join(dist, "assets")).find((f) => /^sora-latin-wght-normal-.*\.woff2$/.test(f));
if (sora) {
  html = html.replace("</title>", `</title>\n    <link rel="preload" href="/assets/${sora}" as="font" type="font/woff2" crossorigin>`);
}

const manifest = JSON.parse(readFileSync(join(dist, ".vite", "manifest.json"), "utf8"));
const entry = Object.values(manifest).find((m) => m.isEntry);
const skip = /GlobalChat|motion|icons\.sprite/;
const files = new Set();
const collect = (key) => {
  const m = manifest[key];
  if (!m || m.isEntry || skip.test(m.file) || files.has(m.file) || html.includes(`/${m.file}`)) return;
  files.add(m.file);
  (m.imports || []).forEach(collect);
};
(entry.dynamicImports || []).forEach(collect);
const preloads = [...files].map((f) => `<link rel="modulepreload" crossorigin href="/${f}">`).join("");
html = html.replace("</head>", `${preloads}</head>`);

html = html.replace('<div id="root"></div>', `${spriteMarkup()}<div id="root">${appHtml}</div>`);
writeFileSync(join(dist, "index.html"), html);
rmSync(ssr, { recursive: true, force: true });
rmSync(join(dist, ".vite"), { recursive: true, force: true });
console.log(`prerendered index.html: ${Math.round(html.length / 1024)} KB`);
