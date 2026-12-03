import React from "react";

export default function OfpptLogo({
  showTagline = true,
  size = "md",
}: {
  showTagline?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const iconSize = size === "sm" ? "w-8 h-5" : size === "lg" ? "w-14 h-9" : "w-11 h-7";
  const titleClass = size === "sm" ? "text-sm" : size === "lg" ? "text-xl" : "text-base";

  return (
    <div className="inline-flex items-center gap-3 select-none">
      {/* OFPPT 3-Diamond Interlocking Emblem */}
      <svg
        viewBox="0 0 64 38"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={`${iconSize} shrink-0 drop-shadow-[0_0_12px_rgba(0,163,255,0.35)]`}
        aria-hidden="true"
      >
        {/* Left Green Diamond */}
        <path
          d="M14 5L26 19L14 33L2 19L14 5Z"
          stroke="#22C55E"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* Middle Cyan Diamond */}
        <path
          d="M32 5L44 19L32 33L20 19L32 5Z"
          stroke="#06B6D4"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
        {/* Right Royal Blue Diamond */}
        <path
          d="M50 5L62 19L50 33L38 19L50 5Z"
          stroke="#0088FF"
          strokeWidth="4.5"
          strokeLinejoin="round"
        />
      </svg>

      <div className="leading-tight">
        <div className={`font-black tracking-tight text-white ${titleClass}`}>
          OFPPT
        </div>
        {showTagline && (
          <div className="text-[10px] italic text-[#9AB0C7] tracking-wide">
            Partenaire de votre avenir
          </div>
        )}
      </div>
    </div>
  );
}
