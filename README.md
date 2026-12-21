# sogna-virtual-list-site

The bilingual (English / 中文) demo and documentation site for
[`sogna-virtual-list`](https://github.com/Victor-ChanX/sogna-virtual-list).

It has a home page and a documentation area.

## Design

The visual language follows [glot.com](https://www.glot.com/) and
[topographlab.com](https://topographlab.com/):

- **Neutral interface.** Paper (`#F5F7F6`), white panels, near-black ink
  (`#111417`), hairline borders and barely-there shadows. Primary actions are
  ink pills.
- **Large, tight type.** Geist (self-hosted, OFL) with negative tracking on
  display sizes; Chinese falls back to the system face (PingFang SC and
  others). Geist Mono for code and the window meta line.
- **Home page.**
  - A floating pill navigation and a centered hero, as on Glot.
  - One giant word per idea — Rewind, Group, Jump, Embed — beside the feature
    running, as Glot's "Talk" and "Duo".
  - Product UI shown in app windows, a dark demo band, two-column section
    heads and a scope panel, as on Topograph Lab.
- **Docs.** A plain sidebar whose active item is a white pill, with the same
  windows and code cards.
- **Touch.** 44 px targets on touch screens, as Apple's HIG asks.

## Color

The interface carries no color of its own. Color belongs to the content, as in
a Nature figure on a white page: the "mint mambo" palette (薄荷曼波) paints the
chat, and the dark demo band.

| Use | Light | Dark | From the palette |
| --- | --- | --- | --- |
| Replies | `#E9F7E5`, text `#13293D` | `#18323C`, text `#E3F2F5` | `#E9F7E5` |
| Your own messages | `#2D6E9E`, white text (5.5:1) | `#72C2FF`, text `#04304F` | `#367DB0` deepened; `#72C2FF` |
| The reader's place | `#ACEEFE`, edge `#3492B2` | `#0E4F63`, edge `#6FC8CA` | `#ACEEFE`, `#3492B2`, `#6FC8CA` |
| Pinned day | `#CEEFCC`, text `#0E600F` (6.2:1) | `#1E5B3A`, text `#CEEFCC` | `#CEEFCC`, `#0E600F` |
| Links, focus | `#04579B` | `#72C2FF` | `#04579B`, `#72C2FF` |
| Live indicator | `#3D9F3C` | `#53BD7D` | `#3D9F3C`, `#53BD7D` |
| Dark band | `#0B1D24` with `#3492B2` / `#21AD5D` glows | — | deep `#04579B`, `#3492B2`, `#21AD5D` |

Swatches are used as given where no text sits on them. Where text does, a
deeper tone keeps the pair at WCAG AA (4.5:1). Code is highlighted from the
same palette: keywords `#04579B`, strings `#0E600F`, types `#1F6E8A`.
Tokens live in `src/styles/tokens.css`.

## What is on it

| Page | Shows |
| --- | --- |
| Home (`/`) | Hero with a live chat; four giant-word scenes (Rewind, Group, Jump, Embed), each with its demo; a dark band with ten thousand messages; three steps; a comparison table with react-virtuoso, Virtuoso Message List, TanStack Virtual, virtua and react-window; what it is and is not for. |
| Introduction (`/docs`) | A live chat: stream a reply, load history, trim. A log measures, every frame, how far the reader's place moved. |
| API reference | The README from the installed npm package, rendered at build time, with an "On this page" rail. |
| How it compares (`/compare`) | When to use which library, a feature table, where this library is weaker and stronger (with measured engine cost), the method, and sources. Kept on the site so it never points at a file that is not on the library's `main` yet. |
| Chat behavior | Streaming replies, loading history, trimming old messages, short bottom-up conversations. |
| Layout | Day separators, scrolling with the page, a list inside a panel. |
| Navigation and scale | Jumping to a message, ten thousand messages. |

The API reference and the version chip read from
`node_modules/sogna-virtual-list`, so the site never describes a different
version from the one it runs.

## Develop

Requires Node.js 22.22 or newer.

```bash
npm install
npm run dev        # http://localhost:5184
npm run typecheck
npm run build      # static files in dist/
npm run preview    # serve dist/ at http://localhost:5185
```

```
src/
├── main.tsx, App.tsx   → router, floating navigation, sidebar, pager
├── entry-server.tsx    → renders a page to HTML, used only by the build
├── HomePage.tsx        → the home page
├── comparison.tsx      → the comparison tables, shared by the home and compare pages
├── content.tsx         → every documentation page: sections, titles, text, code
├── ApiPage.tsx         → README → HTML (marked + sugar-high), loaded on demand
├── components/         → ChatDemo, the other demos, Example frame, CodeBlock
├── lib/                → conversation data, i18n helpers, library version,
│                         site URL, per-page metadata (meta.ts)
└── styles/             → tokens.css (interface + palette), app.css
scripts/
├── prerender.mjs       → writes every page, 404.html, sitemap, robots, llms.txt
└── og-card.html, .mjs  → the share cards in public/og-en.png and og-zh.png
```

## Search engines and AI

Most crawlers, and nearly all AI crawlers, read HTML without running
JavaScript. So `npm run build` prerenders the site:

1. Vite builds the client into `dist/`.
2. Vite builds `src/entry-server.tsx` for Node.
3. `scripts/prerender.mjs` renders all 26 pages (13 pages, English and
   Chinese) to `dist/<path>/index.html`, then hydrates them in the browser.

Each page gets its own:

- `<html lang>`, title and description
- canonical URL, and `hreflang` links to its other language
- Open Graph and Twitter card tags, with the share card for its language

The home pages also carry schema.org `SoftwareSourceCode` data. The build
also writes:

| File | For |
| --- | --- |
| `sitemap.xml` | Every page, with its other-language version |
| `robots.txt` | Allows every crawler and points to the sitemap |
| `llms.txt` | A short index for AI assistants ([llmstxt.org](https://llmstxt.org/)) |
| `llms-full.txt` | The package README in one file |
| `404.html` | The not-found page, rendered in the browser for the real URL |

Page URLs end in a slash (`/docs/`), matching the files.

Absolute URLs use `https://sogna.dev`. If the site is published somewhere
else, set `VITE_SITE_URL` at build time, e.g.
`VITE_SITE_URL=https://example.pages.dev npm run build`.

## Deploy

The site is live at **https://sogna.dev**, served by Cloudflare as Workers
static assets (no Worker code runs). The configuration is `wrangler.jsonc`:

- `dist/` is uploaded as is: one HTML file per page.
- `/docs` redirects to `/docs/`; unknown paths get `404.html` with a 404
  status.
- `public/_headers` sets the security headers (HSTS, a content security
  policy, no framing) and caches the hashed files in `assets/` for a year.
- `sogna.dev` is the custom domain; the `workers.dev` address and preview
  URLs are off, so search engines see one copy of the site.

To deploy, with the Cloudflare CLI logged in (`npx wrangler@4 login`):

```bash
npm run deploy     # build, prerender, upload
```

To publish the site at another address, change `routes` in
`wrangler.jsonc` and set `VITE_SITE_URL` when building.
