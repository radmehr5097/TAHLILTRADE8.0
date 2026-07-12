import React from "react";
import { useTheme } from "../theme";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  onClick?: () => void;
  id?: string;
}

export const GlassCard: React.FC<GlassCardProps> = ({
  children,
  className = "",
  onClick,
  id,
}) => {
  const { themeConfig } = useTheme();

  return (
    <div
      id={id}
      onClick={onClick}
      className={`
        rounded-2xl transition-all duration-300 backdrop-blur-xl
        ${themeConfig.cardBg}
        ${onClick ? "cursor-pointer hover:scale-[1.01] hover:border-amber-500/40 active:scale-[0.99]" : ""}
        ${className}
      `}
    >
      {children}
    </div>
  );
};
