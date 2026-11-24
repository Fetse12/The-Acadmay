import React from 'react';

interface GradeCircleProps {
  score: number;
  total: number;
  passed?: boolean;
  className?: string;
}

export function GradeCircle({ score, total, passed = true, className = '' }: GradeCircleProps) {
  const strokeColor = passed ? 'var(--tick)' : 'var(--pen)';
  
  return (
    <div className={`relative inline-flex items-center justify-center p-3 select-none ${className}`}>
      {/* Hand-drawn irregular ellipse SVG */}
      <svg
        viewBox="0 0 100 70"
        className="w-24 h-18 absolute inset-0"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12,34 C11,16 35,8 55,8 C76,8 90,18 88,36 C86,52 68,62 46,62 C26,62 13,50 12,34 Z"
          stroke={strokeColor}
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {/* Score in Young Serif */}
      <span className="font-heading text-2xl font-normal tracking-tight relative z-10" style={{ color: strokeColor }}>
        {score}/{total}
      </span>
    </div>
  );
}
