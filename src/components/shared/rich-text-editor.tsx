'use client';
import React from 'react';

export function RichTextEditor({
  value,
  onChange,
  placeholder,
}: {
  value?: string;
  onChange?: (val: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="border rounded-md overflow-hidden bg-background">
      <div className="bg-muted px-3 py-1.5 border-b flex gap-2 text-xs font-mono text-muted-foreground">
        <span>Bold</span>
        <span>Italic</span>
        <span>List</span>
        <span>Link</span>
      </div>
      <textarea
        value={value}
        onChange={(e) => onChange?.(e.target.value)}
        placeholder={placeholder ?? 'Write formatted text here...'}
        className="w-full p-3 text-sm focus:outline-none min-h-[150px]"
      />
    </div>
  );
}
