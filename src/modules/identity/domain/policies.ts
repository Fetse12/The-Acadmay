import type { User } from '@prisma/client';

export function canEditProfile(actor: User, target: User): boolean {
  return actor.id === target.id || actor.role === 'admin';
}

export function canSuspendUser(actor: User): boolean {
  return actor.role === 'admin';
}

export function canApproveInstructor(actor: User): boolean {
  return actor.role === 'admin';
}
