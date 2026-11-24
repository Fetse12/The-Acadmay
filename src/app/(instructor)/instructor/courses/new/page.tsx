'use client';
import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import { ArrowLeft, Sparkles } from 'lucide-react';

export default function NewCoursePage() {
  const router = useRouter();
  const [title, setTitle] = useState('');
  const [subtitle, setSubtitle] = useState('');
  const [description, setDescription] = useState('');
  const [level, setLevel] = useState('beginner');
  const [priceMinor, setPriceMinor] = useState(0);
  const [isFree, setIsFree] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/instructor/courses', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          subtitle: subtitle || undefined,
          description,
          level,
          priceMinor: isFree ? 0 : Number(priceMinor),
        }),
      });

      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.error?.message || 'Failed to create course');
      }

      const data = await res.json();
      const courseId = data.course?.id || data.id;
      router.push(`/instructor/courses/${courseId}/edit`);
    } catch (err: unknown) {
      setError((err as Error).message || 'Failed to create course');
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-2xl mx-auto space-y-8">
        <Link
          href="/instructor"
          className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Return to Teaching Studio
        </Link>

        <div>
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <Sparkles className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Curriculum Initialization
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Create New Track
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Establish the foundational title, target skill tier, and syllabus overview. You can configure curriculum modules next.
          </p>
        </div>

        {error && (
          <div className="p-3 bg-[#FEE2E2] border border-[#FECACA] rounded-[6px] text-xs font-mono text-[#B91C1C]">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 space-y-5 shadow-sm">
          <div>
            <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
              Course Title *
            </label>
            <Input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Modern Full-Stack Development with Next.js"
              className="bg-[var(--bg-canvas)] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
              Subtitle / Tagline
            </label>
            <Input
              value={subtitle}
              onChange={(e) => setSubtitle(e.target.value)}
              placeholder="A one-sentence summary for the catalog preview card."
              className="bg-[var(--bg-canvas)] text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
              Course Description *
            </label>
            <textarea
              required
              rows={6}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe the curriculum, expected outcomes, and prerequisites..."
              className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                Proficiency Level
              </label>
              <select
                value={level}
                onChange={(e) => setLevel(e.target.value)}
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] px-3 py-2 text-sm text-[var(--text-primary)]"
              >
                <option value="beginner">Beginner</option>
                <option value="intermediate">Intermediate</option>
                <option value="advanced">Advanced</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                Access Tier
              </label>
              <div className="flex items-center gap-2 h-10 px-3 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px]">
                <input
                  type="checkbox"
                  id="freeCheck"
                  checked={isFree}
                  onChange={(e) => setIsFree(e.target.checked)}
                  className="rounded border-[var(--border-default)] text-[var(--accent-primary)]"
                />
                <label htmlFor="freeCheck" className="text-xs text-[var(--text-primary)] cursor-pointer">
                  Free (No tuition fee)
                </label>
              </div>
            </div>
          </div>

          {!isFree && (
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                Tuition Fee (ETB Minor Units, e.g. 50000 = 500.00 ETB)
              </label>
              <Input
                type="number"
                min="0"
                step="100"
                value={priceMinor}
                onChange={(e) => setPriceMinor(Number(e.target.value))}
                className="bg-[var(--bg-canvas)] font-mono text-sm max-w-xs"
              />
            </div>
          )}

          <div className="pt-4 border-t border-[var(--border-default)] flex items-center justify-end gap-3">
            <Link
              href="/instructor"
              className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] px-3 py-2"
            >
              Cancel
            </Link>
            <Button
              type="submit"
              disabled={loading}
              className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono px-5 py-2.5 rounded-[6px]"
            >
              {loading ? 'Initializing...' : 'Proceed to Course Builder →'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
