import { db } from '@/lib/db';

export const orderRepository = {
  findById(id: string) {
    return db.order.findUnique({
      where: { id },
      include: { course: true, user: true, payment: true },
    });
  },
  findByTxRef(txRef: string) {
    return db.order.findUnique({
      where: { txRef },
      include: { course: true, user: true, payment: true },
    });
  },
  listUserOrders(userId: string) {
    return db.order.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: { course: true },
    });
  },
};
