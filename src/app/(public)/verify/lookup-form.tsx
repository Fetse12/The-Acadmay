'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Search } from 'lucide-react';
import { useI18n } from '@/lib/i18n/context';

export function CertificateLookupForm({ defaultCode = '' }: { defaultCode?: string }) {
  const [code, setCode] = useState(defaultCode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const router = useRouter();
  const { dict } = useI18n();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = code.trim().toUpperCase();
    if (trimmed) {
      setIsSubmitting(true);
      router.push(`/verify/${encodeURIComponent(trimmed)}`);
    }
  };

  return (
    <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle print:hidden">
      <form onSubmit={handleSubmit} className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-[var(--mut)]" />
          <input
            type="text"
            value={code}
            onChange={(e) => setCode(e.target.value)}
            placeholder={dict.verify.inputPlaceholder}
            required
            className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[4px] pl-9 pr-3 py-2.5 text-xs font-mono uppercase text-[var(--ink)] placeholder:normal-case placeholder:text-[var(--mut)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
          />
        </div>
        <button
          type="submit"
          disabled={isSubmitting || !code.trim()}
          className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] disabled:opacity-50 text-white text-xs font-semibold px-5 py-2.5 rounded-[4px] transition-colors whitespace-nowrap"
        >
          {isSubmitting ? 'Verifying...' : dict.verify.lookupButton}
        </button>
      </form>
    </div>
  );
}
