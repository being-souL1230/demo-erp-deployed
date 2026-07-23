import React from "react";

interface SealProps {
  size?: number;
  className?: string;
  /** When true, render in a single ink tone (for dark backgrounds) */
  mono?: "ink" | "paper" | undefined;
  title?: string;
}

/**
 * Inline-SVG recreation of the Dr. Virendra Swarup College of Management
 * Studies circular seal. Drawn with vector paths so it stays crisp at any
 * size and recolors cleanly for light/dark surfaces.
 */
export default function Seal({ size = 72, className = "", mono, title }: SealProps) {
  const ring = mono === "paper" ? "#f3edd9" : mono === "ink" ? "#0b0b0b" : "#0b0b0b";
  const disc = mono ? "transparent" : "#fffdf6";
  const brand = mono === "paper" ? "#f3edd9" : mono === "ink" ? "#0b0b0b" : "#e40d12";
  const text = mono === "paper" ? "#f3edd9" : "#0b0b0b";

  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 200 200"
      className={className}
      role="img"
      aria-label={title || "VSCMS seal"}
      xmlns="http://www.w3.org/2000/svg"
    >
      <title>{title || "Dr. Virendra Swarup College of Management Studies"}</title>

      <defs>
        {/* Top arc for the curved institutional name */}
        <path
          id="vscms-top-arc"
          d="M 22,100 A 78,78 0 0 1 178,100"
          fill="none"
        />
      </defs>

      {/* Outer + inner ring forming the text band */}
      <circle cx="100" cy="100" r="96" fill="none" stroke={ring} strokeWidth="6" />
      <circle cx="100" cy="100" r="66" fill={disc} stroke={ring} strokeWidth="4" />

      {/* Curved institutional name along the top band */}
      <text
        fill={text}
        style={{
          fontFamily: "Archivo, sans-serif",
          fontWeight: 800,
          fontSize: "14.5px",
          letterSpacing: "1.4px",
        }}
      >
        <textPath href="#vscms-top-arc" startOffset="50%" textAnchor="middle">
          DR. VIRENDRA SWARUP COLLEGE OF MANAGEMENT STUDIES
        </textPath>
      </text>

      {/* Flanking dots in the bottom band */}
      <circle cx="50" cy="150" r="4" fill={ring} />
      <circle cx="150" cy="150" r="4" fill={ring} />

      {/* Bottom "B-School" tag, set straight in the lower band */}
      <text
        x="100"
        y="180"
        textAnchor="middle"
        fill={text}
        style={{
          fontFamily: "Archivo, sans-serif",
          fontStyle: "italic",
          fontWeight: 800,
          fontSize: "17px",
          letterSpacing: "0.5px",
        }}
      >
        B-School
      </text>

      {/* Thin lens slivers above and below the wordmark, as in the logo */}
      <path d="M 58,72 Q 100,67 142,72 Q 100,75 58,72 Z" fill={ring} />
      <path d="M 58,130 Q 100,127 142,130 Q 100,135 58,130 Z" fill={ring} />

      {/* The bold red wordmark */}
      <text
        x="100"
        y="114"
        textAnchor="middle"
        fill={brand}
        style={{
          fontFamily: "Anton, Archivo, sans-serif",
          fontSize: "46px",
          letterSpacing: "1px",
        }}
      >
        VSCMS
      </text>
    </svg>
  );
}
