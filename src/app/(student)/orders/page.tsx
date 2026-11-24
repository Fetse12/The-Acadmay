import { auth } from '@/lib/auth';
import { db } from '@/lib/db';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CreditCard, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = { title: 'Order History | The Academy' };

export default async function OrdersPage() {
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  let orders: any[] = [];
  try {
    orders = await db.order.findMany({
      where: { userId: session.user.id },
      include: {
        course: { select: { title: true, slug: true } },
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  } catch {
    // Database fallback
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <CreditCard className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Billing & Invoices
          </div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Tuition & Transaction History ({orders.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Receipts and payment confirmations for enrolled tracks.
          </p>
        </div>

        {orders.length === 0 ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-12 text-center">
            <CreditCard className="w-8 h-8 text-[var(--text-secondary)] mx-auto mb-3" />
            <h3 className="font-heading font-semibold text-lg text-[var(--text-primary)] mb-1">
              No Transactions Recorded
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mb-4">
              You haven&apos;t enrolled in any paid tracks yet.
            </p>
            <Link
              href="/courses"
              className="bg-[var(--accent-primary)] text-white text-xs font-mono px-4 py-2 rounded-[6px] inline-flex items-center gap-1.5 no-underline"
            >
              Explore Course Catalog <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        ) : (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-muted)] border-b border-[var(--border-default)] text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Tx Reference</th>
                  <th className="py-3 px-4">Amount</th>
                  <th className="py-3 px-4">Payment Method / Receipt</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)] text-xs">
                {orders.map((order) => {
                  const receiptUrl = (order.payment?.rawPayload as any)?.receiptUrl;
                  return (
                    <tr key={order.id} className="hover:bg-[var(--bg-canvas)] transition-colors">
                      <td className="py-3.5 px-4 font-medium text-[var(--text-primary)]">
                        <Link href={`/courses/${order.course.slug}`} className="hover:underline font-heading font-bold text-[var(--brand)]">
                          {order.course.title}
                        </Link>
                      </td>
                      <td className="py-3.5 px-4 font-mono text-[var(--text-secondary)]">
                        {order.txRef}
                      </td>
                      <td className="py-3.5 px-4 font-mono font-semibold text-[var(--text-primary)] tabular-nums">
                        {order.currency} {(order.amountMinor / 100).toFixed(2)}
                      </td>
                      <td className="py-3.5 px-4 text-[var(--text-secondary)]">
                        <div className="flex items-center gap-2">
                          <span className="font-mono uppercase font-bold text-[10px] bg-[var(--sand)] px-1.5 py-0.5 rounded">
                            {order.payment?.provider || 'Direct'}
                          </span>
                          {receiptUrl && (
                            <a
                              href={receiptUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="text-[11px] font-semibold text-[var(--brand)] hover:underline"
                            >
                              View Slip
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="py-3.5 px-4">
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-[4px] font-medium ${
                            order.status === 'paid'
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : order.status === 'pending'
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : 'bg-[#FEE2E2] text-[#B91C1C]'
                          }`}
                        >
                          {order.status === 'paid' ? 'Paid & Enrolled' : 'Pending Verification'}
                        </span>
                      </td>
                      <td className="py-3.5 px-4">
                        {order.status === 'paid' ? (
                          <Link
                            href={`/learn/${order.course.slug}/lesson-1`}
                            className="bg-[var(--brand)] text-white text-[11px] font-semibold px-3 py-1.5 rounded no-underline inline-block hover:bg-[var(--brand-hover)]"
                          >
                            Study
                          </Link>
                        ) : (
                          <span className="text-[11px] text-[var(--mut)]">In Review</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
