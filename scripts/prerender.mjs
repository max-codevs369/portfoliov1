import { readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const ssr = join(root, "dist-ssr");

const { render } = await import(pathToFileURL(join(ssr, "entry-server.js")).href);
const appHtml = await render();

let html = readFileSync(join(dist, "index.html"), "utf8");

html = html.replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/, (_, href) => {
  return `<style>${readFileSync(join(dist, href), "utf8")}</style>`;
});

html = html.replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);
writeFileSync(join(dist, "index.html"), html);
rmSync(ssr, { recursive: true, force: true });
rmSync(join(dist, ".vite"), { recursive: true, force: true });
console.log(`prerendered index.html: ${Math.round(html.length / 1024)} KB`);
