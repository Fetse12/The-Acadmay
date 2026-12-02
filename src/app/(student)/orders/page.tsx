import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import {
  verifyMelapaysPayment,
  fulfillPaidOrder,
} from '@/modules/commerce/infra/payment-gateways/melapays';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { CreditCard, ArrowRight } from 'lucide-react';
import Link from 'next/link';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Order History | The Academy' };

export default async function OrdersPage() {
  const user = await getCurrentUser();
  if (!user?.id) redirect('/login?callbackUrl=/orders');

  // Resolve real user ID in DB if user signed in via cookie/email
  let resolvedUserId = user.id;
  try {
    const dbUser = user.email
      ? await db.user.findUnique({ where: { email: user.email }, select: { id: true } })
      : null;
    if (dbUser?.id) resolvedUserId = dbUser.id;
  } catch {
    // fallback
  }

  let orders: any[] = [];
  try {
    orders = await db.order.findMany({
      where: { userId: resolvedUserId },
      include: {
        course: {
          select: {
            title: true,
            slug: true,
            modules: {
              orderBy: { position: 'asc' },
              include: { lessons: { orderBy: { position: 'asc' }, select: { id: true } } },
            },
          },
        },
        payment: true,
      },
      orderBy: { createdAt: 'desc' },
    });

    // Reconcile any pending Melapays transactions directly with Melapays verify API
    const pendingMelapays = orders.filter(
      (o) => o.status === 'pending' && o.payment?.provider === 'melapays'
    );

    if (pendingMelapays.length > 0) {
      let updatedAny = false;
      for (const pendingOrder of pendingMelapays.slice(0, 5)) {
        const res = await verifyMelapaysPayment(pendingOrder.txRef);
        if (res.paid) {
          await fulfillPaidOrder({
            txRef: pendingOrder.txRef,
            provider: 'melapays',
            providerRef: res.melaReference || pendingOrder.txRef,
            rawPayload: res.raw,
          });
          updatedAny = true;
        }
      }

      if (updatedAny) {
        orders = await db.order.findMany({
          where: { userId: resolvedUserId },
          include: {
            course: {
              select: {
                title: true,
                slug: true,
                modules: {
                  orderBy: { position: 'asc' },
                  include: { lessons: { orderBy: { position: 'asc' }, select: { id: true } } },
                },
              },
            },
            payment: true,
          },
          orderBy: { createdAt: 'desc' },
        });
      }
    }
  } catch {
    // Database fallback
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <CreditCard className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Billing &amp; Invoices
          </div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Tuition &amp; Transaction History ({orders.length})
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
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-x-auto shadow-sm">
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
                  const firstLessonId = order.course?.modules?.[0]?.lessons?.[0]?.id;
                  const learnHref = firstLessonId
                    ? `/learn/${order.course.slug}/${firstLessonId}`
                    : `/learn/${order.course.slug}`;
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
                            href={learnHref}
                            className="bg-[var(--brand)] text-white text-[11px] font-semibold px-3 py-1.5 rounded no-underline inline-block hover:bg-[var(--brand-hover)]"
                          >
                            Study
                          </Link>
                        ) : (
                          <Link
                            href={`/checkout/${order.course.slug}?tx_ref=${order.txRef}`}
                            className="text-[11px] font-semibold text-[var(--brand)] hover:underline"
                          >
                            Verify / Complete
                          </Link>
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
