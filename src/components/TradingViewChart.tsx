import React, { useEffect, useRef, useState } from "react";
import { useTheme } from "../theme";
import { useTranslation } from "../i18n";
import { GlassCard } from "./GlassCard";

declare global {
  interface Window {
    TradingView: any;
  }
}

interface TradingViewChartProps {
  symbol?: string;
  id?: string;
}

export const TradingViewChart: React.FC<TradingViewChartProps> = ({
  symbol = "BINANCE:BTCUSDT",
  id = "tahliltrade-tv-chart",
}) => {
  const { theme } = useTheme();
  const { t, isRtl } = useTranslation();
  const containerId = "tv-widget-container";
  const [currentSymbol, setCurrentSymbol] = useState(symbol);
  const [searchVal, setSearchVal] = useState("");
  const [interval, setIntervalVal] = useState("D"); // D=Daily, 60=1H, W=1W, M=1M, Y=yearly (represented by range/interval)
  const widgetRef = useRef<any>(null);

  // Sync symbol with prop changes
  useEffect(() => {
    setCurrentSymbol(symbol);
  }, [symbol]);

  const loadChart = (symbolName: string, chartInterval: string) => {
    if (!window.TradingView) return;

    const isLight = theme === "day";

    widgetRef.current = new window.TradingView.widget({
      autosize: true,
      symbol: symbolName,
      interval: chartInterval,
      timezone: "Asia/Tehran",
      theme: isLight ? "light" : "dark",
      style: "1",
      locale: isRtl ? "fa" : "en",
      toolbar_bg: isLight ? "#f8fafc" : "#090d16",
      enable_publishing: false,
      hide_side_toolbar: false,
      allow_symbol_change: true,
      container_id: containerId,
      studies: ["RSI@tv-basicstudies", "MASimple@tv-basicstudies"],
      show_popup_button: true,
      popup_width: "1000",
      popup_height: "650",
    });
  };

  useEffect(() => {
    // Inject TradingView script dynamically if it doesn't exist
    const scriptId = "tradingview-widget-script";
    let script = document.getElementById(scriptId) as HTMLScriptElement;

    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://s3.tradingview.com/tv.js";
      script.async = true;
      script.onload = () => {
        loadChart(currentSymbol, interval);
      };
      document.head.appendChild(script);
    } else {
      if (window.TradingView) {
        loadChart(currentSymbol, interval);
      }
    }

    return () => {
      // Clean up widget reference if needed
      widgetRef.current = null;
    };
  }, [currentSymbol, theme, interval, isRtl]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchVal.trim()) {
      let formatted = searchVal.toUpperCase();
      if (!formatted.includes(":")) {
        formatted = `BINANCE:${formatted}USDT`;
      }
      setCurrentSymbol(formatted);
    }
  };

  const setTimeframe = (tf: string) => {
    setIntervalVal(tf);
  };

  const timeframes = [
    { label: "1H", val: "60" },
    { label: "1D", val: "D" },
    { label: "1W", val: "W" },
    { label: "1M", val: "M" },
  ];

  return (
    <GlassCard id={id} className="p-4 md:p-6 flex flex-col gap-4 w-full h-[550px]">
      {/* Header with search and intervals */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 border-b border-slate-700/20 pb-4">
        <div className="flex items-center gap-3">
          <span className="text-sm font-bold text-slate-300 font-persian">
            {t("tv_chart")}
          </span>
          <div className="bg-[#c5a028]/10 border border-[#c5a028]/30 text-[#c5a028] text-[10px] uppercase tracking-wider px-2 py-0.5 rounded font-mono font-bold animate-pulse">
            {currentSymbol.replace("BINANCE:", "")}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Timeframes */}
          <div className="flex bg-black/40 border border-slate-700/30 rounded-lg p-0.5">
            {timeframes.map((tf) => (
              <button
                key={tf.val}
                onClick={() => setTimeframe(tf.val)}
                className={`
                  px-3 py-1 text-xs rounded-md font-bold transition-all duration-200
                  ${interval === tf.val ? "bg-[#c5a028] text-black" : "text-slate-400 hover:text-slate-200"}
                `}
              >
                {tf.label}
              </button>
            ))}
          </div>

          {/* Search bar */}
          <form onSubmit={handleSearchSubmit} className="flex items-center gap-1.5">
            <input
              type="text"
              value={searchVal}
              onChange={(e) => setSearchVal(e.target.value)}
              placeholder="e.g. BTCUSDT"
              className="bg-black/35 border border-slate-700/40 rounded-lg px-3 py-1 text-xs text-slate-200 focus:outline-none focus:border-[#c5a028]/60 w-28 md:w-36 font-mono"
            />
            <button
              type="submit"
              className="bg-slate-800 hover:bg-slate-750 text-[#c5a028] border border-slate-700/40 px-3 py-1 rounded-lg text-xs font-bold transition-all"
            >
              🔍
            </button>
          </form>
        </div>
      </div>

      {/* Widget Container */}
      <div className="flex-1 w-full rounded-xl overflow-hidden bg-black/40 relative">
        <div id={containerId} className="w-full h-full" />
        {/* Loading fallback overlay if widget not loaded yet */}
        {!window.TradingView && (
          <div className="absolute inset-0 flex flex-col items-center justify-center gap-3 bg-black/70 backdrop-blur-sm">
            <div className="w-8 h-8 rounded-full border-t-2 border-[#c5a028] animate-spin" />
            <span className="text-slate-400 text-xs font-persian">در حال بارگذاری نمودار تردینگ‌ویو...</span>
          </div>
        )}
      </div>
    </GlassCard>
  );
};
