import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import App from "./App.jsx";
import { I18n, LANGS, loadDict } from "./i18n";

export async function languages() {
  return LANGS;
}

export async function render(code) {
  const dict = await loadDict(code);
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <I18n.Provider value={dict}>
        <App />
      </I18n.Provider>
    </StrictMode>,
    { progressiveChunkSize: Infinity },
  );
  let html = "";
  for await (const chunk of prelude) html += chunk;
  return { html, meta: dict.meta };
}
