import { mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const SITE = "https://ganigustio.vercel.app";
const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const ssr = join(root, "dist-ssr");

const { render, languages } = await import(pathToFileURL(join(ssr, "entry-server.js")).href);
const LANGS = await languages();
const assets = readdirSync(join(dist, "assets"));
const esc = (s) => s.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");

let template = readFileSync(join(dist, "index.html"), "utf8");
template = template.replace(/<link rel="stylesheet"[^>]*href="(\/assets\/[^"]+\.css)"[^>]*>/, (_, href) => `<style>${readFileSync(join(dist, href), "utf8")}</style>`);

const BUILT = new Date().toISOString();
const PERSON = `${SITE}/#person`;
const graph = (lang, meta, url) => ({
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebSite",
      "@id": `${SITE}/#website`,
      url: `${SITE}/`,
      name: "Gani Gustio",
      alternateName: ["Gani Gustio Portfolio", "ganigustio"],
      inLanguage: LANGS.map((l) => l.html),
      publisher: { "@id": PERSON },
    },
    {
      "@type": "ProfilePage",
      "@id": `${url}#page`,
      url,
      name: meta.title,
      description: meta.description,
      inLanguage: lang.html,
      isPartOf: { "@id": `${SITE}/#website` },
      mainEntity: { "@id": PERSON },
      primaryImageOfPage: `${SITE}/og.jpg`,
      dateModified: BUILT,
    },
    {
      "@type": "Person",
      "@id": PERSON,
      name: "Gani Gustio",
      givenName: "Gani",
      familyName: "Gustio",
      jobTitle: "Full Stack Developer",
      description: meta.description,
      url: `${SITE}/`,
      image: `${SITE}/profile/ganigustio-640.webp`,
      nationality: { "@type": "Country", name: "Indonesia" },
      affiliation: { "@type": "CollegeOrUniversity", name: "Politeknik Negeri Padang", url: "https://www.pnp.ac.id" },
      alumniOf: { "@type": "EducationalOrganization", name: "SMK Negeri 1 Lintau Buo" },
      knowsAbout: ["Full Stack Development", "Laravel", "PHP", "React", "JavaScript", "Go", "Express.js", "Node.js", "Next.js", "PostgreSQL", "MySQL", "Tailwind CSS"],
      sameAs: ["https://github.com/max-codevs369", "https://www.linkedin.com/in/gani-gustioa75a393b6", "https://instagram.com/ganzeventeen"],
    },
  ],
});
const json = (o) => JSON.stringify(o).replace(/</g, "\\u003c");

const alternates = [...LANGS.map((l) => `<link rel="alternate" hreflang="${l.html}" href="${SITE}${l.path}" />`), `<link rel="alternate" hreflang="x-default" href="${SITE}/" />`].join("");

for (const lang of LANGS) {
  const { html: appHtml, meta } = await render(lang.code);
  const url = `${SITE}${lang.path}`;
  const chunk = assets.find((f) => new RegExp(`^lang-${lang.code}-[\\w-]+\\.js$`).test(f));
  if (!chunk) throw new Error(`no dictionary chunk for ${lang.code}`);

  const html = template
    .replace(/<html lang="[^"]*">/, `<html lang="${lang.html}">`)
    .replace(/<title>[^<]*<\/title>/, `<title>${esc(meta.title)}</title>`)
    .replace(/<meta name="description" content="[^"]*" \/>/, `<meta name="description" content="${esc(meta.description)}" />`)
    .replace(/<link rel="canonical" href="[^"]*" \/>/, `<link rel="canonical" href="${url}" />${alternates}`)
    .replace(/<meta property="og:locale" content="[^"]*" \/>/, `<meta property="og:locale" content="${lang.og}" />`)
    .replace(/<meta property="og:title" content="[^"]*" \/>/, `<meta property="og:title" content="${esc(meta.title)}" />`)
    .replace(/<meta property="og:description" content="[^"]*" \/>/, `<meta property="og:description" content="${esc(meta.og)}" />`)
    .replace(/<meta property="og:url" content="[^"]*" \/>/, `<meta property="og:url" content="${url}" />`)
    .replace(/<meta property="og:image:alt" content="[^"]*" \/>/, `<meta property="og:image:alt" content="${esc(meta.title)}" />`)
    .replace(/<meta name="twitter:title" content="[^"]*" \/>/, `<meta name="twitter:title" content="${esc(meta.title)}" />`)
    .replace(/<meta name="twitter:description" content="[^"]*" \/>/, `<meta name="twitter:description" content="${esc(meta.og)}" />`)
    .replace(/<script type="application\/ld\+json">[^<]*<\/script>/, () => `<script type="application/ld+json">${json(graph(lang, meta, url))}</script>`)
    .replace("</head>", `<link rel="modulepreload" crossorigin href="/assets/${chunk}" /></head>`)
    .replace('<div id="root"></div>', `<div id="root">${appHtml}</div>`);

  const dir = lang.code === "id" ? dist : join(dist, lang.code);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
  console.log(`prerendered ${lang.path}: ${Math.round(html.length / 1024)} KB`);
}

const links = LANGS.map((l) => `<xhtml:link rel="alternate" hreflang="${l.html}" href="${SITE}${l.path}"/>`).join("");
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">
${LANGS.map((l) => `<url><loc>${SITE}${l.path}</loc><lastmod>${BUILT.slice(0, 10)}</lastmod><changefreq>weekly</changefreq><priority>${l.code === "id" ? "1.0" : "0.8"}</priority>${links}<xhtml:link rel="alternate" hreflang="x-default" href="${SITE}/"/></url>`).join("\n")}
</urlset>
`;
writeFileSync(join(dist, "sitemap.xml"), sitemap);

rmSync(ssr, { recursive: true, force: true });
rmSync(join(dist, ".vite"), { recursive: true, force: true });
