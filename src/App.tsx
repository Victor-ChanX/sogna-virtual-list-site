import { Suspense, lazy, useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router";

import { BrandMark, MenuIcon, OpenInNewIcon } from "./components/Icons";
import { HomePage } from "./HomePage";
import { PAGES, SECTIONS, pageByPath, type PageDef } from "./content";
import {
  CHANGELOG_URL,
  GITHUB_URL,
  NPM_URL,
  comparisonUrl,
  pathFor,
  pick,
  t,
  type Lang,
} from "./lib/i18n";
import { LIBRARY_VERSION } from "./lib/library";

// The API page carries the README and a markdown renderer; load it only there.
const ApiPage = lazy(() => import("./ApiPage").then((module) => ({ default: module.ApiPage })));

/** The page path without the language prefix or slashes. */
function currentPath(pathname: string, lang: Lang): string {
  const withoutLang = lang === "zh" ? pathname.replace(/^\/zh/, "") : pathname;

  return withoutLang.replace(/^\/+|\/+$/g, "");
}

/** The top-level destinations, shown as tabs in the app bar on wide screens. */
function PrimaryNav({ lang, path }: { lang: Lang; path: string }) {
  const tabs: { label: string; to: string; active: boolean }[] = [
    { label: t(lang, "Home", "首页"), to: "", active: path === "" },
    { label: t(lang, "Docs", "文档"), to: "docs", active: path === "docs" },
    { label: t(lang, "Examples", "示例"), to: "examples/streaming", active: path.startsWith("examples/") },
    { label: "API", to: "api", active: path === "api" },
  ];

  return (
    <nav className="primary-nav" aria-label={t(lang, "Main", "主导航")}>
      {tabs.map((tab) => (
        <Link key={tab.to} to={pathFor(lang, tab.to)} aria-current={tab.active ? "page" : undefined}>
          {tab.label}
        </Link>
      ))}
    </nav>
  );
}

function TopAppBar({ lang, path, onMenu }: { lang: Lang; path: string; onMenu: () => void }) {
  return (
    <header className="top-app-bar">
      <button type="button" className="icon-button nav-toggle" onClick={onMenu} aria-label={t(lang, "Open navigation", "打开导航")}>
        <MenuIcon />
      </button>
      <Link to={pathFor(lang, "")} className="brand" aria-label="sogna-virtual-list">
        <BrandMark />
        <span className="brand-name">sogna-virtual-list</span>
      </Link>
      <span className="version-chip" title={t(lang, "Version shown on this site", "本站展示的版本")}>
        v{LIBRARY_VERSION}
      </span>
      <PrimaryNav lang={lang} path={path} />
      <div className="app-bar-spacer" />
      <div className="app-bar-actions">
        <nav className="segmented" aria-label={t(lang, "Language", "语言")}>
          <Link to={pathFor("en", path)} aria-current={lang === "en" ? "true" : undefined} lang="en">
            English
          </Link>
          <Link to={pathFor("zh", path)} aria-current={lang === "zh" ? "true" : undefined} lang="zh-CN">
            中文
          </Link>
        </nav>
        <a className="btn btn-text" href={GITHUB_URL}>
          GitHub
        </a>
        <a className="btn btn-text" href={NPM_URL}>
          npm
        </a>
      </div>
    </header>
  );
}

function NavDrawer({
  lang,
  path,
  open,
  onNavigate,
  modalOnly = false,
}: {
  lang: Lang;
  path: string;
  open: boolean;
  onNavigate: () => void;
  /** On the home page the drawer is only a menu, never a sidebar. */
  modalOnly?: boolean;
}) {
  const external: [string, string][] = [
    [t(lang, "How it compares", "与其他方案对比"), comparisonUrl(lang)],
    [t(lang, "Changelog", "更新日志"), CHANGELOG_URL],
  ];

  return (
    <nav
      className={modalOnly ? "nav-drawer modal-only" : "nav-drawer"}
      data-open={open}
      aria-label={t(lang, "Documentation", "文档")}
    >
      <div className="nav-section">
        <Link
          to={pathFor(lang, "")}
          className="nav-item"
          aria-current={path === "" ? "page" : undefined}
          onClick={onNavigate}
        >
          {t(lang, "Home", "首页")}
        </Link>
      </div>
      {SECTIONS.map((section) => (
        <div className="nav-section" key={section.id}>
          <h2 className="nav-headline">{pick(lang, section.title)}</h2>
          {PAGES.filter((page) => page.section === section.id).map((page) => (
            <Link
              key={page.path}
              to={pathFor(lang, page.path)}
              className="nav-item"
              aria-current={page.path === path ? "page" : undefined}
              onClick={onNavigate}
            >
              {pick(lang, page.title)}
            </Link>
          ))}
        </div>
      ))}
      <div className="nav-section">
        <h2 className="nav-headline">{t(lang, "More", "更多")}</h2>
        {external.map(([label, href]) => (
          <a key={href} href={href} className="nav-item">
            {label}
            <OpenInNewIcon className="external" />
          </a>
        ))}
      </div>
    </nav>
  );
}

function Pager({ lang, page }: { lang: Lang; page: PageDef }) {
  const index = PAGES.indexOf(page);
  const previous = PAGES[index - 1];
  const next = PAGES[index + 1];

  return (
    <nav className="pager" aria-label={t(lang, "Previous and next page", "上一页与下一页")}>
      {previous ? (
        <Link to={pathFor(lang, previous.path)}>
          <small>{t(lang, "Previous", "上一页")}</small>
          <span>{pick(lang, previous.title)}</span>
        </Link>
      ) : null}
      {next ? (
        <Link to={pathFor(lang, next.path)} className="pager-next">
          <small>{t(lang, "Next", "下一页")}</small>
          <span>{pick(lang, next.title)}</span>
        </Link>
      ) : null}
    </nav>
  );
}

function sectionTitle(lang: Lang, page: PageDef): string {
  const section = SECTIONS.find((candidate) => candidate.id === page.section);

  return section ? pick(lang, section.title) : "";
}

function StandardPage({ lang, page }: { lang: Lang; page: PageDef }) {
  return (
    <article className="page">
      <header className="page-header">
        <p className="page-section-label">{sectionTitle(lang, page)}</p>
        <h1 className="page-title">{page.path === "docs" ? "sogna-virtual-list" : pick(lang, page.title)}</h1>
        <p className="page-description">{pick(lang, page.description)}</p>
      </header>
      {page.body?.(lang)}
      <Pager lang={lang} page={page} />
    </article>
  );
}

function NotFound({ lang }: { lang: Lang }) {
  return (
    <article className="page">
      <header className="page-header">
        <h1 className="page-title">{t(lang, "This page does not exist", "页面不存在")}</h1>
        <p className="page-description">
          <Link to={pathFor(lang, "")}>{t(lang, "Go to the home page", "前往首页")}</Link>
        </p>
      </header>
    </article>
  );
}

function Site({ lang }: { lang: Lang }) {
  const { pathname } = useLocation();
  const path = currentPath(pathname, lang);
  const page = pageByPath(path);
  const isHome = path === "";
  const [drawerOpen, setDrawerOpen] = useState(false);

  // Language, title, and scroll position follow the route.
  useEffect(() => {
    document.documentElement.lang = lang === "zh" ? "zh-CN" : "en";
    document.title = isHome
      ? `sogna-virtual-list — ${t(lang, "the React virtual list for chat", "为聊天打造的 React 虚拟列表")}`
      : page
        ? `${pick(lang, page.title)} — sogna-virtual-list`
        : "sogna-virtual-list";
  }, [isHome, lang, page]);

  useEffect(() => {
    window.scrollTo(0, 0);
    setDrawerOpen(false);
  }, [pathname]);

  // Escape closes the modal drawer.
  useEffect(() => {
    if (!drawerOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setDrawerOpen(false);
    };
    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [drawerOpen]);

  if (isHome) {
    return (
      <>
        <TopAppBar lang={lang} path={path} onMenu={() => setDrawerOpen(true)} />
        <NavDrawer lang={lang} path={path} open={drawerOpen} onNavigate={() => setDrawerOpen(false)} modalOnly />
        <div className="scrim modal-only" data-open={drawerOpen} onClick={() => setDrawerOpen(false)} aria-hidden="true" />
        <main key={pathname}>
          <HomePage lang={lang} />
        </main>
      </>
    );
  }

  return (
    <>
      <TopAppBar lang={lang} path={path} onMenu={() => setDrawerOpen(true)} />
      <div className="shell">
        <NavDrawer lang={lang} path={path} open={drawerOpen} onNavigate={() => setDrawerOpen(false)} />
        <div className="scrim" data-open={drawerOpen} onClick={() => setDrawerOpen(false)} aria-hidden="true" />
        {/* Keyed by route so every example starts fresh. */}
        <main className="content" key={pathname}>
          {page?.path === "api" ? (
            <Suspense fallback={<div className="page" />}>
              <ApiPage lang={lang} />
            </Suspense>
          ) : page ? (
            <StandardPage lang={lang} page={page} />
          ) : (
            <NotFound lang={lang} />
          )}
        </main>
      </div>
    </>
  );
}

export function App() {
  return (
    <Routes>
      <Route path="/zh/*" element={<Site lang="zh" />} />
      <Route path="/*" element={<Site lang="en" />} />
    </Routes>
  );
}
