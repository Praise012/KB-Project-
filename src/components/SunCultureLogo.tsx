import React from "react";

interface SunCultureLogoProps {
  className?: string;
  size?: number;
  showText?: boolean;
}

export default function SunCultureLogo({ className = "", size = 28, showText = false }: SunCultureLogoProps) {
  const gradientId = React.useId().replace(/:/g, "_");

  return (
    <div className={`inline-flex items-center gap-2.5 ${showText ? "" : ""}`}>
      <svg
        width={size}
        height={size}
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
      >
        <defs>
          <linearGradient id={gradientId} x1="10%" y1="10%" x2="90%" y2="90%">
            <stop offset="0%" stopColor="#EAB308" />   {/* Sun Yellow */}
            <stop offset="50%" stopColor="#22C55E" />  {/* SunCulture Green */}
            <stop offset="100%" stopColor="#06B6D4" /> {/* Cyan/Teal */}
          </linearGradient>
        </defs>
        
        {/* SunCulture Ring */}
        <circle
          cx="50"
          cy="50"
          r="37"
          stroke={`url(#${gradientId})`}
          strokeWidth="15"
          fill="none"
        />
      </svg>
      
      {showText && (
        <span className="font-sans font-bold tracking-tight text-white text-lg">
          SunCulture
        </span>
      )}
    </div>
  );
}

