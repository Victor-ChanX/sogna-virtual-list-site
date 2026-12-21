# sogna-virtual-list-site

The bilingual (English / 中文) demo site for
[`sogna-virtual-list`](https://github.com/Victor-ChanX/sogna-virtual-list).

It shows the library working rather than documenting it: the API reference is
the library's README, and the site links there instead of keeping a second
copy that drifts.

- **Hero:** a live chat thread. A highlighter marks the message the reader is
  looking at, and a log records what the list did — streaming a reply,
  loading older messages, trimming — with the measured movement of that
  message in pixels. Movement is sampled every animation frame, ignoring
  frames where the reader is scrolling or pinned to the bottom.
- **Scenarios:** a short bottom-up conversation, sticky day separators, a list
  inside a scrolling panel (`customScrollParent`), and a smooth jump across a
  thousand messages that stops when the reader takes over.

Built with Next.js (App Router) as a fully static export.

## Structure

Each language is its own statically generated page with its own root layout,
so the exported HTML is fully translated and carries the right `<html lang>`.

```
app/
├── (en)/layout.tsx, page.tsx    → /
├── (zh)/layout.tsx, zh/page.tsx → /zh/
├── not-found.tsx                → 404 (carries its own html shell)
└── globals.css

components/
├── HomePage.tsx    → the page: hero, scenarios, "is it right for you"
├── HeroChat.tsx    → the hero demo, highlighter and log
├── Scenarios.tsx   → the four smaller demos
├── Bubble.tsx      → one chat message
└── CodeBlock.tsx   → code with a copy button

lib/
├── conversation.ts → the demo conversation (EN / 中文) and the streamed reply
├── i18n.ts         → t(lang, en, zh), links, the deploy base path
└── fonts.ts        → Schibsted Grotesk (Latin); Chinese uses the system font
```

## Develop

```bash
npm install
npm run dev        # http://localhost:5184
npm run typecheck
npm run build      # static export into out/
```

The library comes from npm (`sogna-virtual-list@^0.4.1`), so the site builds
on its own. To try unreleased library changes, run `npm pack` in the library
and install the tarball here temporarily.

## Deploy

`.github/workflows/deploy.yml` builds the site and publishes it to GitHub Pages
on every push to `master`. Pages serves a project site under
`/<repository>/`; the workflow passes that prefix to the build as
`NEXT_PUBLIC_BASE_PATH`. To reproduce the deployed build locally:

```bash
NEXT_PUBLIC_BASE_PATH=/sogna-virtual-list-site npm run build
```

One-time setup in the repository: **Settings → Pages → Source: GitHub
Actions**.
