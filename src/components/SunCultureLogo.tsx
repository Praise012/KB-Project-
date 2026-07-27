import React from "react";

interface SunCultureLogoProps {
  className?: string;
  size?: number;
}

export default function SunCultureLogo({ className = "", size = 24 }: SunCultureLogoProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 100 100"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
    >
      {/* Sun Core (Yellow-Orange Radiant Glow) */}
      <circle cx="45" cy="55" r="22" fill="#f26522" className="drop-shadow-[0_0_4px_rgba(242,101,34,0.4)]" />
      
      {/* Sun Rays */}
      <path
        d="M45 15V25M45 85V95M15 55H25M75 55H85M24 34L31 41M69 34L62 41M24 76L31 69M69 76L62 69"
        stroke="#f26522"
        strokeWidth="6"
        strokeLinecap="round"
      />

      {/* Beautiful overlaying agricultural green leaf representing growth & solar irrigation */}
      <path
        d="M45 55C45 55 58 32 78 32C78 32 82 45 72 65C62 85 45 85 45 55Z"
        fill="#139c49"
        className="drop-shadow-[0_2px_4px_rgba(19,156,73,0.3)]"
      />

      {/* Center vein of the leaf */}
      <path
        d="M45 55C52 52 64 45 78 32"
        stroke="#ffffff"
        strokeWidth="3"
        strokeLinecap="round"
        opacity="0.8"
      />
    </svg>
  );
}
