import React from 'react';

interface TibebBorderProps {
  className?: string;
}

export function TibebBorder({ className = '' }: TibebBorderProps) {
  return (
    <div
      className={`w-full h-2.5 opacity-80 ${className}`}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg width='24' height='10' viewBox='0 0 24 10' fill='none' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M0 5L6 0L12 5L6 10L0 5Z' fill='%238FA0CC'/%3E%3Cpath d='M12 5L18 0L24 5L18 10L12 5Z' fill='%238FA0CC'/%3E%3Ccircle cx='6' cy='5' r='1.5' fill='%231D2F6F'/%3E%3Ccircle cx='18' cy='5' r='1.5' fill='%231D2F6F'/%3E%3C/svg%3E")`,
        backgroundRepeat: 'repeat-x',
        backgroundSize: '24px 10px',
      }}
      aria-hidden="true"
    />
  );
}
