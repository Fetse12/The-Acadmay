import type { User, LessonProgress } from '@prisma/client';

export function canAccessLessonProgress(user: User, progress: LessonProgress): boolean {
  return progress.userId === user.id || user.role === 'admin';
}
