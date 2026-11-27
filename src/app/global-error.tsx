'use client';

import React, { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error('[Global System Error]:', error);
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen bg-[#FDFBF7] text-[#1E293B] flex items-center justify-center p-6 font-sans">
        <div className="max-w-md w-full bg-white border border-[#E2E8F0] rounded-[8px] p-8 text-center space-y-6 shadow-sm">
          <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 flex items-center justify-center mx-auto text-xl font-bold">
            !
          </div>
          <div className="space-y-2">
            <h1 className="text-xl font-bold text-[#1D3557]">System Error</h1>
            <p className="text-xs text-[#64748B]">
              A critical layout error occurred. Please refresh or return to the main portal.
            </p>
          </div>
          <button
            type="button"
            onClick={() => reset()}
            className="w-full bg-[#1D3557] hover:bg-[#152741] text-white text-xs font-semibold py-2.5 px-4 rounded-[4px] transition-colors"
          >
            Reload Application
          </button>
        </div>
      </body>
    </html>
  );
}
