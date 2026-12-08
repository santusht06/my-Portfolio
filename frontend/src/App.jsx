import React, { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import PortfolioLayout from "./components/PortfolioLayout";
import { Toaster } from "sonner";

const HomeView = lazy(() => import("./pages/HomeView"));
const WorkView = lazy(() => import("./pages/WorkView"));
const BlogView = lazy(() => import("./pages/BlogView"));
const BlogPostView = lazy(() => import("./pages/BlogPostView"));
const ResumeView = lazy(() => import("./pages/ResumeView"));
const ContactView = lazy(() => import("./pages/ContactView"));
const NotFoundView = lazy(() => import("./pages/NotFoundView"));

const PageFallback = () => (
  <div className="min-h-[100svh] w-full dr-layout-block pt-[calc(var(--header-height)+48px)] animate-pulse">
    <div className="h-14 w-64 bg-white/10 rounded-[8px] mb-6" />
    <div className="h-5 w-96 max-w-full bg-white/5 rounded-[6px] mb-10" />
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
      <div className="h-64 bg-white/5 rounded-[10px]" />
      <div className="h-64 bg-white/5 rounded-[10px]" />
    </div>
  </div>
);

const App = () => {
  return (
    <BrowserRouter>
      <div className="relative min-h-[100svh] w-full bg-black text-[#efefef]">
        <Toaster
          position="bottom-right"
          theme="dark"
          closeButton
          toastOptions={{
            className:
              "font-mono text-xs bg-[#0a0a0a] text-[#efefef] border border-[#ff98a2]/35",
          }}
        />

        <Suspense fallback={<PageFallback />}>
          <Routes>
            <Route path="/" element={<PortfolioLayout />}>
              <Route index element={<HomeView />} />
              <Route path="work" element={<WorkView />} />
              <Route path="projects" element={<WorkView />} />
              <Route path="blog" element={<BlogView />} />
              <Route path="blog/:slug" element={<BlogPostView />} />
              <Route path="resume" element={<ResumeView />} />
              <Route path="contact" element={<ContactView />} />
              <Route path="*" element={<NotFoundView />} />
            </Route>
          </Routes>
        </Suspense>
      </div>
    </BrowserRouter>
  );
};

export default App;
