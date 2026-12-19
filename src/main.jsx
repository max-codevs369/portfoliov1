import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { I18n, langFromHtml, loadDict } from "./i18n";

// The rooftop studio: start fetching the 3D engine and its panels now, side by side, instead of after the
// app has hydrated (App imports the same modules, so it gets these very requests).
if (document.documentElement.classList.contains("studio")) {
  import("./world");
  import("./components/Studio");
}

const root = document.getElementById("root");
const dev = import.meta.env.DEV && new URLSearchParams(location.search).get("lang");
const code = langFromHtml(dev || document.documentElement.lang);

loadDict(code).then((dict) => {
  const app = (
    <StrictMode>
      <I18n.Provider value={dict}>
        <App />
      </I18n.Provider>
    </StrictMode>
  );
  if (root.hasChildNodes()) hydrateRoot(root, app);
  else createRoot(root).render(app);
});
