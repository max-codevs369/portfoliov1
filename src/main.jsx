import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import "./index.css";
import App from "./App.jsx";
import { I18n, langFromHtml, loadDict } from "./i18n";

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
