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

      let data: any = null;
      try {
        data = await res.json();
      } catch {
        // non-JSON response (e.g. 500 HTML error page)
      }

      if (!res.ok) {
        const msg =
          data?.error?.message ??
          data?.message ??
          `Server returned ${res.status}. Check you are logged in as admin.`;
        setError(msg);
        return;
      }

      setDone(true);
      router.refresh();
    } catch {
      setError('Network error. Please check your connection and try again.');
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
