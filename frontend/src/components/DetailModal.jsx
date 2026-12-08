import React from "react";
import { FiCheckCircle } from "react-icons/fi";
import {
  Dialog,
  DialogPanel,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/animate-ui/components/headless/dialog";

const DetailModal = ({
  isOpen,
  onClose,
  title,
  subtitle,
  items,
  content,
  tags,
  date,
}) => {
  const [cached, setCached] = React.useState({
    title,
    subtitle,
    items,
    content,
    tags,
    date,
  });

  React.useEffect(() => {
    if (isOpen && (title || content || items)) {
      setCached({ title, subtitle, items, content, tags, date });
    }
  }, [isOpen, title, subtitle, items, content, tags, date]);

  const activeTitle = title || cached.title;
  const activeSubtitle = subtitle || cached.subtitle;
  const activeItems = items || cached.items;
  const activeContent = content || cached.content;
  const activeTags = tags || cached.tags;
  const activeDate = date || cached.date;

  return (
    <Dialog open={Boolean(isOpen)} onClose={onClose}>
      <DialogPanel
        from="top"
        showCloseButton={true}
        className="w-full max-w-2xl max-h-[85vh] p-0 overflow-hidden flex flex-col bg-[#080808] text-[#efefef] border border-[#ff98a2]/30 rounded-[14px]"
      >
        <div className="p-5 sm:p-6 border-b border-white/10 bg-[#080808] pr-12">
          <DialogHeader>
            <div className="flex items-center gap-2 mb-1 flex-wrap">
              <DialogTitle className="dr-h4 text-[#efefef]">{activeTitle}</DialogTitle>
              {activeDate && (
                <span className="text-xs font-mono text-[#ff98a2] bg-[#ff98a2]/10 px-2 py-0.5 rounded-[4px] border border-[#ff98a2]/30">
                  {activeDate}
                </span>
              )}
            </div>
            {activeSubtitle && (
              <DialogDescription className="text-sm text-[var(--color-grey)]">
                {activeSubtitle}
              </DialogDescription>
            )}
          </DialogHeader>

          {activeTags && activeTags.length > 0 && (
            <div className="flex flex-wrap gap-1.5 mt-3">
              {activeTags.map((t) => (
                <span
                  key={t}
                  className="text-[11px] font-mono px-2.5 py-0.5 rounded-full bg-white/5 text-[#ff98a2] border border-white/15"
                >
                  #{t}
                </span>
              ))}
            </div>
          )}
        </div>

        <div
          data-lenis-prevent
          className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-4"
        >
          {activeContent && (
            <div className="text-sm sm:text-base text-[#efefef]/85 leading-relaxed">
              <p>{activeContent}</p>
            </div>
          )}

          {activeItems && activeItems.length > 0 && (
            <div className="space-y-3">
              {activeItems.map((it, idx) => (
                <div
                  key={idx}
                  className="p-4 rounded-[10px] bg-white/[0.03] border border-white/10 hover:border-[#ff98a2]/40 flex items-start gap-3 transition-colors duration-150"
                >
                  <FiCheckCircle className="text-[#ff98a2] mt-1 shrink-0 text-sm" />
                  <div className="flex-1">
                    <h4 className="text-sm font-semibold text-[#efefef]">
                      {it.name || it.title}
                    </h4>
                    <p className="text-xs text-[var(--color-grey)] mt-1">
                      {it.detail || it.takeaway || it.note || it.type}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="p-4 sm:px-6 border-t border-white/10 bg-white/[0.02] flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-1.5 rounded-[8px] border border-white/20 text-xs font-mono text-[#efefef] hover:bg-[#ff98a2] hover:text-black hover:border-[#ff98a2] transition-colors cursor-pointer"
          >
            CLOSE
          </button>
        </div>
      </DialogPanel>
    </Dialog>
  );
};

export default DetailModal;
