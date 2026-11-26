'use client';

import React, { Suspense, useState } from 'react';
import { useSearchParams, useRouter } from 'next/navigation';
import { ShieldCheck, CheckCircle2, ArrowRight, Smartphone, Building2, CreditCard } from 'lucide-react';

function MockCheckoutContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const txRef = searchParams.get('tx_ref') || 'CHP-SIMULATED';
  const [method, setMethod] = useState<'telebirr' | 'cbe' | 'card'>('telebirr');
  const [phone, setPhone] = useState('0911 234 567');
  const [loading, setLoading] = useState(false);

  const handleSimulatePayment = async () => {
    setLoading(true);
    try {
      await fetch('/api/webhooks/melapays', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          event: 'payment.completed',
          data: { tx_ref: txRef, status: 'paid' },
        }),
      });
      // Redirect back with success status
      router.push(`/dashboard?payment_success=true&tx_ref=${txRef}`);
    } catch {
      router.push(`/dashboard?payment_success=true`);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--sand)] flex items-center justify-center p-4">
      <div className="max-w-md w-full bg-[var(--bg)] border-2 border-[var(--sand-2)] rounded-xl shadow-featured p-8 space-y-6">
        {/* Gateway Header */}
        <div className="text-center space-y-2 border-b border-[var(--line)] pb-5">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--brand-50)] text-xs font-semibold text-[var(--brand)]">
            <ShieldCheck className="w-4 h-4" />
            Chapa Payment Gateway (Sandbox Mode)
          </div>
          <h1 className="font-heading text-2xl font-bold text-[var(--brand)]">
            Complete Digital Payment
          </h1>
          <p className="text-xs text-[var(--mut)]">
            Transaction Reference: <code className="font-mono text-[var(--ink)] font-bold">{txRef}</code>
          </p>
        </div>

        {/* Payment Channels */}
        <div className="space-y-3">
          <label className="text-xs font-semibold text-[var(--ink)] block">
            Select Ethiopian Payment Method:
          </label>
          <div className="grid grid-cols-3 gap-2">
            <button
              type="button"
              onClick={() => setMethod('telebirr')}
              className={`p-3 rounded-lg border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                method === 'telebirr'
                  ? 'border-[var(--brand)] bg-[var(--sand)] text-[var(--brand)] font-bold'
                  : 'border-[var(--line)] text-[var(--mut)] hover:border-[var(--slate)]'
              }`}
            >
              <Smartphone className="w-5 h-5 text-[#E65100]" />
              <span>Telebirr</span>
            </button>
            <button
              type="button"
              onClick={() => setMethod('cbe')}
              className={`p-3 rounded-lg border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                method === 'cbe'
                  ? 'border-[var(--brand)] bg-[var(--sand)] text-[var(--brand)] font-bold'
                  : 'border-[var(--line)] text-[var(--mut)] hover:border-[var(--slate)]'
              }`}
            >
              <Building2 className="w-5 h-5 text-[#880E4F]" />
              <span>CBE Birr</span>
            </button>
            <button
              type="button"
              onClick={() => setMethod('card')}
              className={`p-3 rounded-lg border text-xs font-medium flex flex-col items-center gap-1.5 transition-all ${
                method === 'card'
                  ? 'border-[var(--brand)] bg-[var(--sand)] text-[var(--brand)] font-bold'
                  : 'border-[var(--line)] text-[var(--mut)] hover:border-[var(--slate)]'
              }`}
            >
              <CreditCard className="w-5 h-5 text-[var(--brand)]" />
              <span>Cards</span>
            </button>
          </div>
        </div>

        {/* Simulated Prompt */}
        <div className="bg-[var(--sand)] rounded-lg p-4 space-y-2 text-xs">
          <div className="font-semibold text-[var(--brand)]">
            {method === 'telebirr' ? 'Telebirr USSD / QR Push' : method === 'cbe' ? 'CBE Birr Instant Transfer' : 'Debit / Credit Card'}
          </div>
          <div className="text-[var(--mut)]">
            Enter mobile number registered with your financial provider:
          </div>
          <input
            type="text"
            value={phone}
            onChange={(e) => setPhone(e.target.value)}
            className="w-full bg-[var(--bg)] border border-[var(--line)] rounded px-3 py-2 text-xs font-mono"
          />
        </div>

        {/* Action Button */}
        <button
          type="button"
          disabled={loading}
          onClick={handleSimulatePayment}
          className="w-full bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-sm font-semibold py-3 rounded-lg flex items-center justify-center gap-2 transition-colors disabled:opacity-50"
        >
          {loading ? (
            'Authorizing Payment...'
          ) : (
            <>
              Simulate Successful Payment
              <ArrowRight className="w-4 h-4" />
            </>
          )}
        </button>

        <p className="text-[11px] text-center text-[var(--mut)]">
          In production, this directs to Chapa&apos;s 3D-Secure hosted checkout window.
        </p>
      </div>
    </div>
  );
}

export default function MockCheckoutPage() {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[var(--sand)] flex items-center justify-center p-4">Loading simulated gateway...</div>}>
      <MockCheckoutContent />
    </Suspense>
  );
}
