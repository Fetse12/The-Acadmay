import { db } from '@/lib/db';
import type { Metadata } from 'next';
import { History } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Audit Trail | Admin' };

export default async function AdminAuditPage() {
  let logs: any[] = [];
  let dbError: string | null = null;

  try {
    logs = await db.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        actor: { select: { name: true, email: true } },
      },
    });
  } catch (err) {
    dbError = 'Could not load audit trail from database.';
    console.error('[AdminAuditPage] DB error:', err);
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <History className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Security &amp; Compliance
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Platform Audit Trail ({logs.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Immutable log of administrative operations, role changes, and publication lifecycle events.
          </p>
        </div>

        {dbError && (
          <div className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 font-mono">
            {dbError}
          </div>
        )}

        {logs.length === 0 && !dbError ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-12 text-center text-xs font-mono text-[var(--text-secondary)]">
            No audit events recorded yet.
          </div>
        ) : (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-x-auto shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-muted)] border-b border-[var(--border-default)] text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                  <th className="py-3 px-4">Timestamp</th>
                  <th className="py-3 px-4">Operator</th>
                  <th className="py-3 px-4">Action</th>
                  <th className="py-3 px-4">Target Entity</th>
                  <th className="py-3 px-4">Entity Identifier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)] text-xs font-mono">
                {logs.map((log) => (
                  <tr key={log.id} className="hover:bg-[var(--bg-canvas)] transition-colors">
                    <td className="py-3 px-4 text-[var(--text-secondary)]">
                      {new Date(log.createdAt).toLocaleString()}
                    </td>
                    <td className="py-3 px-4 text-[var(--text-primary)] font-medium">
                      {log.actor?.name || 'System'}
                    </td>
                    <td className="py-3 px-4 text-[var(--accent-primary)] font-semibold">
                      {log.action}
                    </td>
                    <td className="py-3 px-4 text-[var(--text-secondary)]">
                      {log.entity}
                    </td>
                    <td className="py-3 px-4 text-[var(--text-secondary)]">
                      {log.entityId}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
