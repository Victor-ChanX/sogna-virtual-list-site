import { Suspense, lazy, useEffect, useState } from "react";
import { Link, Route, Routes, useLocation } from "react-router";

import { HomePage } from "./HomePage";
import { BrandMark, MenuIcon, OpenInNewIcon } from "./components/Icons";
import { PAGES, SECTIONS, pageByPath, type PageDef } from "./content";
import { CHANGELOG_URL, GITHUB_URL, pathFor, pick, t, type Lang } from "./lib/i18n";
import { LIBRARY_VERSION } from "./lib/library";

// The API page carries the README and a markdown renderer; load it only there.
const ApiPage = lazy(() => import("./ApiPage").then((module) => ({ default: module.ApiPage })));

/** The page path without the language prefix or slashes. */
function currentPath(pathname: string, lang: Lang): string {
  const withoutLang = lang === "zh" ? pathname.replace(/^\/zh/, "") : pathname;

  return withoutLang.replace(/^\/+|\/+$/g, "");
}

/**
 * The floating pill navigation, as on glot.com: brand, the places to go, the
 * language switch, and GitHub as the one dark button.
 */
function SiteNav({ lang, path, onMenu }: { lang: Lang; path: string; onMenu: () => void }) {
  const links: { label: string; to: string; active: boolean }[] = [
    { label: t(lang, "Docs", "文档"), to: "docs", active: path === "docs" },
    { label: t(lang, "Examples", "示例"), to: "examples/streaming", active: path.startsWith("examples/") },
    { label: "API", to: "api", active: path === "api" },
  ];

  return (
    <header className="site-nav-wrap">
      <nav className="site-nav" aria-label={t(lang, "Main", "主导航")}>
        <button type="button" className="nav-menu" onClick={onMenu} aria-label={t(lang, "Open navigation", "打开导航")}>
          <MenuIcon />
        </button>
        <Link to={pathFor(lang, "")} className="brand" aria-label="sogna-virtual-list">
          <BrandMark />
          <span className="brand-name">sogna-virtual-list</span>
        </Link>
        <a className="version-chip" href={CHANGELOG_URL} title={t(lang, "What changed in this version", "这个版本的更新内容")}>
          v{LIBRARY_VERSION}
        </a>
        <div className="site-nav-links">
          {links.map((link) => (
            <Link key={link.to} to={pathFor(lang, link.to)} aria-current={link.active ? "page" : undefined}>
              {link.label}
            </Link>
          ))}
          <Link to={pathFor(lang, "compare")} aria-current={path === "compare" ? "page" : undefined}>
            {t(lang, "Compare", "对比")}
          </Link>
        </div>
        <div className="site-nav-end">
          <span className="lang-switch" role="group" aria-label={t(lang, "Language", "语言")}>
            <Link to={pathFor("en", path)} aria-current={lang === "en" ? "true" : undefined} lang="en">
              EN
            </Link>
            <Link to={pathFor("zh", path)} aria-current={lang === "zh" ? "true" : undefined} lang="zh-CN">
              中文
            </Link>
          </span>
          <a className="btn btn-filled btn-small nav-github" href={GITHUB_URL}>
            GitHub
          </a>
        </div>
      </nav>
    </header>
  );
}

function Sidebar({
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
  /** On the home page the sidebar is only a menu, never shown in place. */
  modalOnly?: boolean;
}) {
  const external: [string, string][] = [
    [t(lang, "Changelog", "更新日志"), CHANGELOG_URL],
    ["GitHub", GITHUB_URL],
  ];

  return (
    <nav className={modalOnly ? "sidebar modal-only" : "sidebar"} data-open={open} aria-label={t(lang, "Documentation", "文档")}>
      <div className="sidebar-group">
        <Link to={pathFor(lang, "")} className="sidebar-item" aria-current={path === "" ? "page" : undefined} onClick={onNavigate}>
          {t(lang, "Home", "首页")}
        </Link>
      </div>
      {SECTIONS.map((section) => (
        <div className="sidebar-group" key={section.id}>
          <h2 className="sidebar-heading">{pick(lang, section.title)}</h2>
          {PAGES.filter((page) => page.section === section.id).map((page) => (
            <Link
              key={page.path}
              to={pathFor(lang, page.path)}
              className="sidebar-item"
              aria-current={page.path === path ? "page" : undefined}
              onClick={onNavigate}
            >
              {pick(lang, page.title)}
            </Link>
          ))}
        </div>
      ))}
      <div className="sidebar-group">
        <h2 className="sidebar-heading">{t(lang, "More", "更多")}</h2>
        {external.map(([label, href]) => (
          <a key={href} href={href} className="sidebar-item">
            {label}
            <OpenInNewIcon className="external" />
          </a>
        ))}
      </div>
      <p className="sidebar-version">v{LIBRARY_VERSION}</p>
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
        <p className="page-section">{sectionTitle(lang, page)}</p>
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
  const [menuOpen, setMenuOpen] = useState(false);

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
    setMenuOpen(false);
  }, [pathname]);

  // Escape closes the menu.
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);

    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const menu = (
    <>
      <Sidebar lang={lang} path={path} open={menuOpen} onNavigate={() => setMenuOpen(false)} modalOnly={isHome} />
      <div className={isHome ? "scrim modal-only" : "scrim"} data-open={menuOpen} onClick={() => setMenuOpen(false)} aria-hidden="true" />
    </>
  );

  return (
    <>
      <SiteNav lang={lang} path={path} onMenu={() => setMenuOpen(true)} />
      {isHome ? (
        <>
          {menu}
          <main key={pathname}>
            <HomePage lang={lang} />
          </main>
        </>
      ) : (
        <div className="docs">
          {menu}
          {/* Keyed by route so every example starts fresh. */}
          <main className="docs-main" key={pathname}>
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
      )}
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
