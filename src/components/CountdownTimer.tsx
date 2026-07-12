import React, { useState, useEffect } from "react";
import { useTranslation } from "../i18n";

interface CountdownTimerProps {
  initialSeconds?: number;
  onExpire?: () => void;
}

export const CountdownTimer: React.FC<CountdownTimerProps> = ({
  initialSeconds = 60,
  onExpire,
}) => {
  const { t, isRtl } = useTranslation();
  const [seconds, setSeconds] = useState(initialSeconds);

  useEffect(() => {
    // Reset timer when initialSeconds changes
    setSeconds(initialSeconds);
  }, [initialSeconds]);

  useEffect(() => {
    if (seconds <= 0) {
      if (onExpire) onExpire();
      return;
    }

    const interval = setInterval(() => {
      setSeconds((prev) => prev - 1);
    }, 1000);

    return () => clearInterval(interval);
  }, [seconds, onExpire]);

  const percentage = (seconds / initialSeconds) * 100;

  if (seconds <= 0) {
    return (
      <div className="flex items-center gap-2 bg-rose-950/45 border border-rose-800/40 rounded-lg px-2.5 py-1 text-rose-400 font-medium text-xs font-persian animate-pulse">
        <span>⚠️</span>
        <span>{t("window_closed")}</span>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-3 bg-amber-950/30 border border-amber-600/20 rounded-lg px-3 py-1 text-xs">
      <span className="text-amber-400 font-persian">{t("countdown")}</span>
      <div className="relative w-8 h-8 flex items-center justify-center font-mono font-bold text-amber-300">
        <svg className="absolute inset-0 w-full h-full -rotate-90">
          <circle
            cx="16"
            cy="16"
            r="12"
            stroke="rgba(217, 119, 6, 0.15)"
            strokeWidth="2.5"
            fill="transparent"
          />
          <circle
            cx="16"
            cy="16"
            r="12"
            stroke="#c5a028"
            strokeWidth="2.5"
            fill="transparent"
            strokeDasharray={75.3}
            strokeDashoffset={75.3 - (75.3 * percentage) / 100}
            className="transition-all duration-1000 ease-linear"
          />
        </svg>
        <span className="z-10">{seconds}s</span>
      </div>
    </div>
  );
};
