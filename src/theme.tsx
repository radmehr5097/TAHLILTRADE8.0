import React, { createContext, useContext, useState, useEffect } from "react";

export type ThemeMode = "night" | "day" | "fantasy" | "gold" | "luxury";

interface ThemeContextType {
  theme: ThemeMode;
  setTheme: (theme: ThemeMode) => void;
  themeConfig: {
    bgClass: string;
    textClass: string;
    cardBg: string;
    borderClass: string;
    accentClass: string;
    glowClass: string;
    buttonClass: string;
  };
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem("tahliltrade_theme");
    return (saved as ThemeMode) || "luxury";
  });

  const setTheme = (newTheme: ThemeMode) => {
    setThemeState(newTheme);
    localStorage.setItem("tahliltrade_theme", newTheme);
  };

  useEffect(() => {
    // Sync theme to body element for global styling
    const root = document.documentElement;
    root.className = ""; // clear
    root.classList.add(`theme-${theme}`);
    if (theme === "day") {
      root.style.backgroundColor = "#f8fafc";
    } else if (theme === "night") {
      root.style.backgroundColor = "#0f172a";
    } else if (theme === "fantasy") {
      root.style.backgroundColor = "#2e1065";
    } else if (theme === "gold") {
      root.style.backgroundColor = "#000000";
    } else {
      root.style.backgroundColor = "#050505"; // Ultra-Luxury
    }
  }, [theme]);

  // Define styling tokens for each theme mode
  const getThemeConfig = (mode: ThemeMode) => {
    switch (mode) {
      case "night":
        return {
          bgClass: "bg-[#0f172a] text-slate-100",
          textClass: "text-slate-100",
          cardBg: "backdrop-blur-xl bg-[#0f172a]/70 border-[1px] border-cyan-500/20 shadow-lg shadow-cyan-500/5",
          borderClass: "border-cyan-500/20",
          accentClass: "text-cyan-400",
          glowClass: "shadow-[0_0_15px_rgba(34,211,238,0.15)]",
          buttonClass: "bg-cyan-600 hover:bg-cyan-500 text-white shadow-cyan-500/20 hover:shadow-cyan-500/40",
        };
      case "day":
        return {
          bgClass: "bg-[#f8fafc] text-slate-900",
          textClass: "text-slate-900",
          cardBg: "backdrop-blur-xl bg-white/70 border-[1px] border-amber-600/10 shadow-lg shadow-amber-600/5",
          borderClass: "border-amber-600/20",
          accentClass: "text-[#c5a028]",
          glowClass: "shadow-[0_0_15px_rgba(197,160,40,0.15)]",
          buttonClass: "bg-[#c5a028] hover:bg-amber-600 text-white shadow-amber-600/20 hover:shadow-amber-600/40",
        };
      case "fantasy":
        return {
          bgClass: "bg-[#2e1065] text-pink-100",
          textClass: "text-pink-100",
          cardBg: "backdrop-blur-xl bg-[#1d0a3d]/70 border-[1px] border-pink-500/25 shadow-lg shadow-pink-500/5",
          borderClass: "border-pink-500/20",
          accentClass: "text-pink-400",
          glowClass: "shadow-[0_0_15px_rgba(244,114,182,0.15)]",
          buttonClass: "bg-pink-600 hover:bg-pink-500 text-white shadow-pink-500/20 hover:shadow-pink-500/40",
        };
      case "gold":
        return {
          bgClass: "bg-black text-[#ffd700]",
          textClass: "text-[#ffd700]",
          cardBg: "backdrop-blur-xl bg-black/85 border-[1px] border-[#ffd700]/30 shadow-lg shadow-[#ffd700]/5",
          borderClass: "border-[#ffd700]/30",
          accentClass: "text-[#ffd700]",
          glowClass: "shadow-[0_0_20px_rgba(255,215,0,0.25)]",
          buttonClass: "bg-gradient-to-r from-yellow-600 to-amber-500 hover:from-yellow-500 hover:to-amber-400 text-black font-semibold shadow-yellow-500/20 hover:shadow-yellow-500/40",
        };
      case "luxury":
      default:
        return {
          bgClass: "bg-[#050505] text-[#e5e5e5]",
          textClass: "text-[#e5e5e5]",
          cardBg: "backdrop-blur-md bg-[#0f1722]/65 border-[1px] border-[#c5a028]/25 shadow-[0_0_15px_rgba(197,160,40,0.08)]",
          borderClass: "border-[#c5a028]/30",
          accentClass: "text-[#c5a028]",
          glowClass: "shadow-[0_0_25px_rgba(197,160,40,0.12)]",
          buttonClass: "bg-gradient-to-r from-[#c5a028] to-[#9e7e1c] hover:from-[#e5b92e] hover:to-[#c5a028] text-black font-semibold shadow-[#c5a028]/25 hover:shadow-[#c5a028]/45",
        };
    }
  };

  const themeConfig = getThemeConfig(theme);

  return (
    <ThemeContext.Provider value={{ theme, setTheme, themeConfig }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error("useTheme must be used within a ThemeProvider");
  }
  return context;
};
