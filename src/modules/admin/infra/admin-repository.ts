import { db } from '@/lib/db';

export const adminRepository = {
  getDashboardStats() {
    return Promise.all([
      db.user.count(),
      db.course.count(),
      db.order.count(),
      db.enrollment.count(),
    ]);
  },
  listRecentAuditLogs(take = 50) {
    return db.auditLog.findMany({
      take,
      orderBy: { createdAt: 'desc' },
      include: { actor: { select: { id: true, name: true, email: true } } },
    });
  },
};
