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

/**
 * Render the app at `url` to HTML, waiting for lazily loaded pages.
 *
 * React normally moves a large Suspense boundary's content (the API
 * reference) to the end of the HTML, hidden, with an inline script that
 * reveals it. Crawlers would see hidden content, and the content security
 * policy in public/_headers blocks inline scripts. An unlimited chunk size
 * keeps every boundary in place.
 */
export async function render(url: string): Promise<string> {
  const { prelude } = await prerender(
    <StrictMode>
      <StaticRouter location={url}>
        <App />
      </StaticRouter>
    </StrictMode>,
    { progressiveChunkSize: Number.POSITIVE_INFINITY },
  );

  return new Response(prelude).text();
}
