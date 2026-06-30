import React from 'react';

interface LogoProps {
  className?: string;
  showText?: boolean;
  showCurvedSlogan?: boolean;
  color?: string; // e.g. 'white', 'brand' or hex
}

export const Logo: React.FC<LogoProps> = ({
  className = "w-8 h-8",
  showText = false,
  showCurvedSlogan = true,
  color = "currentColor"
}) => {
  // Use unique ID prefix to avoid clip-path conflicts if multiple instances render
  const clipId = React.useId().replace(/:/g, "-");

  return (
    <svg 
      viewBox={showText ? "0 0 100 115" : "0 0 100 100"} 
      className={className}
      fill="none" 
      xmlns="http://www.w3.org/2000/svg"
      style={{ color }}
    >
      <defs>
        {/* Clip path to keep hills and waves exactly inside the capsule */}
        <clipPath id={`capsule-clip-${clipId}`}>
          <rect x="30" y="32" width="40" height="64" rx="20" ry="20" />
        </clipPath>

        {/* Text path for the curved slogan on top */}
        {showCurvedSlogan && (
          <path 
            id={`text-curve-${clipId}`} 
            d="M 16,50 A 34,34 0 0,1 84,50" 
            fill="none" 
          />
        )}
      </defs>

      {/* Curved slogan */}
      {showCurvedSlogan && (
        <text 
          fill="currentColor" 
          fontSize="4.4" 
          fontWeight="800" 
          className="select-none font-sans"
          letterSpacing="0.3"
        >
          <textPath href={`#text-curve-${clipId}`} startOffset="50%" textAnchor="middle">
            UM NOVO CONCEITO DE SABOR E QUALIDADE!
          </textPath>
        </text>
      )}

      {/* Main Capsule Outline */}
      <rect 
        x="30" 
        y="32" 
        width="40" 
        height="64" 
        rx="20" 
        ry="20" 
        stroke="currentColor" 
        strokeWidth="4" 
        fill="none" 
      />

      {/* Elements inside the capsule */}
      <g clipPath={`url(#capsule-clip-${clipId})`}>
        {/* Background Hill */}
        <path 
          d="M 42,66 C 50,52 60,45 70,54" 
          stroke="currentColor" 
          strokeWidth="3.5" 
          strokeLinecap="round" 
        />
        
        {/* Foreground Hill */}
        <path 
          d="M 30,65 C 36,54 48,54 64,74" 
          stroke="currentColor" 
          strokeWidth="3.5" 
          strokeLinecap="round" 
        />

        {/* Waves at the bottom */}
        {/* Wave 1 */}
        <path 
          d="M 30,73 Q 40,69 50,73 Q 60,77 70,73" 
          stroke="currentColor" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
        />
        {/* Wave 2 */}
        <path 
          d="M 30,80 Q 40,76 50,80 Q 60,84 70,80" 
          stroke="currentColor" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
        />
        {/* Wave 3 */}
        <path 
          d="M 32,87 Q 41,83 50,87 Q 59,91 68,87" 
          stroke="currentColor" 
          strokeWidth="2.5" 
          strokeLinecap="round" 
        />
      </g>

      {/* TABOLAC Text under the logo (visible if showText is true) */}
      {showText && (
        <text 
          x="50" 
          y="112" 
          fill="currentColor" 
          fontSize="11" 
          fontWeight="900" 
          textAnchor="middle" 
          className="select-none font-sans"
          letterSpacing="0.5"
        >
          TABOLAC
        </text>
      )}
    </svg>
  );
};
