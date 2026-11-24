'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';

export function CertificateLookupForm({ defaultCode = '' }: { defaultCode?: string }) {
  const [code, setCode] = useState(defaultCode);
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (trimmed) {
      router.push(`/verify/${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle">
      <form onSubmit={handleSubmit} className="flex items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mut)]" />
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder="Enter 12-character code (e.g. ACAD-2026-ETH9821)"
            required
            className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[4px] pl-9 pr-3 py-2.5 text-xs font-mono uppercase text-[var(--ink)] placeholder:normal-case placeholder:text-[var(--mut)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
          />
        </div>
        <button
          type="submit"
          className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-4 py-2.5 rounded-[4px] transition-colors"
        >
          Verify Code
        </button>
      </form>
    </div>
  );
}
