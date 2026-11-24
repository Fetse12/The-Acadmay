import { db } from '@/lib/db';

export const certificateRepository = {
  findByCode(code: string) {
    return db.certificate.findUnique({
      where: { code },
      include: {
        user: true,
        course: { include: { instructor: true } },
      },
    });
  },
  listUserCertificates(userId: string) {
    return db.certificate.findMany({
      where: { userId, revokedAt: null },
      orderBy: { issuedAt: 'desc' },
      include: { course: true },
    });
  },
};
