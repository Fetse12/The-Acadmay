'use server';

import { db } from '@/lib/db';
import { ForbiddenError, NotFoundError } from '@/lib/errors';
import { auth } from '@/lib/auth';
import { generateVerificationCode } from '@/lib/utils';
import { sendCertificateEmail } from '@/modules/notifications';
import {
  generateCertificateSignature,
} from '../domain/certificate-crypto';

export * from './verify-certificate';

export async function issueCertificate(userId: string, courseId: string) {
  const enrollment = await db.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });

  if (!enrollment || enrollment.status !== 'completed') {
    throw new ForbiddenError('Course not completed');
  }

  const existing = await db.certificate.findUnique({
    where: { userId_courseId: { userId, courseId } },
  });

  if (existing && !existing.revokedAt) {
    // If legacy certificate has no signature, sign and persist it
    if (!existing.signature) {
      const signature = generateCertificateSignature({
        code: existing.code,
        userId: existing.userId,
        courseId: existing.courseId,
        issuedAt: existing.issuedAt,
      });
      const updated = await db.certificate.update({
        where: { id: existing.id },
        data: { signature },
      });
      return { certificate: updated };
    }
    return { certificate: existing };
  }

  const code = generateVerificationCode();
  const issuedAt = new Date();
  const signature = generateCertificateSignature({
    code,
    userId,
    courseId,
    issuedAt,
  });

  const certificate = await db.certificate.upsert({
    where: { userId_courseId: { userId, courseId } },
    create: {
      userId,
      courseId,
      code,
      issuedAt,
      signature,
    },
    update: {
      code,
      issuedAt,
      revokedAt: null,
      signature,
    },
  });

  const [user, course] = await Promise.all([
    db.user.findUnique({ where: { id: userId } }),
    db.course.findUnique({ where: { id: courseId } }),
  ]);

  if (user && course) {
    await sendCertificateEmail(user.email, user.name, course.title, certificate.code).catch(
      (err) => console.error('[sendCertificateEmail] Failed:', err)
    );
  }

  return { certificate };
}

export async function revokeCertificate(certificateId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');
  const userRole = (session.user as { role?: string }).role ?? '';
  if (userRole !== 'admin') throw new ForbiddenError('Admin only');

  const cert = await db.certificate.findUnique({ where: { id: certificateId } });
  if (!cert) throw new NotFoundError('Certificate not found');

  const updated = await db.certificate.update({
    where: { id: certificateId },
    data: { revokedAt: new Date() },
  });

  return { success: true, certificate: updated };
}
