'use client';
import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Settings, CheckCircle2 } from 'lucide-react';
import { useI18n, type SupportedLanguage } from '@/lib/i18n';

export default function SettingsPage() {
  const { setLanguage } = useI18n();
  const [name, setName] = useState('');
  const [bio, setBio] = useState('');
  const [locale, setLocale] = useState<SupportedLanguage>('en');
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [statusMessage, setStatusMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  useEffect(() => {
    let active = true;
    fetch('/api/profile', { cache: 'no-store' })
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!active || !data?.user) return;
        setName(data.user.name || '');
        setBio(data.user.bio || '');
        if (data.user.locale && ['en', 'am', 'om', 'ti'].includes(data.user.locale)) {
          setLocale(data.user.locale as SupportedLanguage);
        }
      })
      .catch(() => null)
      .finally(() => {
        if (active) setLoadingProfile(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setStatusMessage(null);
    try {
      const res = await fetch('/api/profile', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name || undefined, bio, locale }),
      });
      if (!res.ok) throw new Error('Failed to update profile');
      setLanguage(locale);
      setStatusMessage({ text: 'Preferences updated successfully.', type: 'success' });
    } catch (err: unknown) {
      setStatusMessage({ text: (err as Error).message || 'Update failed', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-2xl mx-auto space-y-8">
        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <Settings className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Account Preferences
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Learner Profile Settings
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Manage your display name, biographical notes, and preferred interface dialect.
          </p>
        </div>

        {statusMessage && (
          <div
            className={`p-3 rounded-[6px] text-xs font-mono flex items-center gap-2 ${
              statusMessage.type === 'success'
                ? 'bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]'
                : 'bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]'
            }`}
          >
            {statusMessage.type === 'success' && <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
            {statusMessage.text}
          </div>
        )}

        <form onSubmit={handleSave} className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 space-y-5 shadow-sm">
          <div>
            <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
              Full Legal / Display Name
            </label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              disabled={loadingProfile}
              placeholder="e.g. Abebe Bekele"
              className="bg-[var(--bg-canvas)] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
              Biography &amp; Learning Objectives
            </label>
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              disabled={loadingProfile}
              rows={4}
              placeholder="Tell instructors and fellow scholars about your background..."
              className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
              Preferred Language
            </label>
            <select
              value={locale}
              onChange={(e) => setLocale(e.target.value as SupportedLanguage)}
              disabled={loadingProfile}
              className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] px-3 py-2 text-sm text-[var(--text-primary)] font-mono"
            >
              <option value="en">English (Primary)</option>
              <option value="am">Amharic (አማርኛ)</option>
              <option value="om">Afaan Oromoo</option>
              <option value="ti">Tigrinya (ትግርኛ)</option>
            </select>
          </div>

          <div className="pt-4 border-t border-[var(--border-default)] flex justify-end">
            <Button
              type="submit"
              disabled={saving || loadingProfile}
              className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono px-5 py-2.5 rounded-[6px]"
            >
              {saving ? 'Updating...' : 'Save Profile Changes'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
