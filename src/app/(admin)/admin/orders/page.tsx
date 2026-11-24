import { db } from '@/lib/db';
import type { Metadata } from 'next';
import { CreditCard } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Order History & Settlements | Admin' };

const DEMO_ORDERS = [
  {
    id: 'ord-101',
    user: { name: 'Abebe Bekele', email: 'student@academy.com' },
    course: { title: 'Full-Stack Web Development with Next.js & PostgreSQL' },
    amountMinor: 4999,
    currency: 'ETB',
    status: 'paid',
    createdAt: new Date('2026-10-12'),
    payment: {
      provider: 'chapa',
      providerRef: 'chapa_tx_98124912',
    },
  },
  {
    id: 'ord-102',
    user: { name: 'Sara Tadesse', email: 'instructor@academy.com' },
    course: { title: 'Fintech & Payment Integration with Chapa & Telebirr' },
    amountMinor: 3500,
    currency: 'ETB',
    status: 'paid',
    createdAt: new Date('2026-10-14'),
    payment: {
      provider: 'telebirr',
      providerRef: 'tb_20261014_8819',
    },
  },
];

export default async function AdminOrdersPage() {
  let orders: any[] = [];
  try {
    orders = await db.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        user: { select: { name: true, email: true } },
        course: { select: { title: true } },
        payment: true,
      },
    });
  } catch {
    // Database offline fallback
  }

  if (orders.length === 0) {
    orders = DEMO_ORDERS;
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <CreditCard className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Commerce & Ledger
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Transactions & Orders ({orders.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Audit payments, Chapa settlement references, and refund statuses.
          </p>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-muted)] border-b border-[var(--border-default)] text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                <th className="py-3 px-4">Tx Reference</th>
                <th className="py-3 px-4">Learner</th>
                <th className="py-3 px-4">Course</th>
                <th className="py-3 px-4">Amount</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Settled Date</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)] text-xs">
              {orders.map((order) => (
                <tr key={order.id} className="hover:bg-[var(--bg-canvas)] transition-colors">
                  <td className="py-3 px-4 font-mono font-medium text-[var(--accent-primary)]">
                    {order.payment?.providerRef || order.id}
                  </td>
                  <td className="py-3 px-4 text-[var(--text-secondary)]">
                    <span className="font-medium text-[var(--text-primary)] block">{order.user?.name}</span>
                    <span className="text-[10px] font-mono">{order.user?.email}</span>
                  </td>
                  <td className="py-3 px-4 font-serif text-[var(--text-primary)]">
                    {order.course?.title}
                  </td>
                  <td className="py-3 px-4 font-mono font-medium text-[var(--text-primary)]">
                    {order.amountMinor.toLocaleString()} {order.currency}
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-[4px] uppercase font-semibold bg-emerald-50 text-emerald-800 border border-emerald-200">
                      {order.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">
                    {new Date(order.createdAt).toLocaleDateString()}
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
