import React, { useRef, useState } from "react";

interface GoldenButtonProps {
  children: React.ReactNode;
  onClick?: (e: React.MouseEvent<HTMLButtonElement>) => void;
  className?: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
  id?: string;
}

export const GoldenButton: React.FC<GoldenButtonProps> = ({
  children,
  onClick,
  className = "",
  type = "button",
  disabled = false,
  id,
}) => {
  const buttonRef = useRef<HTMLButtonElement>(null);
  const [rippleStyle, setRippleStyle] = useState<React.CSSProperties>({});

  const handleClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    if (disabled) return;

    if (buttonRef.current) {
      const rect = buttonRef.current.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;

      setRippleStyle({
        left: `${x}px`,
        top: `${y}px`,
        transform: "translate(-50%, -50%) scale(5)",
        opacity: 0,
        transition: "transform 0.6s ease-out, opacity 0.6s ease-out",
      });

      // Reset ripple
      setTimeout(() => {
        setRippleStyle({});
      }, 600);
    }

    if (onClick) onClick(e);
  };

  return (
    <button
      ref={buttonRef}
      id={id}
      type={type}
      disabled={disabled}
      onClick={handleClick}
      className={`
        relative overflow-hidden font-persian font-semibold text-xs md:text-sm py-2 px-5 rounded-xl
        bg-gradient-to-r from-amber-500 via-yellow-400 to-amber-600
        text-black transition-all duration-300 ease-in-out
        border border-yellow-300/30
        hover:shadow-[0_0_20px_rgba(255,215,0,0.45)] hover:scale-[1.03]
        active:scale-[0.97] active:animate-pulse
        disabled:opacity-50 disabled:pointer-events-none
        ${className}
      `}
    >
      <span className="relative z-10 flex items-center justify-center gap-2">
        {children}
      </span>

      {/* Luxury Golden Ripple Element */}
      {rippleStyle.left && (
        <span
          className="absolute rounded-full bg-yellow-200/50 pointer-events-none"
          style={{
            position: "absolute",
            width: "30px",
            height: "30px",
            ...rippleStyle,
          }}
        />
      )}
    </button>
  );
};
