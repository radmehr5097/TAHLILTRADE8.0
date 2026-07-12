import React from "react";
import { useTranslation } from "../i18n";
import { GlassCard } from "./GlassCard";
import { GoldenButton } from "./GoldenButton";

interface GuestLockPopupProps {
  isOpen: boolean;
  onClose: () => void;
  onOpenAuth: () => void;
}

export const GuestLockPopup: React.FC<GuestLockPopupProps> = ({
  isOpen,
  onClose,
  onOpenAuth,
}) => {
  const { t } = useTranslation();

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
      <div className="absolute inset-0" onClick={onClose} />
      
      <GlassCard className="relative z-10 w-full max-w-md p-6 md:p-8 flex flex-col items-center text-center gap-6 border-[#c5a028]/40 animate-in fade-in zoom-in duration-300">
        {/* Shield / Lock Elegant Icon */}
        <div className="relative w-16 h-16 flex items-center justify-center bg-amber-500/10 border border-[#c5a028]/30 rounded-full text-amber-500 text-3xl shadow-[0_0_15px_rgba(245,158,11,0.15)] animate-bounce">
          🔒
        </div>

        <div className="flex flex-col gap-2">
          <h3 className="text-lg md:text-xl font-bold text-amber-400 font-persian">
            قفل بخش تحلیل استراتژیک
          </h3>
          <p className="text-slate-300 text-sm font-persian leading-relaxed">
            {t("guest_popup")}
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full mt-2">
          <GoldenButton
            onClick={() => {
              onClose();
              onOpenAuth();
            }}
            className="w-full sm:flex-1 py-2.5 font-bold"
          >
            {t("login_btn")}
          </GoldenButton>
          
          <button
            onClick={onClose}
            className="w-full sm:flex-1 py-2.5 rounded-xl border border-slate-700/40 hover:bg-slate-800/40 text-slate-400 hover:text-slate-200 text-xs font-semibold font-persian transition-all"
          >
            فعلاً بعداً
          </button>
        </div>
      </GlassCard>
    </div>
  );
};
