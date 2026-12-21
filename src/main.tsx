import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";

import { App } from "./App";

import "@fontsource-variable/geist";
import "@fontsource-variable/geist-mono";

import "./styles/tokens.css";
import "./styles/app.css";

const container = document.getElementById("root") as HTMLElement;
const app = (
  <StrictMode>
    <BrowserRouter>
      <App />
    </BrowserRouter>
  </StrictMode>
);

// Built pages arrive prerendered for one URL, named in data-path, and are
// hydrated there. Anything else is rendered afresh: the 404 page (served for
// every unknown URL), a host that answers unknown URLs with the home page,
// and the dev server's empty shell.
const withSlash = (path: string) => (path.endsWith("/") ? path : `${path}/`);

if (container.dataset.path && container.dataset.path === withSlash(window.location.pathname)) {
  hydrateRoot(container, app);
} else {
  container.replaceChildren();
  createRoot(container).render(app);
}
