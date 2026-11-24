import { inngest } from './inngest-client';
import { db } from '@/lib/db';

export const reconcilePaymentsJob = inngest.createFunction(
  { id: 'reconcile-payments', name: 'Reconcile Pending Payments' },
  { cron: '0 * * * *' }, // every hour
  async () => {
    const expiredThreshold = new Date(Date.now() - 24 * 60 * 60 * 1000);
    const result = await db.order.updateMany({
      where: {
        status: 'pending',
        createdAt: { lt: expiredThreshold },
      },
      data: { status: 'expired' },
    });
    return { expiredOrders: result.count };
  },
);
