import { db } from '@/lib/db';
import type { Metadata } from 'next';
import { Sliders } from 'lucide-react';

export const metadata: Metadata = { title: 'System Settings | Admin' };

export default async function AdminSettingsPage() {
  const settings = await db.setting.findMany();
  const settingsMap: Record<string, string> = {};
  for (const s of settings) {
    settingsMap[s.key] = s.value;
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <Sliders className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Global Parameters
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Platform Settings & Configuration
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Environment flags, default currencies, email gateways, and payment routing.
          </p>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 space-y-6 shadow-sm">
          <div className="space-y-4 text-xs font-mono">
            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] space-y-1">
              <span className="text-[var(--text-secondary)] uppercase block">Platform Identity</span>
              <div className="font-semibold text-sm text-[var(--text-primary)]">
                {process.env.NEXT_PUBLIC_APP_NAME ?? 'The Academy'}
              </div>
            </div>

            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] space-y-1">
              <span className="text-[var(--text-secondary)] uppercase block">Primary Currency</span>
              <div className="font-semibold text-sm text-[var(--text-primary)]">
                ETB (Ethiopian Birr)
              </div>
            </div>

            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] space-y-1">
              <span className="text-[var(--text-secondary)] uppercase block">Payment Gateways</span>
              <div className="font-semibold text-sm text-[var(--text-primary)]">
                Chapa (Enabled) · Telebirr (Staged)
              </div>
            </div>

            <div className="p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] space-y-1">
              <span className="text-[var(--text-secondary)] uppercase block">Video Distribution Pipeline</span>
              <div className="font-semibold text-sm text-[var(--text-primary)]">
                YouTube Unlisted (Phase 1) → Bunny.net Stream (Configured)
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
