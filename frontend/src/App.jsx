import React, { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import PortfolioLayout from "./components/PortfolioLayout";
import { Toaster } from "sonner";

const HomeView = lazy(() => import("./pages/HomeView"));
const BlogView = lazy(() => import("./pages/BlogView"));
const BlogPostView = lazy(() => import("./pages/BlogPostView"));
const ResumeView = lazy(() => import("./pages/ResumeView"));
const ContactView = lazy(() => import("./pages/ContactView"));
const NotFoundView = lazy(() => import("./pages/NotFoundView"));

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

        <Suspense fallback={null}>
          <Routes>
            <Route path="/" element={<PortfolioLayout />}>
              <Route index element={<HomeView />} />
              <Route path="work" element={<Navigate to="/resume" replace />} />
              <Route path="projects" element={<Navigate to="/resume" replace />} />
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
