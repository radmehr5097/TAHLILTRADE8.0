import React, { useState, useEffect } from "react";
import { useTranslation } from "../i18n";
import { GlassCard } from "./GlassCard";
import { HelpPopup } from "./HelpPopup";

interface RiskCalculatorProps {
  id?: string;
  defaultEntryPrice?: number;
  defaultStopLoss?: number;
  defaultTakeProfit?: number;
}

export const RiskCalculator: React.FC<RiskCalculatorProps> = ({
  id = "tahliltrade-risk-calc",
  defaultEntryPrice = 62000,
  defaultStopLoss = 61000,
  defaultTakeProfit = 64000,
}) => {
  const { t, isRtl } = useTranslation();

  // Input states
  const [accountSize, setAccountSize] = useState<number>(10000);
  const [riskPercent, setRiskPercent] = useState<number>(2);
  const [entryPrice, setEntryPrice] = useState<number>(defaultEntryPrice);
  const [stopLoss, setStopLoss] = useState<number>(defaultStopLoss);
  const [takeProfit, setTakeProfit] = useState<number>(defaultTakeProfit);

  // Sync inputs with defaults if they change from parent selections
  useEffect(() => {
    if (defaultEntryPrice) setEntryPrice(defaultEntryPrice);
    if (defaultStopLoss) setStopLoss(defaultStopLoss);
    if (defaultTakeProfit) setTakeProfit(defaultTakeProfit);
  }, [defaultEntryPrice, defaultStopLoss, defaultTakeProfit]);

  // Calculations
  const riskAmount = (accountSize * riskPercent) / 100;
  const slDistance = Math.abs(entryPrice - stopLoss);
  const tpDistance = Math.abs(takeProfit - entryPrice);

  const positionSize = slDistance > 0 ? riskAmount / slDistance : 0;

  // R:R Ratio calculation
  const rrRatio = slDistance > 0 ? tpDistance / slDistance : 0;
  const isGoodRR = rrRatio >= 2;

  // Format Helpers
  const formatNum = (val: number, decimals: number = 2) => {
    return isNaN(val) || !isFinite(val) ? "0.00" : val.toFixed(decimals);
  };

  return (
    <GlassCard id={id} className="p-4 md:p-6 flex flex-col gap-4 w-full">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-slate-700/20 pb-4">
        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-300 font-persian">
            {t("calculator_title")}
          </span>
        </div>
        <HelpPopup
          beginnerText={t("help_calc")}
          expertText={t("help_calc_expert")}
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-2">
        {/* Input Panel */}
        <div className="flex flex-col gap-4 font-persian text-right">
          {/* Account Size */}
          <div className="grid grid-cols-2 items-center gap-3">
            <label className="text-xs text-slate-300">{t("acc_size")}</label>
            <input
              type="number"
              value={accountSize}
              onChange={(e) => setAccountSize(Math.max(0, parseFloat(e.target.value) || 0))}
              className="bg-black/35 border border-slate-700/40 rounded-xl px-3 py-2 text-xs text-left font-mono focus:outline-none focus:border-[#c5a028]/60 text-slate-100"
            />
          </div>

          {/* Risk Percent */}
          <div className="grid grid-cols-2 items-center gap-3">
            <label className="text-xs text-slate-300">{t("risk_pct")}</label>
            <input
              type="number"
              step="0.1"
              value={riskPercent}
              onChange={(e) => setRiskPercent(Math.max(0, parseFloat(e.target.value) || 0))}
              className="bg-black/35 border border-slate-700/40 rounded-xl px-3 py-2 text-xs text-left font-mono focus:outline-none focus:border-[#c5a028]/60 text-slate-100"
            />
          </div>

          {/* Entry Price */}
          <div className="grid grid-cols-2 items-center gap-3">
            <label className="text-xs text-slate-300">{t("entry_price")}</label>
            <input
              type="number"
              value={entryPrice}
              onChange={(e) => setEntryPrice(Math.max(0, parseFloat(e.target.value) || 0))}
              className="bg-black/35 border border-slate-700/40 rounded-xl px-3 py-2 text-xs text-left font-mono focus:outline-none focus:border-[#c5a028]/60 text-slate-100"
            />
          </div>

          {/* Stop Loss */}
          <div className="grid grid-cols-2 items-center gap-3">
            <label className="text-xs text-slate-300">{t("stop_loss")}</label>
            <input
              type="number"
              value={stopLoss}
              onChange={(e) => setStopLoss(Math.max(0, parseFloat(e.target.value) || 0))}
              className="bg-black/35 border border-slate-700/40 rounded-xl px-3 py-2 text-xs text-left font-mono focus:outline-none focus:border-[#c5a028]/60 text-slate-100"
            />
          </div>

          {/* Take Profit */}
          <div className="grid grid-cols-2 items-center gap-3">
            <label className="text-xs text-slate-300">{t("take_profit")}</label>
            <input
              type="number"
              value={takeProfit}
              onChange={(e) => setTakeProfit(Math.max(0, parseFloat(e.target.value) || 0))}
              className="bg-black/35 border border-slate-700/40 rounded-xl px-3 py-2 text-xs text-left font-mono focus:outline-none focus:border-[#c5a028]/60 text-slate-100"
            />
          </div>
        </div>

        {/* Results Panel */}
        <div className="flex flex-col justify-center gap-4 bg-black/25 border border-slate-800/40 rounded-2xl p-4 md:p-5">
          <h4 className="text-xs font-bold text-slate-400 font-persian text-right border-b border-slate-700/10 pb-2">
            {t("calc_results")}
          </h4>

          <div className="flex flex-col gap-3 font-persian">
            {/* Risk Amount Display */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">{t("risk_amount")}</span>
              <span className="text-sm font-bold font-mono text-rose-400">
                ${formatNum(riskAmount)}
              </span>
            </div>

            {/* Position Size */}
            <div className="flex items-center justify-between">
              <span className="text-xs text-slate-400">{t("pos_size")}</span>
              <span className="text-sm font-bold font-mono text-emerald-400">
                {formatNum(positionSize, 4)} Units
              </span>
            </div>

            {/* Distances */}
            <div className="flex justify-between items-center text-[10px] text-slate-500 mt-1 border-t border-slate-700/10 pt-2">
              <span>F-SL: {formatNum(slDistance)}</span>
              <span>F-TP: {formatNum(tpDistance)}</span>
            </div>

            {/* Risk / Reward Highlight Card */}
            <div
              className={`
                mt-2 p-3 rounded-xl border flex flex-col items-center justify-center text-center gap-1.5 transition-all duration-300
                ${
                  isGoodRR
                    ? "bg-gradient-to-r from-amber-500/10 to-yellow-500/5 border-[#c5a028]/40 shadow-[0_0_15px_rgba(197,160,40,0.15)] scale-[1.02]"
                    : "bg-slate-900/45 border-slate-700/20"
                }
              `}
            >
              <div className="flex items-center gap-1">
                <span className="text-xs text-slate-400">{t("rr_ratio")}</span>
                <span className="text-sm font-extrabold font-mono text-slate-200">
                  1:{formatNum(rrRatio)}
                </span>
              </div>

              <p
                className={`
                  text-[10px] font-bold
                  ${isGoodRR ? "text-[#c5a028]" : "text-rose-400"}
                `}
              >
                {isGoodRR ? t("good_rr") : t("bad_rr")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </GlassCard>
  );
};
