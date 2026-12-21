/**
 * Server entry, used only at build time by scripts/prerender.mjs to render
 * every page to static HTML. The browser then hydrates that HTML.
 */
import { StrictMode } from "react";
import { prerender } from "react-dom/static";
import { StaticRouter } from "react-router";

import { App } from "./App";

export { LANGS, PAGE_PATHS, headTags, llmsTxt, notFoundMeta, pageMeta, robots, sitemap } from "./lib/meta";
export { pathFor } from "./lib/i18n";

/** Render the app at `url` to HTML, waiting for lazily loaded pages. */
export async function render(url: string): Promise<string> {
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
  );

  return new Response(prelude).text();
}
