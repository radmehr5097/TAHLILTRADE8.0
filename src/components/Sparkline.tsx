import React from "react";

interface SparklineProps {
  prices: number[];
  width?: number;
  height?: number;
}

export const Sparkline: React.FC<SparklineProps> = ({
  prices = [],
  width = 100,
  height = 36,
}) => {
  if (prices.length < 2) return null;

  const min = Math.min(...prices);
  const max = Math.max(...prices);
  const range = max - min === 0 ? 1 : max - min;

  // Determine points
  const points = prices
    .map((price, index) => {
      const x = (index / (prices.length - 1)) * width;
      // SVG coordinates: 0 is top, so we subtract normalized value from height
      const y = height - ((price - min) / range) * (height - 4) - 2;
      return `${x},${y}`;
    })
    .join(" ");

  const isUp = prices[prices.length - 1] >= prices[0];
  const strokeColor = isUp ? "#10b981" : "#f43f5e"; // Emerald-500 vs Rose-500
  const gradientId = `sparkline-grad-${Math.random().toString(36).substr(2, 9)}`;

  // Generate fill polygon points to create a smooth ambient gradient underneath
  const fillPoints = `0,${height} ${points} ${width},${height}`;

  return (
    <div className="relative" style={{ width, height }}>
      <svg width={width} height={height} className="overflow-visible">
        <defs>
          <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor={strokeColor} stopOpacity="0.3" />
            <stop offset="100%" stopColor={strokeColor} stopOpacity="0.0" />
          </linearGradient>
        </defs>

        {/* Ambient Area Fill under Sparkline */}
        <polygon points={fillPoints} fill={`url(#${gradientId})`} />

        {/* The Sparkline Path itself */}
        <polyline
          fill="none"
          stroke={strokeColor}
          strokeWidth="1.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          points={points}
        />

        {/* Animated pulsing target on the last point */}
        {prices.length > 0 && (
          <circle
            cx={width}
            cy={height - ((prices[prices.length - 1] - min) / range) * (height - 4) - 2}
            r="2"
            fill={strokeColor}
            className="animate-ping"
            style={{ transformOrigin: "right" }}
          />
        )}
      </svg>
    </div>
  );
};
