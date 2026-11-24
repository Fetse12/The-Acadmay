import { db } from '@/lib/db';

export const userRepository = {
  async findById(id: string) {
    return db.user.findUnique({ where: { id } });
  },

  async findByEmail(email: string) {
    return db.user.findUnique({ where: { email } });
  },

  async updateStatus(id: string, status: 'active' | 'suspended') {
    return db.user.update({ where: { id }, data: { status } });
  },

  async listUsers(options: { page?: number; pageSize?: number; role?: string } = {}) {
    const { page = 1, pageSize = 20, role } = options;
    const where = role ? { role: role as 'student' | 'instructor' | 'admin' } : {};
    const [users, total] = await Promise.all([
      db.user.findMany({
        where,
        skip: (page - 1) * pageSize,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true, email: true, name: true, role: true,
          status: true, emailVerifiedAt: true, createdAt: true,
        },
      }),
      db.user.count({ where }),
    ]);
    return { users, total, page, pageSize };
  },
};
