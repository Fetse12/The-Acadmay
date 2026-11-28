'use client';

import { useState } from 'react';
import { CheckCircle, Loader2 } from 'lucide-react';
import { useRouter } from 'next/navigation';

interface ApproveButtonProps {
  courseId: string;
  courseTitle: string;
}

export function ApproveButton({ courseId, courseTitle }: ApproveButtonProps) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const router = useRouter();

  async function handleApprove() {
    if (!confirm(`Publish "${courseTitle}"? This will make it publicly available.`)) return;

    setLoading(true);
    setError(null);

    try {
      const res = await fetch(`/api/admin/courses/${courseId}/publish`, {
        method: 'POST',
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data?.error?.message ?? 'Failed to publish course.');
        return;
      }

      setDone(true);
      router.refresh();
    } catch {
      setError('Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  }

  if (done) {
    return (
      <span className="inline-flex items-center gap-1 text-xs font-mono text-green-600 font-semibold">
        <CheckCircle className="w-3.5 h-3.5" /> Published
      </span>
    );
  }

  return (
    <div className="inline-flex flex-col items-end gap-1">
      <button
        onClick={handleApprove}
        disabled={loading}
        className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-[6px] text-xs font-mono font-semibold bg-[var(--accent-primary)] text-white hover:opacity-90 disabled:opacity-50 disabled:cursor-not-allowed transition-opacity"
        aria-label={`Approve and publish ${courseTitle}`}
      >
        {loading ? (
          <Loader2 className="w-3.5 h-3.5 animate-spin" />
        ) : (
          <CheckCircle className="w-3.5 h-3.5" />
        )}
        {loading ? 'Publishing…' : 'Approve'}
      </button>
      {error && (
        <span className="text-[10px] text-red-500 font-mono max-w-[180px] text-right">
          {error}
        </span>
      )}
    </div>
  );
}
