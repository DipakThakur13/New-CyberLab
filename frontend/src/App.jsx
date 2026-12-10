import { Suspense, lazy } from "react";
import { Navigate, Route, Routes } from "react-router";
import { Layout } from "./components/layout/Layout.jsx";
import About from "./pages/About.jsx";
import Articles from "./pages/Articles.jsx";
import Contact from "./pages/Contact.jsx";
import Dpdp from "./pages/Dpdp.jsx";
import FreeCheck from "./pages/FreeCheck.jsx";
import Guard from "./pages/Guard.jsx";
import Home from "./pages/Home.jsx";
import { Disclosure, Privacy, Terms } from "./pages/Legal.jsx";
import News from "./pages/News.jsx";
import NotFound from "./pages/NotFound.jsx";
import Partners from "./pages/Partners.jsx";
import Pricing from "./pages/Pricing.jsx";
import ReadinessCheck from "./pages/ReadinessCheck.jsx";
import Services from "./pages/Services.jsx";

// Article pages pull in the rich-text renderer and syntax highlighter, so they
// load on demand instead of weighing down every other page.
const Post = lazy(() => import("./pages/Post.jsx"));
const Category = lazy(() => import("./pages/Category.jsx"));

function PageLoading() {
  return (
    <div className="mx-auto max-w-3xl px-5 py-24" role="status" aria-live="polite">
      <div className="h-8 w-2/3 animate-pulse rounded bg-ink-200 dark:bg-ink-800" />
      <div className="mt-6 h-4 w-full animate-pulse rounded bg-ink-200 dark:bg-ink-800" />
      <div className="mt-3 h-4 w-5/6 animate-pulse rounded bg-ink-200 dark:bg-ink-800" />
      <span className="sr-only">Loading…</span>
    </div>
  );
}

export default function App() {
  return (
    <Layout>
      <Suspense fallback={<PageLoading />}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/dpdp" element={<Dpdp />} />
          <Route path="/dpdp/readiness-check" element={<ReadinessCheck />} />
          <Route path="/pricing" element={<Pricing />} />
          <Route path="/free-check" element={<FreeCheck />} />
          <Route path="/news" element={<News />} />
          <Route path="/articles" element={<Articles />} />
          <Route path="/category/:slug" element={<Category />} />
          <Route path="/post/:slug" element={<Post />} />
          <Route path="/guard" element={<Guard />} />
          <Route path="/partners" element={<Partners />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="/responsible-disclosure" element={<Disclosure />} />
          {/* Addresses from the old site */}
          <Route path="/categories" element={<Navigate to="/articles" replace />} />
          <Route path="/offers" element={<Navigate to="/pricing" replace />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </Suspense>
    </Layout>
  );
}
