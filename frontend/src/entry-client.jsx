// Inter is only fetched on devices that have none of the system typefaces listed in the stylesheet.
import "@fontsource-variable/inter/wght.css";
import "./styles/index.css";

import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import { HeadProvider } from "./lib/head.jsx";
import { preloadPage, routeFor } from "./pages/registry.js";

const container = document.getElementById("root");
const here = window.location.pathname.replace(/\/+$/, "") || "/";

// Load the page being opened before React starts, so the first render is complete.
await preloadPage(container.dataset.prerendered === "*" ? "NotFound" : routeFor(here).page);

const tree = (
  <StrictMode>
    <HeadProvider collector={null}>
      <BrowserRouter>
        <App />
      </BrowserRouter>
    </HeadProvider>
  </StrictMode>
);

// Pages built ahead of time carry the path they were rendered for. If it
// matches where we are, attach to that HTML; otherwise render from scratch.
if (container.dataset.prerendered === here && container.firstElementChild) {
  hydrateRoot(container, tree);
} else {
  container.textContent = "";
  createRoot(container).render(tree);
}
