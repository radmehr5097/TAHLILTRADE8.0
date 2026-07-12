import React, { useState } from "react";
import { useTranslation } from "../i18n";
import { GlassCard } from "./GlassCard";
import { LED, LEDColor } from "./LED";
import { CountdownTimer } from "./CountdownTimer";
import { HelpPopup } from "./HelpPopup";

interface TradeSignals {
  entry: string;
  sl: string;
  tp1: string;
  tp2: string;
  longLight: any;
  midLight: any;
  shortLight: any;
}

interface SignalCardProps {
  id?: string;
  assetName?: string;
  scalp?: TradeSignals;
  swing?: TradeSignals;
  position?: TradeSignals;
}

export const SignalCard: React.FC<SignalCardProps> = ({
  id = "tahliltrade-signals",
  assetName = "BTC/USDT",
  scalp = {
    entry: "62,540",
    sl: "62,100",
    tp1: "63,200",
    tp2: "63,900",
    longLight: "GREEN",
    midLight: "GREEN",
    shortLight: "GREEN",
  },
  swing = {
    entry: "61,200",
    sl: "59,800",
    tp1: "63,500",
    tp2: "65,200",
    longLight: "GREEN",
    midLight: "YELLOW",
    shortLight: "GREEN",
  },
  position = {
    entry: "58,500",
    sl: "54,200",
    tp1: "68,000",
    tp2: "74,500",
    longLight: "GREEN",
    midLight: "GREEN",
    shortLight: "YELLOW",
  },
}) => {
  const { t, isRtl } = useTranslation();
  const [expandedRow, setExpandedRow] = useState<string | null>("scalp");

  const toggleRow = (row: string) => {
    setExpandedRow(expandedRow === row ? null : row);
  };

  const renderSignalRow = (
    key: string,
    title: string,
    timeframe: string,
    signals: TradeSignals,
    isScalp: boolean = false
  ) => {
    const isExpanded = expandedRow === key;
    const isBlinking = isScalp && (signals.shortLight === "GREEN" || signals.shortLight === "RED");

    return (
      <div className="border-b border-slate-700/15 last:border-b-0">
        {/* Accordion Trigger Header */}
        <button
          onClick={() => toggleRow(key)}
          className="w-full flex items-center justify-between p-4 hover:bg-slate-800/15 transition-all text-right font-persian"
        >
          <div className="flex items-center gap-3">
            <span className="text-slate-400 text-xs font-semibold">
              {isExpanded ? "▲" : "▼"}
            </span>
            <div className="flex items-center gap-2">
              <span className="text-xs md:text-sm font-bold text-slate-200">
                {title}
              </span>
              <span className="text-[10px] text-slate-400 font-mono">
                ({timeframe})
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            {/* Quick LED preview when collapsed */}
            {!isExpanded && (
              <div className="flex gap-1.5 bg-black/20 p-1 rounded-md border border-slate-700/20">
                <LED color={signals.longLight} size="sm" />
                <LED color={signals.midLight} size="sm" />
                <LED color={signals.shortLight} size="sm" isBlinking={isBlinking} />
              </div>
            )}
            
            {isScalp && isExpanded && (
              <CountdownTimer initialSeconds={60} />
            )}
          </div>
        </button>

        {/* Accordion Content Panel */}
        {isExpanded && (
          <div className="p-4 pt-0 bg-black/10 animate-in fade-in slide-in-from-top-1 duration-200 font-persian">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5 border-t border-slate-700/15 pt-4 text-center">
              {/* Entry Price */}
              <div className="flex flex-col p-2.5 rounded-xl bg-slate-900/40 border border-slate-800/40">
                <span className="text-[10px] text-slate-400 font-bold">قیمت ورود (Entry)</span>
                <span className="text-xs md:text-sm font-bold font-mono text-emerald-400 mt-1">
                  ${signals.entry}
                </span>
              </div>

              {/* Stop Loss */}
              <div className="flex flex-col p-2.5 rounded-xl bg-slate-900/40 border border-slate-800/40">
                <span className="text-[10px] text-slate-400 font-bold">حد ضرر (SL)</span>
                <span className="text-xs md:text-sm font-bold font-mono text-rose-400 mt-1">
                  ${signals.sl}
                </span>
              </div>

              {/* Take Profit 1 */}
              <div className="flex flex-col p-2.5 rounded-xl bg-slate-900/40 border border-slate-800/40">
                <span className="text-[10px] text-slate-400 font-bold">هدف اول (TP1)</span>
                <span className="text-xs md:text-sm font-bold font-mono text-amber-400 mt-1">
                  ${signals.tp1}
                </span>
              </div>

              {/* Take Profit 2 */}
              <div className="flex flex-col p-2.5 rounded-xl bg-slate-900/40 border border-slate-800/40">
                <span className="text-[10px] text-slate-400 font-bold">هدف دوم (TP2)</span>
                <span className="text-xs md:text-sm font-bold font-mono text-[#c5a028] mt-1">
                  ${signals.tp2}
                </span>
              </div>
            </div>

            {/* LED Explainer Footer */}
            <div className="flex flex-wrap items-center justify-between gap-3 mt-4 bg-slate-900/30 border border-slate-800/40 rounded-xl p-2.5 px-4 text-[10px] text-slate-400">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1">
                  <LED color={signals.longLight} size="sm" /> بلند‌مدت (HTF)
                </span>
                <span className="flex items-center gap-1">
                  <LED color={signals.midLight} size="sm" /> میان‌مدت (MTF)
                </span>
                <span className="flex items-center gap-1">
                  <LED color={signals.shortLight} size="sm" isBlinking={isBlinking} /> کوتاه‌مدت (LTF)
                </span>
              </div>
              <span className="text-slate-500 font-mono">CONFIDENCE SCORE: {signals.longLight === "GREEN" ? "4" : "3"}/5</span>
            </div>
          </div>
        )}
      </div>
    );
  };

  return (
    <GlassCard id={id} className="p-4 md:p-6 flex flex-col gap-4 w-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-700/20 pb-4">
        <div className="flex items-center gap-2.5">
          <span className="text-sm font-bold text-slate-300 font-persian">
            {t("signals_title")}
          </span>
          <span className="bg-emerald-600/10 border border-emerald-500/35 text-emerald-400 text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase tracking-wide">
            {assetName.replace("BINANCE:", "").replace("USDT", "")} Live
          </span>
        </div>
        <HelpPopup
          beginnerText={t("help_signals")}
          expertText={t("help_signals_expert")}
        />
      </div>

      {/* Accordion Stack */}
      <div className="flex flex-col border border-slate-700/20 rounded-2xl overflow-hidden bg-black/15">
        {renderSignalRow("scalp", t("scalp"), "1m / 5m / 15m", scalp, true)}
        {renderSignalRow("swing", t("swing"), "1H / 4H", swing)}
        {renderSignalRow("position", t("position"), "Daily / Weekly", position)}
      </div>
    </GlassCard>
  );
};
