import React from 'react';

interface TeacherTickProps {
  className?: string;
  size?: number;
}

export function TeacherTick({ className = 'text-[var(--tick)]', size = 20 }: TeacherTickProps) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={`inline-block flex-shrink-0 ${className}`}
      aria-label="Completed"
    >
      {/* Hand-drawn slightly uneven 2px stroke */}
      <path
        d="M4.5 12.8L9.2 18.2C9.5 18.5 10.1 18.4 10.4 18.0L20.2 5.5"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
