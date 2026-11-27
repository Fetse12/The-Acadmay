'use client';

import React from 'react';
import { Printer } from 'lucide-react';

export function PrintCertificateButton() {
  return (
    <button
      type="button"
      onClick={() => window.print()}
      className="inline-flex items-center gap-2 px-4 py-2 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold rounded-[4px] transition-colors shadow-subtle print:hidden"
    >
      <Printer className="w-4 h-4" />
      <span>Print / Save PDF</span>
    </button>
  );
}
