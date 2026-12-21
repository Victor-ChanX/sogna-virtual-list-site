# sogna-virtual-list-site

The bilingual (English / 中文) demo and documentation site for
[`sogna-virtual-list`](https://github.com/Victor-ChanX/sogna-virtual-list).

A classic documentation layout — app bar, navigation drawer, content — in the
style of the TanStack Virtual and react-window sites: every example page is a
title, a short explanation, a live example, and the code behind it.

## Design

- **Material Design 3** for color, shape and components. The color roles are
  generated with Google's `@material/material-color-utilities`
  (`SchemeTonalSpot`, seed `#4F6BED`), light and dark, in
  `src/styles/tokens.css`. Buttons, the segmented language switch, the
  navigation drawer and cards follow the M3 specs.
- **Apple Human Interface Guidelines** for type and touch: the platform's
  system font (SF Pro on Apple devices, Roboto on Android), the M3 type scale,
  and 44–48 px hit targets on touch screens.
- **One accent with a meaning:** tertiary container marks the message the
  reader is looking at in the chat examples; nothing else uses it.

## What is on it

| Page | Shows |
| --- | --- |
| Introduction | A live chat: stream a reply, load history, trim. A log measures, every frame, how far the reader's place moved. |
| API reference | The README from the installed npm package, rendered at build time, with an "On this page" rail. |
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
├── main.tsx, App.tsx   → router, app bar, navigation drawer, pager
├── content.tsx         → every page: sections, titles, text, code
├── ApiPage.tsx         → README → HTML (marked + sugar-high), loaded on demand
├── components/         → ChatDemo, the other demos, Example frame, CodeBlock
├── lib/                → conversation data, i18n helpers, library version
└── styles/             → tokens.css (M3 roles), app.css
```

## Deploy

The build is a static single-page app in `dist/`. Every route is rendered on
the client, so the host has to serve `index.html` for unknown paths.
Cloudflare Pages does this automatically when the build contains no
`404.html`:

- Build command: `npm run build`
- Output directory: `dist`
- Environment variable: `NODE_VERSION=22`
