import React, { useState, useEffect } from "react";
import { TranslationProvider, useTranslation } from "./i18n";
import { ThemeProvider, useTheme } from "./theme";
import { ThreeBg } from "./components/ThreeBg";
import { LED, SignalLights } from "./components/LED";
import { TradingViewChart } from "./components/TradingViewChart";
import { SignalCard } from "./components/SignalCard";
import { RiskCalculator } from "./components/RiskCalculator";
import { Top40Table } from "./components/Top40Table";
import { AIChat } from "./components/AIChat";
import { OnboardingTour } from "./components/OnboardingTour";
import { ProfileModal } from "./components/ProfileModal";
import { AuthModal } from "./components/AuthModal";
import { GuestLockPopup } from "./components/GuestLockPopup";
import { GlassCard } from "./components/GlassCard";
import { GoldenButton } from "./components/GoldenButton";
import { auth, db } from "./firebase";
import { onAuthStateChanged } from "firebase/auth";
import { doc, getDoc, setDoc, updateDoc } from "firebase/firestore";
import { motion } from "motion/react";

// Dnd-kit imports for module reordering
import {
  DndContext,
  closestCenter,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
  DragEndEvent,
} from "@dnd-kit/core";
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  verticalListSortingStrategy,
  useSortable,
} from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";

// Define pricing types
interface TickerAsset {
  symbol: string;
  name: string;
  price: number;
  change24h: number;
  icon: string;
}

function MainApp() {
  const { t, lang, setLang, isRtl } = useTranslation();
  const { theme, setTheme, themeConfig } = useTheme();

  // User auth and Firestore records states
  const [user, setUser] = useState<any>(null);
  const [userDoc, setUserDoc] = useState<any>(null);
  const [isAuthOpen, setIsAuthOpen] = useState(false);
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isGuestLockOpen, setIsGuestLockOpen] = useState(false);
  const [isOnboardingOpen, setIsOnboardingOpen] = useState(false);

  // Global data states
  const [fngData, setFngData] = useState({ value: 64, classification: "Greed" });
  const [globalStats, setGlobalStats] = useState({
    cryptos: "2.4M+",
    exchanges: "750+",
    marketCap: "$2.45T",
    vol24h: "$85.4B",
    btcDom: "54.2%",
    ethDom: "17.8%",
  });

  // Real-time prices state
  const [tickerPrices, setTickerPrices] = useState<Record<string, { price: number; change: number }>>({
    PAXG: { price: 2350, change: 0.45 },
    BTC: { price: 62800, change: 1.5 },
    DXY: { price: 104.5, change: -0.12 },
    XAG: { price: 30.5, change: 1.12 },
    ETH: { price: 3450, change: -0.8 },
    SOL: { price: 142.5, change: 5.4 },
    XRP: { price: 0.58, change: -1.2 },
  });

  // Selected asset for triggering active chart / AI analysis
  const [selectedAsset, setSelectedAsset] = useState<{
    symbol: string;
    name: string;
    price: number;
    change: number;
  } | null>(null);

  // Core system signal lights
  const [systemLights, setSystemLights] = useState({
    long: "GREEN" as any,
    mid: "YELLOW" as any,
    short: "GREEN" as any,
  });

  // Trade targets state
  const [scalpSignals, setScalpSignals] = useState<any>(undefined);
  const [swingSignals, setSwingSignals] = useState<any>(undefined);
  const [positionSignals, setPositionSignals] = useState<any>(undefined);

  // Dashboard Draggable Modules List
  const [modulesOrder, setModulesOrder] = useState<string[]>([
    "TVChart",
    "Top40Table",
    "AIChat",
    "SignalCards",
    "RiskCalculator",
    "Support",
  ]);

  const [expandedModules, setExpandedModules] = useState<Record<string, boolean>>({
    TVChart: true,
    Top40Table: true,
    AIChat: true,
    SignalCards: true,
    RiskCalculator: true,
    Support: true,
  });

  // DND Kit setup
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 8 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates })
  );

  // Monitor user login
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (currentUser) => {
      setUser(currentUser);
      if (currentUser) {
        await refreshUserDoc(currentUser.uid);
      } else {
        setUserDoc(null);
        // Start tour for first-time guests
        const tourComplete = localStorage.getItem("tahliltrade_onboarding_complete");
        if (!tourComplete) {
          setIsOnboardingOpen(true);
        }
      }
    });
    return unsub;
  }, []);

  const refreshUserDoc = async (uid?: string) => {
    const activeUid = uid || auth.currentUser?.uid;
    if (!activeUid) return;

    try {
      const userDocRef = doc(db, "users", activeUid);
      const docSnap = await getDoc(userDocRef);
      if (docSnap.exists()) {
        const data = docSnap.data();
        setUserDoc(data);

        // Sync local settings to Contexts
        if (data.settings?.language) setLang(data.settings.language);
        if (data.settings?.theme) setTheme(data.settings.theme);

        // Sync layouts
        if (data.dashboard_layout) {
          const sorted = Object.entries(data.dashboard_layout)
            .sort((a: any, b: any) => a[1].order - b[1].order)
            .map(([key]) => key);
          if (sorted.length > 0) setModulesOrder(sorted);

          const expansions: Record<string, boolean> = {};
          Object.entries(data.dashboard_layout).forEach(([key, val]: any) => {
            expansions[key] = val.expanded !== false;
          });
          setExpandedModules(expansions);
        }

        // Onboarding check
        if (!data.onboarding_complete) {
          setIsOnboardingOpen(true);
        }
      }
    } catch (e) {
      console.error(e);
    }
  };

  // Fetch Global Stats and FNG Indicator
  useEffect(() => {
    const fetchIndicators = async () => {
      try {
        const [fngRes, statsRes] = await Promise.all([
          fetch("/api/fng"),
          fetch("/api/coingecko/stats"),
        ]);
        if (fngRes.ok) {
          const fng = await fngRes.json();
          setFngData({
            value: parseInt(fng.data[0].value, 10),
            classification: fng.data[0].value_classification,
          });
        }
        if (statsRes.ok) {
          const stats = await statsRes.json();
          const data = stats.data;
          setGlobalStats({
            cryptos: `${(data.active_cryptocurrencies / 1e6).toFixed(1)}M+`,
            exchanges: `${data.markets}+`,
            marketCap: `$${(data.total_market_cap.usd / 1e12).toFixed(2)}T`,
            vol24h: `$${(data.total_volume.usd / 1e9).toFixed(1)}B`,
            btcDom: `${data.market_cap_percentage.btc.toFixed(1)}%`,
            ethDom: `${data.market_cap_percentage.eth.toFixed(1)}%`,
          });
        }
      } catch (err) {
        console.error("Error fetching market indicators:", err);
      }
    };
    fetchIndicators();
    const interval = setInterval(fetchIndicators, 60000);
    return () => clearInterval(interval);
  }, []);

  // Real-time Binance WebSocket Ticker Stream
  useEffect(() => {
    const ws = new WebSocket("wss://stream.binance.com:9443/ws/!ticker@arr");

    ws.onmessage = (event) => {
      try {
        const rawArr = JSON.parse(event.data);
        if (Array.isArray(rawArr)) {
          const updates: Record<string, { price: number; change: number }> = {};

          rawArr.forEach((item) => {
            const sym = item.s;
            // Filter target crypto pairs
            if (sym === "BTCUSDT") {
              updates.BTC = { price: parseFloat(item.c), change: parseFloat(item.P) };
            } else if (sym === "ETHUSDT") {
              updates.ETH = { price: parseFloat(item.c), change: parseFloat(item.P) };
            } else if (sym === "SOLUSDT") {
              updates.SOL = { price: parseFloat(item.c), change: parseFloat(item.P) };
            } else if (sym === "XRPUSDT") {
              updates.XRP = { price: parseFloat(item.c), change: parseFloat(item.P) };
            } else if (sym === "PAXGUSDT") {
              updates.PAXG = { price: parseFloat(item.c), change: parseFloat(item.P) };
            }
          });

          setTickerPrices((prev) => {
            const newPrices = { ...prev };
            Object.keys(updates).forEach((k) => {
              newPrices[k] = updates[k];
            });

            // Fluctuate SLV and DXY slightly for simulated liveliness on ticks
            newPrices.DXY = {
              price: prev.DXY.price + (Math.random() - 0.5) * 0.005,
              change: prev.DXY.change,
            };
            newPrices.XAG = {
              price: prev.XAG.price + (Math.random() - 0.5) * 0.002,
              change: prev.XAG.change,
            };

            return newPrices;
          });
        }
      } catch (e) {
        // Safe parser error catch
      }
    };

    ws.onerror = () => {
      console.warn("Binance Ticker WebSocket disconnected. Fluctuating fallbacks gracefully.");
    };

    return () => ws.close();
  }, []);

  const handleDragEnd = async (event: DragEndEvent) => {
    const { active, over } = event;
    if (over && active.id !== over.id) {
      const oldIndex = modulesOrder.indexOf(active.id as string);
      const newIndex = modulesOrder.indexOf(over.id as string);
      const newOrder = arrayMove(modulesOrder, oldIndex, newIndex);
      setModulesOrder(newOrder);

      // Persist in Firestore
      if (auth.currentUser) {
        try {
          const layoutUpdates: Record<string, any> = {};
          newOrder.forEach((id, index) => {
            layoutUpdates[`dashboard_layout.${id}.order`] = index;
          });
          const userDocRef = doc(db, "users", auth.currentUser.uid);
          await updateDoc(userDocRef, layoutUpdates);
        } catch (e) {
          console.error(e);
        }
      }
    }
  };

  const handleToggleExpand = async (id: string) => {
    const updatedVal = !expandedModules[id];
    setExpandedModules((prev) => ({ ...prev, [id]: updatedVal }));

    if (auth.currentUser) {
      try {
        const userDocRef = doc(db, "users", auth.currentUser.uid);
        await updateDoc(userDocRef, {
          [`dashboard_layout.${id}.expanded`]: updatedVal,
        });
      } catch (e) {
        console.error(e);
      }
    }
  };

  const handleMoveUp = async (id: string) => {
    const idx = modulesOrder.indexOf(id);
    if (idx > 0) {
      const newOrder = [...modulesOrder];
      const temp = newOrder[idx - 1];
      newOrder[idx - 1] = newOrder[idx];
      newOrder[idx] = temp;
      setModulesOrder(newOrder);

      if (auth.currentUser) {
        try {
          const layoutUpdates: Record<string, any> = {};
          newOrder.forEach((item, index) => {
            layoutUpdates[`dashboard_layout.${item}.order`] = index;
          });
          await updateDoc(doc(db, "users", auth.currentUser.uid), layoutUpdates);
        } catch (e) {
          console.error(e);
        }
      }
    }
  };

  const handleMoveDown = async (id: string) => {
    const idx = modulesOrder.indexOf(id);
    if (idx < modulesOrder.length - 1) {
      const newOrder = [...modulesOrder];
      const temp = newOrder[idx + 1];
      newOrder[idx + 1] = newOrder[idx];
      newOrder[idx] = temp;
      setModulesOrder(newOrder);

      if (auth.currentUser) {
        try {
          const layoutUpdates: Record<string, any> = {};
          newOrder.forEach((item, index) => {
            layoutUpdates[`dashboard_layout.${item}.order`] = index;
          });
          await updateDoc(doc(db, "users", auth.currentUser.uid), layoutUpdates);
        } catch (e) {
          console.error(e);
        }
      }
    }
  };

  const handleTickerClick = (asset: TickerAsset) => {
    if (userDoc || !guestMode) {
      setSelectedAsset({
        symbol: asset.symbol,
        name: asset.name,
        price: asset.price,
        change: asset.change24h,
      });
      // Scroll to AI Chat
      const chatEl = document.getElementById("tahliltrade-ai-chat");
      if (chatEl) {
        chatEl.scrollIntoView({ behavior: "smooth", block: "center" });
      }
    } else {
      setIsGuestLockOpen(true);
    }
  };

  // Safe mapping of live prices for Quick Asset Grid
  const tickerAssets: TickerAsset[] = [
    { symbol: "BINANCE:PAXGUSDT", name: "طلا (Gold)", price: tickerPrices.PAXG.price, change24h: tickerPrices.PAXG.change, icon: "🥇" },
    { symbol: "DXY", name: "شاخص دلار (DXY)", price: tickerPrices.DXY.price, change24h: tickerPrices.DXY.change, icon: "💵" },
    { symbol: "BINANCE:BTCUSDT", name: "بیت‌کوین (BTC)", price: tickerPrices.BTC.price, change24h: tickerPrices.BTC.change, icon: "₿" },
    { symbol: "BINANCE:ETHUSDT", name: "اتریوم (ETH)", price: tickerPrices.ETH.price, change24h: tickerPrices.ETH.change, icon: "⟠" },
    { symbol: "BINANCE:SOLUSDT", name: "سولانا (SOL)", price: tickerPrices.SOL.price, change24h: tickerPrices.SOL.change, icon: "◎" },
    { symbol: "BINANCE:XRPUSDT", name: "ریپل (XRP)", price: tickerPrices.XRP.price, change24h: tickerPrices.XRP.change, icon: "✕" },
    { symbol: "BINANCE:XAGUSDT", name: "نقره (Silver)", price: tickerPrices.XAG.price, change24h: tickerPrices.XAG.change, icon: "🥈" },
  ];

  const guestMode = !user;

  // Iran Time active hours detection (11-13 & 18-21)
  const isSupportActive = () => {
    try {
      // Get Iran time
      const options = { timeZone: "Asia/Tehran", hour: "numeric" as const, hour12: false };
      const formatter = new Intl.DateTimeFormat("en-US", options);
      const tehranHour = parseInt(formatter.format(new Date()), 10);
      return (tehranHour >= 11 && tehranHour <= 13) || (tehranHour >= 18 && tehranHour <= 21);
    } catch (e) {
      return true;
    }
  };

  // Draggable Module wrapper
  const SortableModule: React.FC<{ id: string; children: React.ReactNode; title: string }> = ({
    id,
    children,
    title,
  }) => {
    const { attributes, listeners, setNodeRef, transform, transition, isDragging } = useSortable({ id });
    const isExpanded = expandedModules[id];

    const style = {
      transform: CSS.Transform.toString(transform),
      transition,
      opacity: isDragging ? 0.35 : 1,
    };

    return (
      <div ref={setNodeRef} style={style} className="relative flex flex-col w-full group/module">
        {/* Drag Handle & Reorder Controller Left Rail (Desktop style) */}
        <div className="absolute top-4 left-4 z-40 hidden group-hover/module:flex items-center gap-1.5 bg-black/50 border border-slate-700/40 p-1 rounded-lg">
          <button
            onClick={() => handleMoveUp(id)}
            title="Move Up"
            className="text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer p-0.5"
          >
            ▲
          </button>
          <button
            onClick={() => handleMoveDown(id)}
            title="Move Down"
            className="text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer p-0.5"
          >
            ▼
          </button>
          <div
            {...attributes}
            {...listeners}
            title="Drag to reorder"
            className="text-slate-400 hover:text-slate-100 cursor-grab active:cursor-grabbing font-bold text-xs p-0.5"
          >
            ⠿
          </div>
          <button
            onClick={() => handleToggleExpand(id)}
            title={isExpanded ? "Collapse" : "Expand"}
            className="text-[10px] text-slate-400 hover:text-slate-200 cursor-pointer p-0.5"
          >
            {isExpanded ? "—" : "⬜"}
          </button>
        </div>

        {/* Mobile Header Collapse/Arrows Controller (RTL aligned) */}
        <div className="flex md:hidden items-center justify-between p-2 px-4 bg-black/20 rounded-xl border border-slate-700/10 mb-1">
          <span className="text-xs font-bold font-persian text-slate-400">{title}</span>
          <div className="flex items-center gap-3">
            <button onClick={() => handleMoveUp(id)} className="text-[10px] text-slate-400">▲</button>
            <button onClick={() => handleMoveDown(id)} className="text-[10px] text-slate-400">▼</button>
            <button onClick={() => handleToggleExpand(id)} className="text-xs text-[#c5a028] font-bold">
              {isExpanded ? "بستن ▲" : "نمایش ▼"}
            </button>
          </div>
        </div>

        {/* Module body wrapper */}
        {isExpanded ? (
          <div className="w-full h-full">{children}</div>
        ) : (
          <GlassCard className="p-4 flex items-center justify-between">
            <span className="text-xs font-bold text-slate-400 font-persian">{title}</span>
            <button onClick={() => handleToggleExpand(id)} className="text-xs text-[#c5a028] font-semibold font-persian">
              باز کردن و نمایش کامل
            </button>
          </GlassCard>
        )}
      </div>
    );
  };

  return (
    <div className={`relative min-h-screen ${themeConfig.bgClass} overflow-x-hidden pb-16 transition-colors duration-500`}>
      {/* 3D background */}
      <ThreeBg />

      {/* HEADER BAR (Ticker) */}
      <div className="sticky top-0 z-40 bg-black/75 border-b border-slate-800/80 backdrop-blur-md overflow-hidden h-11 flex items-center w-full">
        <div className="flex animate-ticker whitespace-nowrap gap-12 select-none items-center">
          {/* Double map list to guarantee seamless infinite cycling layout scroll */}
          {[...tickerAssets, ...tickerAssets, ...tickerAssets].map((asset, idx) => {
            const isPositive = asset.change24h >= 0;
            return (
              <div
                key={idx}
                onClick={() => handleTickerClick(asset)}
                className="inline-flex items-center gap-2 cursor-pointer hover:bg-slate-800/40 px-3 py-1 rounded-lg transition-all"
              >
                <span className="text-sm">{asset.icon}</span>
                <span className="text-xs font-bold font-persian text-slate-200">{asset.name.split(" ")[0]}</span>
                <span className="text-xs font-mono font-bold text-slate-200">${asset.price.toFixed(2)}</span>
                <span
                  className={`
                    text-[10px] font-mono font-bold rounded-md px-1.5 py-0.2
                    ${isPositive ? "bg-emerald-500/10 text-emerald-400" : "bg-rose-500/10 text-rose-400"}
                  `}
                >
                  {isPositive ? "+" : ""}
                  {asset.change24h.toFixed(2)}%
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* SYSTEM HERO CONTAINER */}
      <header id="tahliltrade-header" className="max-w-7xl mx-auto px-4 md:px-8 pt-8 pb-4 flex flex-col items-center text-center relative z-10 gap-2.5">
        <div className="flex items-center gap-3">
          {/* User profile avatar / Login button */}
          {guestMode ? (
            <GoldenButton onClick={() => setIsAuthOpen(true)} className="py-1 px-4 text-xs font-bold shadow-lg">
              {t("login_btn")} 🔑
            </GoldenButton>
          ) : (
            <button
              onClick={() => setIsProfileOpen(true)}
              className="w-10 h-10 rounded-full border border-[#c5a028] bg-slate-800 hover:scale-105 active:scale-95 transition-all overflow-hidden flex items-center justify-center text-slate-400 text-lg shadow-[0_0_12px_rgba(197,160,40,0.15)]"
            >
              {userDoc?.avatar ? (
                <img src={userDoc.avatar} alt="Avatar" className="w-full h-full object-cover" referrerpolicy="no-referrer" />
              ) : (
                <span>👤</span>
              )}
            </button>
          )}

          {/* Title branding */}
          <h1 className="text-3xl md:text-5xl font-cinzel font-extrabold text-transparent bg-clip-text bg-gradient-to-r from-yellow-500 via-amber-300 to-yellow-600 animate-pulse-gold tracking-widest">
            {t("app_title")}
          </h1>
        </div>

        <h2 className="text-[10px] md:text-xs text-transparent bg-clip-text bg-gradient-to-r from-slate-400 to-slate-200 uppercase tracking-widest font-mono font-semibold">
          {t("tagline")}
        </h2>
        <p className="text-[10px] md:text-xs text-slate-400 font-persian mt-0.5 max-w-lg leading-relaxed">
          {t("subtitle")}
        </p>

        {/* Global CoinMarketCap Stats Row */}
        <div className="mt-2 py-2 px-4 md:px-6 rounded-2xl bg-black/45 border border-slate-800/40 backdrop-blur-md inline-flex flex-wrap justify-center gap-3 sm:gap-6 text-[10px] text-slate-400 font-mono tracking-wider">
          <span>Cryptos: <strong className="text-slate-200">{globalStats.cryptos}</strong></span>
          <span className="text-slate-700">|</span>
          <span>Exchanges: <strong className="text-slate-200">{globalStats.exchanges}</strong></span>
          <span className="text-slate-700">|</span>
          <span>Market Cap: <strong className="text-[#c5a028] font-bold">{globalStats.marketCap}</strong></span>
          <span className="text-slate-700">|</span>
          <span>24h Vol: <strong className="text-slate-200">{globalStats.vol24h}</strong></span>
          <span className="text-slate-700">|</span>
          <span>BTC Dom: <strong className="text-orange-400">{globalStats.btcDom}</strong></span>
          <span className="text-slate-700">|</span>
          <span>ETH Dom: <strong className="text-indigo-400">{globalStats.ethDom}</strong></span>
        </div>
      </header>

      {/* DASHBOARD LAYOUT STAGE */}
      <main className="max-w-7xl mx-auto px-4 md:px-8 grid grid-cols-1 lg:grid-cols-12 gap-6 relative z-10">
        {/* Left column grid: Stats & Toggles */}
        <div className="lg:col-span-3 flex flex-col gap-6">
          {/* Fear and Greed Index Widget */}
          <GlassCard className="p-4 md:p-5 flex flex-col gap-4">
            <h4 className="text-xs font-bold text-slate-400 font-persian text-right border-b border-slate-700/10 pb-2">
              📊 {t("fng_index")}
            </h4>
            <div className="flex flex-col items-center gap-2 text-center font-persian">
              <span className="text-4xl md:text-5xl font-extrabold font-mono text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-emerald-400">
                {fngData.value}
              </span>
              <span className="text-xs font-bold text-slate-200">
                {fngData.classification === "Greed"
                  ? t("fng_greed")
                  : fngData.classification === "Extreme Greed"
                  ? t("fng_extreme_greed")
                  : fngData.classification === "Fear"
                  ? t("fng_fear")
                  : fngData.classification === "Extreme Fear"
                  ? t("fng_extreme_fear")
                  : t("fng_neutral")}
              </span>

              {/* CMC-style 5-LED dynamic display */}
              <div className="flex gap-2 bg-black/40 p-2 rounded-xl border border-slate-700/15 mt-1 w-full justify-center">
                <LED color={fngData.value <= 20 ? "RED" : "OFF"} size="sm" label="E-Fear" />
                <LED color={fngData.value > 20 && fngData.value <= 35 ? "RED" : "OFF"} size="sm" label="Fear" />
                <LED color={fngData.value > 35 && fngData.value <= 55 ? "YELLOW" : "OFF"} size="sm" label="Neutral" />
                <LED color={fngData.value > 55 && fngData.value <= 78 ? "GREEN" : "OFF"} size="sm" label="Greed" />
                <LED color={fngData.value > 78 ? "GREEN" : "OFF"} size="sm" label="E-Greed" isBlinking />
              </div>
            </div>
          </GlassCard>

          {/* Quick Assets Icons Grid (Section 4) */}
          <GlassCard className="p-4 md:p-5 flex flex-col gap-3">
            <h4 className="text-xs font-bold text-slate-400 font-persian text-right border-b border-slate-700/10 pb-2">
              ⚡ دسترسی سریع استراتژیک
            </h4>
            <div className="grid grid-cols-2 gap-2 mt-1">
              {tickerAssets.slice(0, 6).map((asset, index) => {
                const liveData = tickerPrices[asset.symbol.includes("BTC") ? "BTC" : asset.symbol.includes("ETH") ? "ETH" : asset.symbol.includes("SOL") ? "SOL" : asset.symbol.includes("XRP") ? "XRP" : asset.symbol.includes("PAXG") ? "PAXG" : "DXY"];
                const isPos = liveData ? liveData.change >= 0 : true;

                return (
                  <button
                    key={index}
                    onClick={() => handleTickerClick(asset)}
                    className="flex flex-col items-center justify-center p-3 rounded-xl bg-black/30 border border-slate-700/15 hover:border-[#c5a028]/55 hover:shadow-[0_0_12px_rgba(197,160,40,0.15)] transition-all cursor-pointer font-persian text-center group/card"
                  >
                    <span className="text-lg group-hover/card:scale-115 transition-transform">{asset.icon}</span>
                    <span className="text-[10px] font-bold text-slate-200 mt-1">{asset.name.split(" ")[0]}</span>
                    <span className="text-[9px] font-mono text-slate-500 mt-0.5">
                      ${liveData ? liveData.price.toFixed(1) : asset.price.toFixed(1)}
                    </span>
                    {/* Compact Signal Lights indicator */}
                    <div className="flex gap-1 bg-black/50 p-1 rounded-md border border-slate-700/15 mt-2 scale-[0.85]">
                      <LED color={isPos ? "GREEN" : "RED"} size="sm" />
                      <LED color="YELLOW" size="sm" />
                      <LED color={isPos ? "GREEN" : "RED"} size="sm" isBlinking />
                    </div>
                  </button>
                );
              })}
            </div>
          </GlassCard>

          {/* Quick Support / Active hour Widget */}
          <GlassCard id="tahliltrade-support" className="p-4 md:p-5 flex flex-col gap-4 font-persian">
            <h4 className="text-xs font-bold text-slate-400 text-right border-b border-slate-700/10 pb-2">
              💬 {t("support_title")}
            </h4>
            <div className="flex flex-col gap-3 text-right">
              <div className="flex items-center justify-between bg-black/35 p-2.5 rounded-xl border border-slate-700/15">
                <span className="text-[10px] text-slate-400">{t("active_hours")}</span>
                <span
                  className={`
                    text-[10px] font-bold flex items-center gap-1.5
                    ${isSupportActive() ? "text-emerald-400" : "text-slate-500"}
                  `}
                >
                  {isSupportActive() ? t("support_status_active") : t("support_status_inactive")}
                </span>
              </div>

              <div className="flex flex-col gap-2 mt-1">
                <a
                  href="tel:09138665345"
                  className="w-full py-2 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/40 rounded-xl text-center text-xs font-semibold text-[#c5a028] transition-all flex items-center justify-center gap-2"
                >
                  📞 {t("contact_analyst")}
                </a>
                <a
                  href="https://t.me/Digitalmarkket"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2 bg-slate-800/50 hover:bg-slate-800 border border-slate-700/40 rounded-xl text-center text-xs font-semibold text-sky-400 transition-all flex items-center justify-center gap-2"
                >
                  💬 {t("telegram_pv")}
                </a>
              </div>
            </div>
          </GlassCard>
        </div>

        {/* Right column dashboard: Drag-reorder modules stage */}
        <div className="lg:col-span-9 flex flex-col gap-6">
          <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={handleDragEnd}>
            <SortableContext items={modulesOrder} strategy={verticalListSortingStrategy}>
              {modulesOrder.map((moduleId) => {
                let moduleContent: React.ReactNode = null;
                let moduleTitle = "";

                if (moduleId === "TVChart") {
                  moduleTitle = t("tv_chart");
                  moduleContent = <TradingViewChart symbol={selectedAsset?.symbol || "BINANCE:BTCUSDT"} />;
                } else if (moduleId === "Top40Table") {
                  moduleTitle = t("top_40");
                  moduleContent = (
                    <Top40Table
                      onSelectAsset={(asset) => setSelectedAsset(asset)}
                      guestMode={guestMode}
                      onShowGuestLock={() => setIsGuestLockOpen(true)}
                    />
                  );
                } else if (moduleId === "AIChat") {
                  moduleTitle = t("ai_analyst");
                  moduleContent = (
                    <AIChat
                      selectedAsset={selectedAsset}
                      onUpdateSignals={(lights, scalp, swing, position) => {
                        setSystemLights(lights);
                        setScalpSignals(scalp);
                        setSwingSignals(swing);
                        setPositionSignals(position);
                      }}
                      guestMode={guestMode}
                      onShowGuestLock={() => setIsGuestLockOpen(true)}
                      onRefreshUserDoc={refreshUserDoc}
                      userDoc={userDoc}
                    />
                  );
                } else if (moduleId === "SignalCards") {
                  moduleTitle = t("signals_title");
                  moduleContent = (
                    <SignalCard
                      assetName={selectedAsset?.name || "بیت‌کوین"}
                      scalp={scalpSignals}
                      swing={swingSignals}
                      position={positionSignals}
                    />
                  );
                } else if (moduleId === "RiskCalculator") {
                  moduleTitle = t("calculator_title");
                  moduleContent = (
                    <RiskCalculator
                      defaultEntryPrice={selectedAsset?.price}
                      defaultStopLoss={selectedAsset ? selectedAsset.price * 0.98 : undefined}
                      defaultTakeProfit={selectedAsset ? selectedAsset.price * 1.04 : undefined}
                    />
                  );
                } else if (moduleId === "Support") {
                  moduleTitle = t("promo_title");
                  moduleContent = (
                    <div id="tahliltrade-promo" className="w-full">
                      {/* Premium 3D Promo Card */}
                      <motion.div
                        whileHover={{ rotateY: 5, rotateX: 5, scale: 1.01 }}
                        transition={{ duration: 0.3 }}
                        className="p-5 md:p-6 rounded-2xl bg-gradient-to-r from-[#c5a028]/10 via-[#c5a028]/5 to-black/40 border border-[#c5a028]/35 shadow-[0_0_15px_rgba(197,160,40,0.1)] flex flex-col md:flex-row items-center justify-between gap-4 text-right font-persian"
                      >
                        <div className="flex flex-col gap-1.5 flex-1 pr-1">
                          <span className="text-[#c5a028] font-bold text-xs">🎨 {t("promo_title")}</span>
                          <p className="text-slate-300 text-xs leading-relaxed mt-0.5">
                            {t("promo_desc")}
                          </p>
                        </div>
                        <a
                          href="https://t.me/TASVIRETO"
                          target="_blank"
                          rel="noopener noreferrer"
                          className="px-5 py-2 rounded-xl bg-[#c5a028] hover:bg-amber-500 text-black text-xs font-bold transition-all whitespace-nowrap"
                        >
                          📢 عضویت در تلگرام @TASVIRETO
                        </a>
                      </motion.div>
                    </div>
                  );
                }

                return (
                  <SortableModule key={moduleId} id={moduleId} title={moduleTitle}>
                    {moduleContent}
                  </SortableModule>
                );
              })}
            </SortableContext>
          </DndContext>
        </div>
      </main>

      {/* FOOTER */}
      <footer className="max-w-7xl mx-auto px-4 md:px-8 mt-12 pt-8 border-t border-slate-700/20 text-center relative z-10 flex flex-col gap-1.5 text-slate-500 text-xs font-persian">
        <p className="font-semibold text-slate-400">
          {t("designer")}
        </p>
        <p className="font-mono text-[10px]">
          {t("copyright")}
        </p>
      </footer>

      {/* GUEST MODE GLASS LOCK POPUP */}
      <GuestLockPopup
        isOpen={isGuestLockOpen}
        onClose={() => setIsGuestLockOpen(false)}
        onOpenAuth={() => setIsAuthOpen(true)}
      />

      {/* AUTHMODAL MODAL */}
      <AuthModal isOpen={isAuthOpen} onClose={() => setIsAuthOpen(false)} />

      {/* PROFILE HUB MODAL */}
      <ProfileModal
        isOpen={isProfileOpen}
        onClose={() => setIsProfileOpen(false)}
        onRestartTour={() => {
          setIsProfileOpen(false);
          setIsOnboardingOpen(true);
        }}
        userDoc={userDoc}
        onRefreshUserDoc={refreshUserDoc}
      />

      {/* ONBOARDING SPOTLIGHT WALKTHROUGH TOUR */}
      <OnboardingTour isOpen={isOnboardingOpen} onClose={() => setIsOnboardingOpen(false)} />
    </div>
  );
}

export default function App() {
  return (
    <TranslationProvider>
      <ThemeProvider>
        <MainApp />
      </ThemeProvider>
    </TranslationProvider>
  );
}
