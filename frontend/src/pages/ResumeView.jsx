import React, { useState } from "react";
import { FiDownload, FiExternalLink, FiFileText, FiEye } from "react-icons/fi";
import resumePreviewImg from "../assets/Pictures/resume-preview.png";
import Footer from "../components/Footer";
import SEOHead from "../components/SEOHead";
import ActionPill from "../components/ActionPill";

export default function ResumeView() {
  const [viewMode, setViewMode] = useState("preview");
  const [imageError, setImageError] = useState(false);

  return (
    <div className="w-full pt-[calc(var(--header-height)+40px)]">
      <SEOHead canonical="/resume" />

      <section className="dr-layout-block mb-10">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div>
            <h1 className="dr-h1 text-[var(--color-contrast)] leading-none">RESUME</h1>
            <p className="dr-h4 text-[var(--color-secondary)] mt-4">
              CURRICULUM VITAE &amp; TECHNICAL CREDENTIALS.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <div className="inline-flex items-center p-1 rounded-full bg-white/[0.04] border border-white/15">
              <button
                type="button"
                onClick={() => setViewMode("preview")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer ${
                  viewMode === "preview"
                    ? "bg-[#ff98a2] text-black font-semibold"
                    : "text-[#b0b0b0] hover:text-[#efefef]"
                }`}
              >
                <FiEye className="text-xs" />
                <span>PREVIEW</span>
              </button>
              <button
                type="button"
                onClick={() => setViewMode("pdf")}
                className={`flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-mono transition-colors cursor-pointer ${
                  viewMode === "pdf"
                    ? "bg-[#ff98a2] text-black font-semibold"
                    : "text-[#b0b0b0] hover:text-[#efefef]"
                }`}
              >
                <FiFileText className="text-xs" />
                <span>PDF VIEW</span>
              </button>
            </div>

            <ActionPill
              href="/Santusht_Kotai_Resume.pdf"
              target="_blank"
              variant="small"
              label="OPEN TAB"
              icon={<FiExternalLink />}
            />

            <a
              href="/Santusht_Kotai_Resume.pdf"
              download="Santusht_Kotai_Resume.pdf"
              className="inline-flex items-center gap-2 h-8 px-4 rounded-[10px] bg-[#efefef] text-black hover:bg-[#ff98a2] transition-colors dr-cta text-xs whitespace-nowrap"
            >
              <FiDownload />
              <span>DOWNLOAD PDF</span>
            </a>
          </div>
        </div>
      </section>

      <section className="dr-layout-block mb-16">
        <div className="w-full max-w-4xl mx-auto p-3 sm:p-5 rounded-[16px] border border-white/15 bg-white/[0.03]">
          {viewMode === "preview" ? (
            <div className="w-full bg-white rounded-[10px] overflow-hidden border border-white/10">
              <a
                href="/Santusht_Kotai_Resume.pdf"
                target="_blank"
                rel="noopener noreferrer"
                title="Click to open full PDF"
                className="block group relative"
              >
                <img
                  src={imageError ? "/resume-preview.png" : resumePreviewImg}
                  alt="Santusht Kotai Software Engineer Resume Document"
                  width={1224}
                  height={1584}
                  loading="eager"
                  fetchPriority="high"
                  onError={() => setImageError(true)}
                  className="w-full h-auto object-contain block transition-transform duration-300 group-hover:scale-[1.005]"
                />
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors flex items-center justify-center opacity-0 group-hover:opacity-100">
                  <span className="bg-black text-[#efefef] font-mono text-xs px-4 py-2 rounded-full border border-[#ff98a2] flex items-center gap-2">
                    <FiExternalLink />
                    OPEN FULL PDF
                  </span>
                </div>
              </a>
            </div>
          ) : (
            <div className="w-full h-[760px] sm:h-[960px] rounded-[10px] overflow-hidden bg-white border border-white/10">
              <iframe
                src="/Santusht_Kotai_Resume.pdf#toolbar=0&navpanes=0&view=FitH"
                title="Santusht Kotai Official Software Engineer Resume PDF"
                className="w-full h-full border-0"
              />
            </div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
