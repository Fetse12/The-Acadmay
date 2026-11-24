import type { Quiz, User } from '@prisma/client';

export function canManageQuiz(user: User): boolean {
  return user.role === 'instructor' || user.role === 'admin';
}

export function canTakeQuiz(attemptCount: number, quiz: Quiz): boolean {
  if (!quiz.maxAttempts) return true;
  return attemptCount < quiz.maxAttempts;
}
