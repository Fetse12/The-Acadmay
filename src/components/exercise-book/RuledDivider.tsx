import React from 'react';

interface RuledDividerProps {
  major?: boolean;
  className?: string;
}

export function RuledDivider({ major = false, className = '' }: RuledDividerProps) {
  return (
    <hr
      className={`border-0 w-full ${
        major ? 'h-[2px] bg-[var(--ink)]' : 'h-[1px] bg-[var(--rule)]'
      } ${className}`}
    />
  );
}
