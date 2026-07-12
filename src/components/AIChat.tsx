import React, { useState, useRef, useEffect } from "react";
import { useTranslation } from "../i18n";
import { GlassCard } from "./GlassCard";
import { GoldenButton } from "./GoldenButton";
import { auth, db } from "../firebase";
import { doc, getDoc, updateDoc } from "firebase/firestore";

interface AIChatProps {
  id?: string;
  selectedAsset?: { symbol: string; name: string; price: number; change: number } | null;
  onUpdateSignals: (lights: { long: any; mid: any; short: any }, scalp: any, swing: any, position: any) => void;
  guestMode?: boolean;
  onShowGuestLock?: () => void;
  onRefreshUserDoc: () => void;
  userDoc: any;
}

export const AIChat: React.FC<AIChatProps> = ({
  id = "tahliltrade-ai-chat",
  selectedAsset,
  onUpdateSignals,
  guestMode = false,
  onShowGuestLock,
  onRefreshUserDoc,
  userDoc,
}) => {
  const { t } = useTranslation();
  const [query, setQuery] = useState("");
  const [analysisText, setAnalysisText] = useState("");
  const [loading, setLoading] = useState(false);
  const [confluence, setConfluence] = useState<number | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Trigger analysis when selected asset changes
  useEffect(() => {
    if (selectedAsset) {
      handleAnalyze(selectedAsset.name, selectedAsset.price, selectedAsset.change);
    }
  }, [selectedAsset]);

  const handleAnalyze = async (assetName: string, price?: number, change24h?: number) => {
    if (guestMode && onShowGuestLock) {
      onShowGuestLock();
      return;
    }

    // Verify credits
    if (userDoc && userDoc.credits <= 0) {
      alert("اعتبار شما به پایان رسیده است. لطفاً نسبت به شارژ حساب اقدام فرمایید.");
      return;
    }

    setLoading(true);
    setAnalysisText("");
    setConfluence(null);

    try {
      const response = await fetch("/api/analyze", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          assetName,
          price,
          change24h,
          style: "Swing",
          userInterests: userDoc?.interests || [],
        }),
      });

      if (!response.ok) throw new Error("API Network error");
      const data = await response.json();

      setAnalysisText(data.analysis);
      setConfluence(data.confluenceScore);

      // Deduct 1 credit in Firestore
      if (auth.currentUser && userDoc) {
        const userDocRef = doc(db, "users", auth.currentUser.uid);
        await updateDoc(userDocRef, {
          credits: Math.max(0, userDoc.credits - 1),
        });
        onRefreshUserDoc();
      }

      // Parse signals to update the main app's traffic light display and trade cards
      if (data.lights) {
        // Formulate mock signals derived from generated prices
        const basePrice = price || 100;
        const scalpSignals = {
          entry: (basePrice * 0.995).toFixed(2),
          sl: (basePrice * 0.985).toFixed(2),
          tp1: (basePrice * 1.01).toFixed(2),
          tp2: (basePrice * 1.02).toFixed(2),
          longLight: data.lights.long,
          midLight: data.lights.mid,
          shortLight: data.lights.short,
        };
        const swingSignals = {
          entry: (basePrice * 0.99).toFixed(2),
          sl: (basePrice * 0.97).toFixed(2),
          tp1: (basePrice * 1.03).toFixed(2),
          tp2: (basePrice * 1.06).toFixed(2),
          longLight: data.lights.long,
          midLight: data.lights.mid,
          shortLight: data.lights.short,
        };
        const positionSignals = {
          entry: (basePrice * 0.97).toFixed(2),
          sl: (basePrice * 0.93).toFixed(2),
          tp1: (basePrice * 1.1).toFixed(2),
          tp2: (basePrice * 1.2).toFixed(2),
          longLight: data.lights.long,
          midLight: data.lights.mid,
          shortLight: data.lights.short,
        };

        onUpdateSignals(data.lights, scalpSignals, swingSignals, positionSignals);
      }
    } catch (err) {
      console.error(err);
      setAnalysisText("خطا در ایجاد تحلیل هوشمند. لطفاً چند لحظه دیگر دوباره تلاش کنید.");
    } finally {
      setLoading(false);
    }
  };

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (query.trim()) {
      handleAnalyze(query);
    }
  };

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [analysisText, loading]);

  // Premium parser to render custom-styled widgets instead of generic markdown text
  const renderParsedAnalysis = () => {
    if (!analysisText) return null;

    const lines = analysisText.split("\n");
    return (
      <div className="flex flex-col gap-4 font-persian text-right text-sm leading-relaxed text-slate-200">
        {lines.map((line, idx) => {
          const trimmed = line.trim();

          if (!trimmed) return null;

          // Headers
          if (trimmed.startsWith("📊") || trimmed.startsWith("🎯") || trimmed.startsWith("📈") || trimmed.startsWith("🛡️") || trimmed.startsWith("💰") || trimmed.startsWith("🚦") || trimmed.startsWith("🔮") || trimmed.startsWith("⚠️") || trimmed.startsWith("🚫")) {
            return (
              <h4
                key={idx}
                className="text-sm md:text-base font-extrabold text-[#c5a028] mt-4 border-b border-slate-700/10 pb-2 flex items-center gap-2 justify-start"
              >
                {trimmed}
              </h4>
            );
          }

          // Bullet points
          if (trimmed.startsWith("🔹") || trimmed.startsWith("•") || trimmed.startsWith("-")) {
            return (
              <div key={idx} className="flex items-start justify-start gap-2 pr-2">
                <span className="text-[#c5a028] mt-1.5 text-xs">●</span>
                <p className="flex-1 text-slate-300">{trimmed.replace(/^[🔹•-]\s*/, "")}</p>
              </div>
            );
          }

          // Invalidation conditions / Wait warning
          if (trimmed.includes("WAIT —") || trimmed.includes("صبر کنید")) {
            return (
              <div
                key={idx}
                className="bg-amber-500/10 border border-amber-500/35 text-amber-400 p-4 rounded-2xl text-center font-bold text-xs md:text-sm my-3 animate-pulse"
              >
                ⚠️ {trimmed}
              </div>
            );
          }

          // Step verification rows
          if (trimmed.match(/^\d\.\s/)) {
            const isSuccess = trimmed.includes("✅") || trimmed.includes("تایید");
            return (
              <div
                key={idx}
                className={`
                  flex items-center justify-between p-3 rounded-xl border my-1
                  ${isSuccess ? "bg-emerald-950/20 border-emerald-800/25" : "bg-rose-950/20 border-rose-800/25"}
                `}
              >
                <div className="flex items-center gap-2">
                  <span className={isSuccess ? "text-emerald-400" : "text-rose-400"}>
                    {isSuccess ? "✅" : "❌"}
                  </span>
                  <span className="text-slate-300 text-xs font-semibold">{trimmed}</span>
                </div>
              </div>
            );
          }

          return (
            <p key={idx} className="text-slate-300 pr-2">
              {trimmed}
            </p>
          );
        })}
      </div>
    );
  };

  return (
    <GlassCard id={id} className="p-4 md:p-6 flex flex-col gap-4 w-full h-[600px] overflow-hidden">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-700/20 pb-4">
        <span className="text-sm font-bold text-slate-300 font-persian">
          {t("ai_analyst")}
        </span>
        <div className="text-[10px] text-slate-400 font-persian">
          طراحی استراتژی: <span className="text-[#c5a028] font-bold">رادمهر فروغی</span>
        </div>
      </div>

      {/* Message Output Container */}
      <div className="flex-1 overflow-y-auto bg-black/35 rounded-2xl p-4 md:p-5 border border-slate-800/40 custom-scrollbar flex flex-col gap-4">
        {analysisText ? (
          <>
            {/* Confluence Rating */}
            {confluence !== null && (
              <div className="flex items-center justify-between bg-[#c5a028]/5 border border-[#c5a028]/25 p-3 rounded-xl">
                <span className="text-xs text-slate-400 font-persian">امتیاز همگرایی سیستم:</span>
                <span className="text-sm font-bold font-mono text-[#c5a028] bg-black/40 px-3 py-1 rounded-lg">
                  {confluence}/5 Confluence ⭐
                </span>
              </div>
            )}
            {renderParsedAnalysis()}
          </>
        ) : loading ? (
          <div className="flex-1 flex flex-col items-center justify-center gap-4 py-16 text-center">
            <div className="relative w-12 h-12 flex items-center justify-center">
              <div className="absolute inset-0 rounded-full border-t-2 border-b-2 border-[#c5a028] animate-spin" />
              <div className="w-6 h-6 rounded-full bg-[#c5a028]/10 text-[#c5a028] flex items-center justify-center font-bold text-xs animate-pulse">
                TA
              </div>
            </div>
            <div className="flex flex-col gap-1.5">
              <span className="text-sm font-bold text-[#c5a028] font-persian animate-pulse">
                در حال اجرای پروتکل ۶ گام فولادین...
              </span>
              <p className="text-[10px] text-slate-400 font-persian max-w-xs">
                بررسی روند فریم‌های بالا، هانت نقدینگی، شکاف‌های ارزش منصفانه (FVG) و تایید اندیکاتورهای Capbin و Loken
              </p>
            </div>
          </div>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center gap-3 text-center py-16">
            <div className="w-16 h-16 rounded-full bg-[#c5a028]/5 border border-[#c5a028]/20 flex items-center justify-center text-[#c5a028] text-2xl mb-2">
              🤖
            </div>
            <h4 className="text-sm font-bold text-slate-300 font-persian">
              تحلیل استراتژیک آماده صدور است
            </h4>
            <p className="text-xs text-slate-400 font-persian max-w-xs leading-relaxed">
              نام ارز دیجیتال (مثلاً Bitcoin یا SOL) را بنویسید یا یک ارز را از جدول پایین دکمه تحلیل بزنید تا گزارش اسمارت مانی آغاز شود.
            </p>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Input box Form */}
      <form onSubmit={handleFormSubmit} className="flex items-center gap-2 mt-2 font-persian">
        <input
          type="text"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder={t("ai_placeholder")}
          disabled={loading}
          className="flex-1 bg-black/45 border border-slate-700/40 rounded-xl px-4 py-3 text-xs md:text-sm text-slate-200 focus:outline-none focus:border-[#c5a028]/60 disabled:opacity-50"
        />
        <GoldenButton
          type="submit"
          disabled={loading || !query.trim()}
          className="py-3 px-5 font-bold flex items-center gap-2 h-full"
        >
          {loading ? (
            <div className="w-5 h-5 border-2 border-black border-t-transparent rounded-full animate-spin" />
          ) : (
            <>
              <span>{t("send")}</span>
              <span>⚡</span>
            </>
          )}
        </GoldenButton>
      </form>
    </GlassCard>
  );
};
