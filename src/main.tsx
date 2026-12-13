import { createRoot } from "react-dom/client";
import { HelmetProvider } from "react-helmet-async";
import { createRoutesFromChildren, matchRoutes } from "react-router-dom";
import App, { AppRoutes } from "./app/App";
import "./index.css";

// Load this URL's page before the first render (see `lazy` in App.tsx), so the
// first commit already holds the page. A route with no preload, a lookup that
// throws, or a failed preload all render as before, without the preload.
let preload: (() => Promise<unknown>) | undefined;
try {
  const routes = createRoutesFromChildren(AppRoutes().props.children);
  const page = matchRoutes(routes, window.location.pathname)?.pop()?.route.element;
  preload = (page as { type?: { preload?: () => Promise<unknown> } } | undefined)?.type?.preload;
} catch {
  preload = undefined;
}

Promise.resolve(preload?.())
  .catch(() => {})
  .then(() =>
    createRoot(document.getElementById("root")!).render(
      <HelmetProvider>
        <App />
      </HelmetProvider>
    )
  );
