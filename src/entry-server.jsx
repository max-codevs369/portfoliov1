import { StrictMode } from "react";
import { prerenderToNodeStream } from "react-dom/static";
import App from "./App.jsx";
export { spriteMarkup } from "./data/icons.sprite.js";

export async function render() {
  const { prelude } = await prerenderToNodeStream(
    <StrictMode>
      <App />
    </StrictMode>,
    { progressiveChunkSize: Infinity },
  );
  let html = "";
  for await (const chunk of prelude) html += chunk;
  return html;
}
