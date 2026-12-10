import { createContext, useContext } from "react";

export const LANGS = [
  { code: "id", html: "id", label: "Bahasa Indonesia", short: "ID", path: "/", og: "id_ID" },
  { code: "en", html: "en", label: "English", short: "EN", path: "/en/", og: "en_US" },
  { code: "es", html: "es", label: "Español", short: "ES", path: "/es/", og: "es_ES" },
  { code: "fr", html: "fr", label: "Français", short: "FR", path: "/fr/", og: "fr_FR" },
  { code: "de", html: "de", label: "Deutsch", short: "DE", path: "/de/", og: "de_DE" },
  { code: "ja", html: "ja", label: "日本語", short: "JA", path: "/ja/", og: "ja_JP" },
  { code: "zh", html: "zh-Hans", label: "简体中文", short: "中文", path: "/zh/", og: "zh_CN" },
];

export const LOADERS = {
  id: () => import("./lang-id.js"),
  en: () => import("./lang-en.js"),
  es: () => import("./lang-es.js"),
  fr: () => import("./lang-fr.js"),
  de: () => import("./lang-de.js"),
  ja: () => import("./lang-ja.js"),
  zh: () => import("./lang-zh.js"),
};

export const langFromHtml = (value = "id") => {
  const code = value.toLowerCase().split("-")[0];
  return LOADERS[code] ? code : "id";
};

export const loadDict = (code) => LOADERS[code]().then((m) => m.default);

export const I18n = createContext(null);
export const useT = () => useContext(I18n);

export const rememberLang = (code) => {
  document.cookie = `lang=${code}; path=/; max-age=31536000; samesite=lax`;
};
