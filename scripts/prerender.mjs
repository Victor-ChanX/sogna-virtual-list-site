// Runs after the client and server builds. Renders every page, in both
// languages, to its own index.html so that search engines and AI crawlers —
// most of which do not run JavaScript — get the full content, title,
// description and language links. Also writes 404.html, sitemap.xml,
// robots.txt, llms.txt and llms-full.txt.
import { mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";
import { fileURLToPath } from "node:url";

const dist = (path) => fileURLToPath(new URL(`../dist/${path}`, import.meta.url));
const server = await import(new URL("../dist-server/entry-server.js", import.meta.url).href);
const template = readFileSync(dist("index.html"), "utf8");

if (!template.includes("<!--app-html-->") || !template.includes("<!--app-head-->")) {
  throw new Error("dist/index.html has no <!--app-html--> / <!--app-head--> placeholders.");
}

function page(meta, appHtml, url) {
  return template
    .replace('<html lang="en">', `<html lang="${meta.lang === "zh" ? "zh-CN" : "en"}">`)
    .replace("<!--app-head-->", server.headTags(meta))
    .replace('<div id="root"><!--app-html--></div>', `<div id="root"${url ? ` data-path="${url}"` : ""}>${appHtml}</div>`);
}

function write(path, content) {
  mkdirSync(dirname(dist(path)), { recursive: true });
  writeFileSync(dist(path), content);
}

let pages = 0;

for (const path of server.PAGE_PATHS) {
  for (const lang of server.LANGS) {
    const url = server.pathFor(lang, path);
    const meta = server.pageMeta(lang, path);
    const html = await server.render(url);

    if (/<script(?![^>]*\b(src|type="application\/ld\+json")\b)/.test(html) || html.includes('<template id="B:')) {
      throw new Error(`${url} has an inline script or a hidden boundary; the content security policy in public/_headers would block it.`);
    }

    write(`${url.slice(1)}index.html`, page(meta, html, url));
    pages += 1;
  }
}

// Served for every unknown path; the client re-renders it for the real URL.
write("404.html", page(server.notFoundMeta("en"), await server.render("/404/")));

const today = new Date().toISOString().slice(0, 10);
write("sitemap.xml", server.sitemap(today));
write("robots.txt", server.robots());
write("llms.txt", server.llmsTxt());

// The full reference: the README that ships inside the installed package.
const readme = readFileSync(new URL("../node_modules/sogna-virtual-list/README.md", import.meta.url), "utf8");
write(
  "llms-full.txt",
  `# sogna-virtual-list — full documentation\n\n> This is the README of the installed npm package. The shorter index is ${server.pageMeta("en", "").url}llms.txt.\n\n${readme}`,
);

rmSync(fileURLToPath(new URL("../dist-server", import.meta.url)), { recursive: true, force: true });
console.log(`Prerendered ${pages} pages, 404.html, sitemap.xml, robots.txt, llms.txt and llms-full.txt.`);
