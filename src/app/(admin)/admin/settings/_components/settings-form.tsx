'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { CheckCircle2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

export function AdminSettingsForm({ initialSettings }: { initialSettings: Record<string, string> }) {
  const router = useRouter();
  const [siteName, setSiteName] = useState(initialSettings.site_name || 'Timhirt Academy');
  const [supportEmail, setSupportEmail] = useState(initialSettings.support_email || 'support@timhirtacademy.et');
  const [bankInstructions, setBankInstructions] = useState(
    initialSettings.bank_instructions || 'Commercial Bank of Ethiopia (CBE), Telebirr Direct, or Awash Bank',
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);

    try {
      const res = await fetch('/api/admin/settings', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          settings: {
            site_name: siteName,
            support_email: supportEmail,
            bank_instructions: bankInstructions,
          },
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error?.message || 'Failed to save settings');
      setSaved(true);
      router.refresh();
    } catch (err: any) {
      setError(err?.message || 'Error saving settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 space-y-5 shadow-sm"
    >
      <div className="space-y-4 text-xs font-mono">
        <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] space-y-1">
          <span className="text-[var(--text-secondary)] uppercase block">Primary Currency</span>
          <div className="font-semibold text-sm text-[var(--text-primary)]">ETB (Ethiopian Birr)</div>
        </div>

        <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] space-y-1">
          <span className="text-[var(--text-secondary)] uppercase block">Active Payment Channels</span>
          <div className="font-semibold text-sm text-[var(--text-primary)]">
            Melapays (Enabled — Telebirr, CBE Birr, Awash, Cards) · Direct Bank Deposit Slip Verification
          </div>
        </div>

        <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] space-y-1">
          <span className="text-[var(--text-secondary)] uppercase block">Video Distribution Pipeline</span>
          <div className="font-semibold text-sm text-[var(--text-primary)]">
            YouTube Unlisted · Bunny.net Stream · Hosted MP4 URL
          </div>
        </div>
      </div>

      <div className="border-t border-[var(--border-default)] pt-5 space-y-4">
        <h2 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
          Configurable Platform Parameters
        </h2>

        {saved && (
          <div className="p-3 bg-[#DCFCE7] border border-[#BBF7D0] text-[#15803D] rounded text-xs font-mono flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 shrink-0" />
            Platform settings saved to database.
          </div>
        )}
        {error && (
          <div className="p-3 bg-red-50 border border-red-200 text-red-700 rounded text-xs font-mono">
            {error}
          </div>
        )}

        <div>
          <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
            Platform Display Name
          </label>
          <Input
            value={siteName}
            onChange={(e) => setSiteName(e.target.value)}
            className="bg-[var(--bg-canvas)] text-sm"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
            Support Contact Email
          </label>
          <Input
            type="email"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
            className="bg-[var(--bg-canvas)] text-sm font-mono"
          />
        </div>

        <div>
          <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
            Bank Transfer Channels Summary
          </label>
          <Input
            value={bankInstructions}
            onChange={(e) => setBankInstructions(e.target.value)}
            className="bg-[var(--bg-canvas)] text-sm"
          />
        </div>

        <div className="flex justify-end pt-2">
          <Button
            type="submit"
            disabled={saving}
            className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono"
          >
            {saving ? 'Saving...' : 'Save Settings'}
          </Button>
        </div>
      </div>
    </form>
  );
}
