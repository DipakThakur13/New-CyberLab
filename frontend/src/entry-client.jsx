import "@fontsource-variable/inter/wght.css";
import "@fontsource-variable/plus-jakarta-sans/wght.css";
import "@fontsource-variable/jetbrains-mono/wght.css";
import "./styles/index.css";

import { StrictMode } from "react";
import { createRoot, hydrateRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.jsx";
import { HeadProvider } from "./lib/head.jsx";

const container = document.getElementById("root");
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
const here = window.location.pathname.replace(/\/+$/, "") || "/";
if (container.dataset.prerendered === here && container.firstElementChild) {
  hydrateRoot(container, tree);
} else {
  container.textContent = "";
  createRoot(container).render(tree);
}
