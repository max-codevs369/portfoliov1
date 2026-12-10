import { next, rewrite } from "@vercel/functions/middleware";

const SUPPORTED = ["id", "en", "es", "fr", "de", "ja", "zh"];
const ALIAS = { ms: "id", in: "id", jv: "id", su: "id" };
const VARY = { headers: { Vary: "Accept-Language, Cookie" } };

export function pickLang(acceptLanguage, cookie) {
  const saved = /(?:^|;\s*)lang=([a-z]{2})/.exec(cookie || "")?.[1];
  if (saved && SUPPORTED.includes(saved)) return saved;
  if (!acceptLanguage) return "id";
  const tags = acceptLanguage
    .split(",")
    .map((part, i) => {
      const [tag, ...params] = part.trim().toLowerCase().split(";");
      const q = Number(params.find((p) => p.trim().startsWith("q="))?.split("=")[1] ?? 1);
      return { base: tag.split("-")[0], q: Number.isFinite(q) ? q : 0, i };
    })
    .filter((t) => t.base && t.base !== "*" && t.q > 0)
    .sort((a, b) => b.q - a.q || a.i - b.i);
  for (const { base } of tags) {
    const code = ALIAS[base] ?? base;
    if (SUPPORTED.includes(code)) return code;
  }
  return "en";
}

export default function middleware(request) {
  const code = pickLang(request.headers.get("accept-language"), request.headers.get("cookie"));
  if (code === "id") return next(VARY);
  return rewrite(new URL(`/${code}/index.html`, request.url), VARY);
}

export const config = { matcher: "/" };
