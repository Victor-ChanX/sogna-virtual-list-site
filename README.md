# sogna-virtual-list-site

The bilingual (English / 中文) demo and documentation site for
[`sogna-virtual-list`](https://github.com/Victor-ChanX/sogna-virtual-list).

Like tanstack.com, it has a home page and a documentation area. The home page
introduces the library and compares it with the alternatives. The documentation
uses a classic layout — app bar with Home / Docs / Examples / API tabs, a
navigation drawer, content — in the style of the TanStack Virtual and
react-window sites. Every example page is a title, a short explanation, a live
example, and the code behind it.

## Design

- **Material Design 3** for structure: color roles, the shape and type scales,
  filled / tonal / outlined / text buttons, a segmented language switch, and a
  navigation drawer that turns modal on narrow screens.
- **Apple Human Interface Guidelines** for type and touch: the platform's
  system font (SF Pro on Apple devices, Roboto on Android) and 44–48 px hit
  targets on touch screens.
- **Color: the "mint mambo" palette (薄荷曼波)** — the cool greens and blues
  of Nature-style figures — mapped onto the M3 roles below.

## Color

Each hue has one job:

- **Blue:** actions, links, and your own messages.
- **Mint green:** selection and grouping.
- **Aqua:** marks the message the reader is looking at, and is used for
  nothing else.

Surfaces are an ice-blue frame around near-white content, with mint-white
panels.

Palette swatches are used exactly as given wherever no text sits on them.
Where text does, a role may use a deeper tone of a swatch, so that every pair
meets WCAG AA (4.5:1). The tokens live in `src/styles/tokens.css`.

### Light

| Role | Value | From the palette | Text on it |
| --- | --- | --- | --- |
| primary | `#2D6E9E` | `#367DB0`, deepened: white on `#367DB0` is 4.45:1 | white, 5.47:1 |
| primary-container | `#DBF1FA` | `#DBF1FA` | `#04579B` |
| secondary | `#3D9F3C` | `#3D9F3C` | — (indicator dot only) |
| secondary-container | `#CEEFCC` | `#CEEFCC` | `#0E600F`, 6.24:1 |
| tertiary | `#3492B2` | `#3492B2` | — (marker edge only) |
| tertiary-container | `#ACEEFE` | `#ACEEFE` | `#04579B`, 5.78:1 |
| surface | `#FAFDFD` | — | `#13293D` |
| surface-container-low | `#F3FBF2` | `#F3FBF2` | `#3E5868`, 7.10:1 |
| surface-container (frame) | `#DFF3F8` | `#DFF3F8` | `#13293D`, 12.97:1 |
| surface-container-high (replies) | `#E9F7E5` | `#E9F7E5` | `#13293D`, 13.38:1 |
| surface-container-highest | `#D8E5F7` | `#D8E5F7` | `#3E5868`, 5.88:1 |
| outline-variant | `#BAD2E1` | `#BAD2E1` | — |

Code: keywords `#04579B`, strings `#0E600F`, types `#1F6E8A`, comments
`#52707D`. Each is at least 4.5:1 on the code background.

### Dark

| Role | Value | From the palette | Text on it |
| --- | --- | --- | --- |
| primary | `#72C2FF` | `#72C2FF` | `#04304F`, 7.06:1 |
| primary-container | `#04579B` | `#04579B` | `#D6F6FF`, 6.50:1 |
| secondary-container | `#1E5B3A` | deepened from `#21AD5D` | `#CEEFCC`, 6.45:1 |
| tertiary-container | `#0E4F63` | deepened from `#3492B2` | `#ACEEFE`, 7.08:1 |
| surface | `#0B1D24` | deep tone of `#04579B` | `#E3F2F5`, 15.04:1 |
| surface-container-high (replies) | `#18323C` | — | `#E3F2F5`, 11.72:1 |

Code: keywords `#72C2FF`, strings `#A1E7B8`, types `#6FC8CA`, comments
`#8AA6B0`.

## What is on it

| Page | Shows |
| --- | --- |
| Home (`/`) | Hero with a live chat; six feature cards that open their examples; a comparison table with react-virtuoso, Virtuoso Message List, TanStack Virtual, virtua and react-window; quick start; who it is and is not for. |
| Introduction (`/docs`) | A live chat: stream a reply, load history, trim. A log measures, every frame, how far the reader's place moved. |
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
├── main.tsx, App.tsx   → router, app bar and tabs, navigation drawer, pager
├── HomePage.tsx        → the home page, including the comparison table
├── content.tsx         → every documentation page: sections, titles, text, code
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
