import { db } from '@/lib/db';
import type { Metadata } from 'next';
import { Sliders } from 'lucide-react';
import { AdminSettingsForm } from './_components/settings-form';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'System Settings | Admin' };

export default async function AdminSettingsPage() {
  const settings = await db.setting.findMany().catch(() => []);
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
            Platform Settings &amp; Configuration
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Environment flags, default currencies, email gateways, and Melapays payment routing.
          </p>
        </div>

        <AdminSettingsForm initialSettings={settingsMap} />
      </div>
    </div>
  );
}
