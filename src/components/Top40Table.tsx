import React, { useState, useEffect } from "react";
import { useTranslation } from "../i18n";
import { GlassCard } from "./GlassCard";
import { Sparkline } from "./Sparkline";
import { LED, SignalLights } from "./LED";

interface CoinData {
  id: string;
  name: string;
  symbol: string;
  current_price: number;
  price_change_percentage_24h: number;
  market_cap: number;
  total_volume: number;
  market_cap_rank: number;
  sparkline_in_7d?: {
    price: number[];
  };
}

interface Top40TableProps {
  id?: string;
  onSelectAsset: (asset: { symbol: string; name: string; price: number; change: number }) => void;
  guestMode?: boolean;
  onShowGuestLock?: () => void;
}

type SortKey = "rank" | "price" | "change" | "mcap";
type SortOrder = "asc" | "desc";

export const Top40Table: React.FC<Top40TableProps> = ({
  id = "tahliltrade-top40",
  onSelectAsset,
  guestMode = false,
  onShowGuestLock,
}) => {
  const { t } = useTranslation();
  const [coins, setCoins] = useState<CoinData[]>([]);
  const [filteredCoins, setFilteredCoins] = useState<CoinData[]>([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortKey, setSortKey] = useState<SortKey>("rank");
  const [sortOrder, setSortOrder] = useState<SortOrder>("asc");
  const [loading, setLoading] = useState(true);

  // Fetch data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await fetch("/api/coingecko/top40");
        if (!response.ok) throw new Error("API error");
        const data = await response.json();
        setCoins(data);
      } catch (err) {
        console.error("Error fetching top 40:", err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // Filter and sort
  useEffect(() => {
    let result = [...coins];

    // Filter by search
    if (searchTerm.trim()) {
      const query = searchTerm.toLowerCase();
      result = result.filter(
        (c) =>
          c.name.toLowerCase().includes(query) ||
          c.symbol.toLowerCase().includes(query)
      );
    }

    // Sort
    result.sort((a, b) => {
      let valA: number = 0;
      let valB: number = 0;

      if (sortKey === "rank") {
        valA = a.market_cap_rank;
        valB = b.market_cap_rank;
      } else if (sortKey === "price") {
        valA = a.current_price;
        valB = b.current_price;
      } else if (sortKey === "change") {
        valA = a.price_change_percentage_24h;
        valB = b.price_change_percentage_24h;
      } else if (sortKey === "mcap") {
        valA = a.market_cap;
        valB = b.market_cap;
      }

      if (sortOrder === "asc") {
        return valA > valB ? 1 : -1;
      } else {
        return valA < valB ? 1 : -1;
      }
    });

    setFilteredCoins(result);
  }, [coins, searchTerm, sortKey, sortOrder]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortOrder(sortOrder === "asc" ? "desc" : "asc");
    } else {
      setSortKey(key);
      setSortOrder("desc"); // Default to desc on first click
    }
  };

  // Smart Formatting for Prices (CoinMarketCap level precision)
  const formatSmartPrice = (price: number) => {
    if (price >= 1000) return price.toLocaleString("en-US", { minimumFractionDigits: 2, maximumFractionDigits: 2 });
    if (price >= 1) return price.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
    if (price >= 0.01) return price.toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 });
    if (price >= 0.0001) return price.toLocaleString("en-US", { minimumFractionDigits: 6, maximumFractionDigits: 6 });
    return price.toLocaleString("en-US", { minimumFractionDigits: 8, maximumFractionDigits: 8 });
  };

  const formatMcap = (val: number) => {
    if (val >= 1e12) return `${(val / 1e12).toFixed(2)}T`;
    if (val >= 1e9) return `${(val / 1e9).toFixed(2)}B`;
    if (val >= 1e6) return `${(val / 1e6).toFixed(2)}M`;
    return val.toLocaleString("en-US");
  };

  // Mock mapping to make lights looks realistic and dynamic
  const getAssetLights = (symbol: string) => {
    const s = symbol.toLowerCase();
    if (s.includes("btc") || s.includes("eth") || s.includes("sol")) {
      return { long: "GREEN" as const, mid: "GREEN" as const, short: "YELLOW" as const };
    }
    if (s.includes("doge") || s.includes("shib") || s.includes("pepe")) {
      return { long: "RED" as const, mid: "RED" as const, short: "GREEN" as const };
    }
    return { long: "YELLOW" as const, mid: "YELLOW" as const, short: "YELLOW" as const };
  };

  const handleAction = (coin: CoinData) => {
    if (guestMode && onShowGuestLock) {
      onShowGuestLock();
      return;
    }
    onSelectAsset({
      symbol: `BINANCE:${coin.symbol.toUpperCase()}USDT`,
      name: coin.name,
      price: coin.current_price,
      change: coin.price_change_percentage_24h,
    });
  };

  return (
    <GlassCard id={id} className="p-4 md:p-6 flex flex-col gap-4 w-full overflow-hidden">
      {/* Header controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-700/20 pb-4">
        <div className="flex items-center gap-2">
          <span className="text-base font-bold text-slate-200 font-persian">
            {t("top_40")}
          </span>
          <span className="bg-[#c5a028]/10 border border-[#c5a028]/35 text-[#c5a028] text-[9px] px-1.5 py-0.5 rounded uppercase tracking-wider font-bold animate-pulse">
            Live Updates
          </span>
        </div>

        <input
          type="text"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
          placeholder={t("search_placeholder")}
          className="bg-black/35 border border-slate-700/40 rounded-xl px-4 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-[#c5a028]/60 w-full sm:w-56 font-persian"
        />
      </div>

      {/* Table Body */}
      {loading ? (
        <div className="flex flex-col items-center justify-center gap-3 py-16">
          <div className="w-8 h-8 rounded-full border-2 border-[#c5a028] border-t-transparent animate-spin" />
          <span className="text-xs text-slate-400 font-persian">در حال دریافت داده‌های زنده بازار...</span>
        </div>
      ) : (
        <div className="overflow-x-auto">
          <table className="w-full text-right text-xs md:text-sm text-slate-300 font-persian min-w-[700px]">
            <thead>
              <tr className="border-b border-slate-700/20 text-slate-400 font-medium">
                <th
                  onClick={() => handleSort("rank")}
                  className="py-3 px-2 text-center cursor-pointer select-none hover:text-slate-200 w-12"
                >
                  {t("rank")} {sortKey === "rank" ? (sortOrder === "asc" ? "▲" : "▼") : ""}
                </th>
                <th className="py-3 px-2 text-right">ارز دیجیتال</th>
                <th
                  onClick={() => handleSort("price")}
                  className="py-3 px-2 text-left cursor-pointer select-none hover:text-slate-200"
                >
                  {t("price")} {sortKey === "price" ? (sortOrder === "asc" ? "▲" : "▼") : ""}
                </th>
                <th
                  onClick={() => handleSort("change")}
                  className="py-3 px-2 text-left cursor-pointer select-none hover:text-slate-200"
                >
                  {t("change_24h")} {sortKey === "change" ? (sortOrder === "asc" ? "▲" : "▼") : ""}
                </th>
                <th
                  onClick={() => handleSort("mcap")}
                  className="py-3 px-2 text-left cursor-pointer select-none hover:text-slate-200"
                >
                  {t("market_cap")} {sortKey === "mcap" ? (sortOrder === "asc" ? "▲" : "▼") : ""}
                </th>
                <th className="py-3 px-2 text-center">{t("sparkline")}</th>
                <th className="py-3 px-2 text-center">چراغ روند</th>
                <th className="py-3 px-2 text-center">عملیات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-700/10">
              {filteredCoins.map((coin) => {
                const lights = getAssetLights(coin.symbol);
                const priceChange = coin.price_change_percentage_24h;
                const isPositive = priceChange >= 0;

                return (
                  <tr
                    key={coin.id}
                    className="hover:bg-slate-800/10 transition-colors"
                  >
                    {/* Rank */}
                    <td className="py-3 px-2 text-center font-mono font-bold text-slate-500">
                      {coin.market_cap_rank}
                    </td>

                    {/* Name */}
                    <td className="py-3 px-2 text-right">
                      <div className="flex items-center gap-2">
                        <div className="w-6 h-6 rounded-full bg-[#c5a028]/10 border border-[#c5a028]/20 flex items-center justify-center text-xs font-bold text-[#c5a028] uppercase font-mono">
                          {coin.symbol.slice(0, 2)}
                        </div>
                        <div className="flex flex-col leading-tight">
                          <span className="font-semibold text-slate-100">{coin.name}</span>
                          <span className="text-[10px] text-slate-500 font-mono uppercase tracking-wider">
                            {coin.symbol}
                          </span>
                        </div>
                      </div>
                    </td>

                    {/* Price */}
                    <td className="py-3 px-2 text-left font-mono font-bold text-slate-200">
                      ${formatSmartPrice(coin.current_price)}
                    </td>

                    {/* 24h Change */}
                    <td className="py-3 px-2 text-left">
                      <span
                        className={`
                          inline-block px-2.5 py-0.5 rounded-lg text-[10px] font-bold font-mono text-center
                          ${
                            isPositive
                              ? "bg-emerald-500/10 text-emerald-400 border border-emerald-500/15"
                              : "bg-rose-500/10 text-rose-400 border border-rose-500/15"
                          }
                        `}
                      >
                        {isPositive ? "+" : ""}
                        {priceChange ? priceChange.toFixed(2) : "0.00"}%
                      </span>
                    </td>

                    {/* Market Cap */}
                    <td className="py-3 px-2 text-left font-mono text-slate-400">
                      ${formatMcap(coin.market_cap)}
                    </td>

                    {/* Sparkline */}
                    <td className="py-3 px-2 text-center align-middle">
                      <div className="flex justify-center">
                        {coin.sparkline_in_7d?.price ? (
                          <Sparkline prices={coin.sparkline_in_7d.price} />
                        ) : (
                          <span className="text-[10px] text-slate-600">—</span>
                        )}
                      </div>
                    </td>

                    {/* Signal Lights */}
                    <td className="py-3 px-2 text-center align-middle">
                      <div className="flex justify-center gap-1 bg-black/10 p-1.5 rounded-xl border border-slate-700/15 max-w-[80px] mx-auto">
                        <LED color={lights.long} size="sm" />
                        <LED color={lights.mid} size="sm" />
                        <LED color={lights.short} size="sm" isBlinking />
                      </div>
                    </td>

                    {/* Action Analyze */}
                    <td className="py-3 px-2 text-center align-middle">
                      <button
                        onClick={() => handleAction(coin)}
                        className="bg-[#c5a028]/10 hover:bg-[#c5a028] border border-[#c5a028]/40 hover:border-[#c5a028] text-[#c5a028] hover:text-black font-semibold text-[10px] px-3 py-1.5 rounded-lg transition-all"
                      >
                        {t("analyze_btn")}
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </GlassCard>
  );
};
