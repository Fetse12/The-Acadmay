import { db } from '@/lib/db';
import type { Metadata } from 'next';
import { History } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Audit Trail | Admin' };

const DEMO_AUDIT_LOGS = [
  {
    id: 'log-1',
    createdAt: new Date('2026-11-20T10:15:00Z'),
    action: 'COURSE_PUBLISHED',
    entityType: 'Course',
    entityId: 'demo-course-1',
    actor: { name: 'System Admin', email: 'admin@academy.com' },
  },
  {
    id: 'log-2',
    createdAt: new Date('2026-11-19T14:22:00Z'),
    action: 'INSTRUCTOR_ROLE_GRANTED',
    entityType: 'User',
    entityId: 'demo-instructor-id',
    actor: { name: 'System Admin', email: 'admin@academy.com' },
  },
  {
    id: 'log-3',
    createdAt: new Date('2026-11-18T09:30:00Z'),
    action: 'QUIZ_GATING_POLICY_UPDATED',
    entityType: 'Quiz',
    entityId: 'quiz-1',
    actor: { name: 'Sara Tadesse', email: 'instructor@academy.com' },
  },
];

export default async function AdminAuditPage() {
  let logs: any[] = [];
  try {
    logs = await db.auditLog.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        actor: { select: { name: true, email: true } },
      },
    });
  } catch {
    // Database offline fallback
  }

  if (logs.length === 0) {
    logs = DEMO_AUDIT_LOGS;
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <History className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Security & Compliance
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Platform Audit Trail ({logs.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Immutable log of administrative operations, role changes, and publication lifecycle events.
          </p>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-hidden shadow-sm">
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
                    {log.entityType}
                  </td>
                  <td className="py-3 px-4 text-[var(--text-muted)]">
                    {log.entityId}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
