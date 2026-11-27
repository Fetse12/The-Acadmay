'use client';

import React, { useEffect } from 'react';
import Link from 'next/link';
import { AlertTriangle, RefreshCw, Home } from 'lucide-react';

interface ErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

export default function ErrorBoundary({ error, reset }: ErrorProps) {
  useEffect(() => {
    // Log error securely without exposing PII
    console.error('[Application Error Boundary caught error]:', {
      message: error?.message,
      digest: error?.digest,
    });
  }, [error]);

  return (
    <div className="min-h-[75vh] flex flex-col items-center justify-center bg-[var(--bg)] text-[var(--ink)] px-6 py-16">
      <div className="max-w-md w-full text-center space-y-6">
        <div className="w-14 h-14 rounded-full bg-red-50 text-red-600 border border-red-200 flex items-center justify-center mx-auto">
          <AlertTriangle className="w-7 h-7" aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <h1 className="font-heading text-2xl font-bold tracking-tight text-[var(--brand)]">
            Something unexpected occurred
          </h1>
          <p className="text-xs text-[var(--mut)] leading-relaxed">
            An unexpected error occurred while rendering this view. Your progress and credentials remain completely secure.
          </p>
          {error?.digest && (
            <p className="text-[11px] font-mono text-[var(--slate)] pt-1">
              Diagnostic Reference: {error.digest}
            </p>
          )}
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
          <button
            type="button"
            onClick={() => reset()}
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-4 py-2.5 rounded-[4px] transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Try Again</span>
          </button>
          <Link
            href="/"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--brand)] text-[var(--ink)] text-xs font-semibold px-4 py-2.5 rounded-[4px] transition-colors no-underline"
          >
            <Home className="w-3.5 h-3.5" aria-hidden="true" />
            <span>Return Home</span>
          </Link>
        </div>
      </div>
    </div>
  );
}
