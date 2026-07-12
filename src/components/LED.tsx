import React from "react";

export type LEDColor = "GREEN" | "RED" | "YELLOW" | "OFF";

interface LEDProps {
  color: LEDColor;
  isBlinking?: boolean;
  size?: "sm" | "md" | "lg";
  label?: string;
}

export const LED: React.FC<LEDProps> = ({
  color,
  isBlinking = false,
  size = "md",
  label,
}) => {
  const sizeClasses = {
    sm: "w-2.5 h-2.5",
    md: "w-3.5 h-3.5",
    lg: "w-5 h-5",
  };

  const colorClasses = {
    GREEN: "bg-emerald-500 text-emerald-400 border-emerald-400/50 shadow-[0_0_8px_rgba(16,185,129,0.7)]",
    RED: "bg-rose-500 text-rose-400 border-rose-400/50 shadow-[0_0_8px_rgba(244,63,94,0.7)]",
    YELLOW: "bg-amber-400 text-amber-300 border-amber-300/50 shadow-[0_0_8px_rgba(251,191,36,0.7)]",
    OFF: "bg-slate-700/60 text-slate-500 border-slate-600 shadow-none",
  };

  return (
    <div className="flex flex-col items-center justify-center gap-1">
      <div
        className={`
          rounded-full border-[1.5px] transition-all duration-300
          ${sizeClasses[size]} 
          ${colorClasses[color]}
          ${isBlinking && color !== "OFF" ? "animate-led-blink" : ""}
        `}
      />
      {label && (
        <span className="text-[10px] font-medium text-slate-400/90 whitespace-nowrap">
          {label}
        </span>
      )}
    </div>
  );
};

interface SignalLightsProps {
  long: LEDColor;
  mid: LEDColor;
  short: LEDColor;
  shortBlinking?: boolean;
  labels?: { long: string; mid: string; short: string };
}

export const SignalLights: React.FC<SignalLightsProps> = ({
  long,
  mid,
  short,
  shortBlinking = true,
  labels,
}) => {
  return (
    <div className="flex items-center gap-3 bg-black/30 border border-slate-700/30 rounded-lg p-1.5 px-3 backdrop-blur-sm">
      <LED color={long} isBlinking={false} label={labels?.long || "L-Term"} />
      <div className="w-[1px] h-6 bg-slate-700/50" />
      <LED color={mid} isBlinking={false} label={labels?.mid || "M-Term"} />
      <div className="w-[1px] h-6 bg-slate-700/50" />
      <LED color={short} isBlinking={shortBlinking} label={labels?.short || "S-Term"} />
    </div>
  );
};
