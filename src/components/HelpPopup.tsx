import React, { useState } from "react";
import { useTranslation } from "../i18n";
import { GlassCard } from "./GlassCard";

interface HelpPopupProps {
  beginnerText: string;
  expertText: string;
}

export const HelpPopup: React.FC<HelpPopupProps> = ({
  beginnerText,
  expertText,
}) => {
  const { t, isRtl } = useTranslation();
  const [isOpen, setIsOpen] = useState(false);
  const [tab, setTab] = useState<"beginner" | "expert">("beginner");

  return (
    <div className="relative inline-block z-30">
      {/* Help Indicator Button */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="relative w-5 h-5 rounded-full flex items-center justify-center bg-amber-500/10 border border-amber-500/30 text-[#c5a028] text-xs font-bold font-persian transition-all hover:scale-115 active:scale-95 shadow-[0_0_8px_rgba(197,160,40,0.15)] group"
      >
        <span>?</span>
        {/* Blinking indicator arrow */}
        <span className="absolute -top-1.5 -right-1.5 flex h-2 w-2">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
        </span>
      </button>

      {isOpen && (
        <>
          {/* Backdrop */}
          <div className="fixed inset-0 z-40 bg-black/10" onClick={() => setIsOpen(false)} />
          
          {/* Floating Help Card */}
          <GlassCard
            className={`
              absolute z-50 mt-2 p-4 w-72 md:w-85 border-amber-500/35 shadow-[0_0_20px_rgba(0,0,0,0.5)]
              ${isRtl ? "right-0 md:left-auto" : "left-0 md:right-auto"}
              animate-in fade-in slide-in-from-top-3 duration-200
            `}
          >
            <div className="flex items-center justify-between border-b border-slate-700/20 pb-2 mb-3">
              <h5 className="text-xs font-bold text-amber-400 font-persian flex items-center gap-1.5">
                💡 {t("help_text")}
              </h5>
              <button
                onClick={() => setIsOpen(false)}
                className="text-slate-400 hover:text-slate-200 text-xs"
              >
                ✕
              </button>
            </div>

            {/* Beginner vs Expert Switcher */}
            <div className="flex bg-black/40 border border-slate-700/30 rounded-lg p-0.5 mb-3 font-persian">
              <button
                type="button"
                onClick={() => setTab("beginner")}
                className={`
                  flex-1 py-1 text-[10px] md:text-xs rounded-md transition-all duration-250 font-medium
                  ${tab === "beginner" ? "bg-amber-500/20 text-[#c5a028]" : "text-slate-400 hover:text-slate-200"}
                `}
              >
                👶 {t("fng_neutral")} (ساده)
              </button>
              <button
                type="button"
                onClick={() => setTab("expert")}
                className={`
                  flex-1 py-1 text-[10px] md:text-xs rounded-md transition-all duration-250 font-medium
                  ${tab === "expert" ? "bg-[#c5a028] text-black font-semibold" : "text-slate-400 hover:text-slate-200"}
                `}
              >
                🧠 {t("interests")} (حرفه‌ای)
              </button>
            </div>

            <div className="font-persian leading-relaxed text-slate-300 text-xs">
              {tab === "beginner" ? (
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[10px] text-slate-400 uppercase font-bold">{t("general_tip")}</span>
                  <p className="mt-0.5">{beginnerText}</p>
                </div>
              ) : (
                <div className="flex flex-col gap-1 text-right">
                  <span className="text-[10px] text-amber-500 uppercase font-bold">{t("expert_tip")}</span>
                  <p className="mt-0.5 font-medium text-slate-200">{expertText}</p>
                </div>
              )}
            </div>
          </GlassCard>
        </>
      )}
    </div>
  );
};
