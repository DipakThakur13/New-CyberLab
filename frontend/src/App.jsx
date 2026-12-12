import { Suspense } from "react";
import { Navigate, Route, Routes, useLocation } from "react-router";
import { Layout } from "./components/layout/Layout.jsx";
import { MOVED, ROUTES, getPage } from "./pages/registry.js";

function PageLoading() {
  return (
    <div className="surface-dark min-h-[70vh] px-5 pt-44" role="status" aria-live="polite">
      <div className="mx-auto max-w-6xl">
        <div className="h-12 w-2/3 animate-pulse rounded-2xl bg-white/10" />
        <div className="mt-6 h-5 w-1/2 animate-pulse rounded-xl bg-white/10" />
      </div>
      <span className="sr-only">Loading…</span>
    </div>
  );
}

/** Keeps the query string and #anchor when an old address is opened. */
function Moved({ to }) {
  const { search, hash } = useLocation();
  return <Navigate to={`${to}${search}${hash}`} replace />;
}

export default function App() {
  const NotFound = getPage("NotFound");
  return (
    <Layout>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          {ROUTES.map((route) => {
            const Page = getPage(route.page);
            return <Route key={route.path} path={route.path} element={<Page />} />;
          })}
          {MOVED.map((item) => (
            <Route key={item.from} path={item.from} element={<Moved to={item.to} />} />
          ))}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
