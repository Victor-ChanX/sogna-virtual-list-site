# sogna-virtual-list-site

Bilingual (English / 中文) documentation site and live demos for
[`sogna-virtual-list`](https://github.com/Victor-ChanX/sogna-virtual-list).

Built with Next.js (App Router) and exported as a fully static site, so it can
be hosted on GitHub Pages, Vercel, S3, or any static file server.

## Structure

Each language is its own statically generated page with its own root layout, so
the exported HTML is fully translated and carries the right `<html lang>` —
no client-side swapping, which keeps both languages indexable.

```
app/
├── (en)/layout.tsx   → <html lang="en">
├── (en)/page.tsx     → /
├── (zh)/layout.tsx   → <html lang="zh-CN">
├── (zh)/zh/page.tsx  → /zh/
└── not-found.tsx     → 404 (carries its own html shell)

components/
├── DocsPage.tsx      → all documentation content, both languages
├── Demos.tsx         → live demos (client component)
└── CodeBlock.tsx     → copy-to-clipboard code blocks

lib/i18n.ts           → Lang type + t(lang, en, zh) helper
```

## Develop

```bash
npm install
npm run dev        # http://localhost:5184
```

```bash
npm run build      # static export into out/
npm run typecheck
```

## Library dependency

While `sogna-virtual-list` 0.2.0 is unpublished, this site links the sibling
checkout so the demos exercise the current source:

```json
"sogna-virtual-list": "file:../sogna-virtual-list"
```

That requires `../sogna-virtual-list` to exist and to have been built
(`npm run build` there). Once 0.2.0 is on npm, switch to the published package
so the site builds standalone on any CI:

```bash
npm install sogna-virtual-list@^0.2.0
```

The `react`/`react-dom` aliases in `next.config.mjs` exist only to keep the
linked package from pulling in a second React copy; they can stay either way.

## Deploy

`npm run build` writes a static site to `out/`. For GitHub Pages, publish that
directory (the config already uses `trailingSlash: true` so `/zh/` resolves to
`/zh/index.html`).
