import React from 'react';
import Link from 'next/link';

interface WordmarkProps {
  className?: string;
  name?: string;
}

export function Wordmark({ className = '', name = 'The Academy' }: WordmarkProps) {
  return (
    <Link href="/" className={`inline-flex flex-col items-start select-none group ${className}`}>
      <span className="font-heading text-2xl font-normal tracking-tight text-[var(--ink)] leading-none">
        {name}
      </span>
      {/* Hand-drawn underline stroke */}
      <svg
        viewBox="0 0 160 8"
        className="w-28 sm:w-36 h-2 text-[var(--ink)] mt-0.5"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M2,4 Q40,7 80,4 T158,5"
          stroke="currentColor"
          strokeWidth="2.2"
          strokeLinecap="round"
        />
      </svg>
    </Link>
  );
}
