import type { User, Enrollment } from '@prisma/client';

export function canManageEnrollment(user: User): boolean {
  return user.role === 'admin';
}

export function isEnrolled(enrollment: Enrollment | null): boolean {
  return enrollment?.status === 'active' || enrollment?.status === 'completed';
}
