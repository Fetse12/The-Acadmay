import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { refundOrder } from '@/modules/commerce/application/refund-order';
import type { Metadata } from 'next';
import { CreditCard, CheckCircle2, FileText, ExternalLink, RotateCcw } from 'lucide-react';
import { revalidatePath } from 'next/cache';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Order History & Settlements | Admin' };

export default async function AdminOrdersPage() {
  let orders: any[] = [];
  let dbError: string | null = null;
  try {
    orders = await db.order.findMany({
      orderBy: { createdAt: 'desc' },
      take: 100,
      include: {
        user: { select: { id: true, name: true, email: true } },
        course: { select: { id: true, title: true, slug: true } },
        payment: true,
      },
    });
  } catch (err) {
    dbError = 'Could not load orders from database.';
    console.error('[AdminOrdersPage] DB error:', err);
  }

  async function approveOrder(formData: FormData) {
    'use server';
    const adminUser = await getCurrentUser();
    if (!adminUser?.id || adminUser.role !== 'admin') {
      throw new Error('Admin access required');
    }

    const orderId = formData.get('orderId')?.toString();
    if (!orderId) return;

    const existingOrder = await db.order.findUnique({
      where: { id: orderId },
      include: { course: { select: { slug: true } } },
    });
    if (!existingOrder) return;

    await db.$transaction(async (tx) => {
      await tx.order.update({
        where: { id: existingOrder.id },
        data: { status: 'paid', flaggedForReview: false },
      });

      await tx.payment.upsert({
        where: { orderId: existingOrder.id },
        create: {
          orderId: existingOrder.id,
          provider: 'manual',
          providerRef: existingOrder.txRef,
          rawPayload: { verifiedByAdmin: adminUser.id, verifiedAt: new Date().toISOString() },
          status: 'verified',
          verifiedAt: new Date(),
        },
        update: {
          status: 'verified',
          verifiedAt: new Date(),
        },
      });

      await tx.enrollment.upsert({
        where: {
          userId_courseId: {
            userId: existingOrder.userId,
            courseId: existingOrder.courseId,
          },
        },
        create: {
          userId: existingOrder.userId,
          courseId: existingOrder.courseId,
          status: 'active',
          source: 'purchase',
          orderId: existingOrder.id,
          progressPercent: 0,
        },
        update: {
          status: 'active',
          orderId: existingOrder.id,
        },
      });

      await tx.auditLog
        .create({
          data: {
            actorId: adminUser.id,
            action: 'ORDER_APPROVED_ENROLLED',
            entity: 'Order',
            entityId: existingOrder.id,
            metadata: {
              txRef: existingOrder.txRef,
              userId: existingOrder.userId,
              courseId: existingOrder.courseId,
            },
          },
        })
        .catch(() => null);
    });

    revalidatePath('/admin');
    revalidatePath('/admin/orders');
    revalidatePath('/dashboard');
    revalidatePath('/orders');
    if (existingOrder.course?.slug) {
      revalidatePath(`/courses/${existingOrder.course.slug}`);
    }
  }

  async function refundOrderAction(formData: FormData) {
    'use server';
    const orderId = formData.get('orderId')?.toString();
    if (!orderId) return;

    const result = await refundOrder(orderId);
    revalidatePath('/admin');
    revalidatePath('/admin/orders');
    revalidatePath('/dashboard');
    revalidatePath('/orders');
    if (result?.courseSlug) {
      revalidatePath(`/courses/${result.courseSlug}`);
    }
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <CreditCard className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Commerce & Ledger
          </div>
          <h1 className="font-heading text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Transactions & Order Verification ({orders.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Review offline Ethiopian bank deposit slips, verify Melapays transaction references, and activate learner enrollments.
          </p>
        </div>

        {dbError && (
          <div className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-700 font-mono">
            {dbError}
          </div>
        )}

        {orders.length === 0 && !dbError ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-12 text-center text-xs font-mono text-[var(--text-secondary)]">
            No orders recorded in the database yet.
          </div>
        ) : (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-x-auto shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-muted)] border-b border-[var(--border-default)] text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                  <th className="py-3 px-4">Tx Reference / Slip</th>
                  <th className="py-3 px-4">Learner</th>
                  <th className="py-3 px-4">Course</th>
                  <th className="py-3 px-4">Tuition</th>
                  <th className="py-3 px-4">Provider / Receipt</th>
                  <th className="py-3 px-4">Status</th>
                  <th className="py-3 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)] text-xs">
                {orders.map((order) => {
                  const receiptUrl = (order.payment?.rawPayload as any)?.receiptUrl;
                  const isPending = order.status === 'pending' || Boolean(order.flaggedForReview);

                  return (
                    <tr key={order.id} className="hover:bg-[var(--bg-canvas)] transition-colors">
                      <td className="py-3 px-4 font-mono font-medium text-[var(--accent-primary)]">
                        {order.payment?.providerRef || order.txRef || order.id}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">
                        <span className="font-semibold text-[var(--text-primary)] block font-heading">{order.user?.name || 'Student'}</span>
                        <span className="text-[10px] font-mono">{order.user?.email}</span>
                      </td>
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)] max-w-xs truncate">
                        {order.course?.title}
                      </td>
                      <td className="py-3 px-4 font-mono font-semibold text-[var(--text-primary)]">
                        {(order.amountMinor / 100).toLocaleString()} {order.currency}
                      </td>
                      <td className="py-3 px-4 text-[var(--text-secondary)]">
                        <div className="flex items-center gap-2">
                          <span className="font-mono uppercase font-bold text-[10px] bg-[var(--sand)] px-1.5 py-0.5 rounded text-[var(--brand)]">
                            {order.payment?.provider || 'Direct'}
                          </span>
                          {receiptUrl && (
                            <a
                              href={receiptUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand)] hover:underline"
                            >
                              <FileText className="w-3.5 h-3.5" />
                              <span>View Slip</span>
                              <ExternalLink className="w-3 h-3" />
                            </a>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`text-[10px] font-mono px-2 py-0.5 rounded-[4px] uppercase font-semibold border ${
                            order.status === 'refunded'
                              ? 'bg-red-50 text-red-700 border-red-200'
                              : order.status === 'paid' && !order.flaggedForReview
                              ? 'bg-emerald-50 text-emerald-800 border-emerald-200'
                              : 'bg-amber-50 text-amber-800 border-amber-200'
                          }`}
                        >
                          {order.flaggedForReview ? 'flagged' : order.status}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-right">
                        {order.status === 'refunded' ? (
                          <span className="text-[11px] text-red-700 font-medium inline-flex items-center gap-1">
                            <RotateCcw className="w-3.5 h-3.5" /> Refunded
                          </span>
                        ) : isPending ? (
                          <form action={approveOrder} className="inline-block">
                            <input type="hidden" name="orderId" value={order.id} />
                            <button
                              type="submit"
                              className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[11px] font-semibold px-3 py-1.5 rounded transition-colors inline-flex items-center gap-1"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Approve & Enroll</span>
                            </button>
                          </form>
                        ) : (
                          <div className="inline-flex items-center gap-2">
                            <span className="text-[11px] text-[var(--ok)] font-medium inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3.5 h-3.5" /> Approved
                            </span>
                            <form action={refundOrderAction} className="inline-block">
                              <input type="hidden" name="orderId" value={order.id} />
                              <button
                                type="submit"
                                className="border border-red-200 text-red-700 hover:bg-red-50 text-[11px] font-semibold px-2.5 py-1 rounded transition-colors inline-flex items-center gap-1"
                              >
                                <RotateCcw className="w-3 h-3" />
                                <span>Refund</span>
                              </button>
                            </form>
                          </div>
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
