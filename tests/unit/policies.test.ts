import { describe, it, expect } from 'vitest';
import { canEditProfile, canSuspendUser, canApproveInstructor } from '@/modules/identity/domain/policies';
import { User, Role, UserStatus } from '@prisma/client';

const mockUser = (id: string, role: Role = 'student'): User => ({
  id,
  email: `${id}@example.com`,
  name: `User ${id}`,
  role,
  status: UserStatus.active,
  emailVerifiedAt: new Date(),
  passwordHash: 'hash',
  avatarUrl: null,
  bio: null,
  locale: 'en',
  tokenVersion: 1,
  createdAt: new Date(),
  updatedAt: new Date(),
});

describe('Identity Policies', () => {
  it('allows user to edit own profile', () => {
    const user = mockUser('u1');
    expect(canEditProfile(user, user)).toBe(true);
  });

  it('allows admin to edit other profile', () => {
    const admin = mockUser('admin', 'admin');
    const user = mockUser('u1');
    expect(canEditProfile(admin, user)).toBe(true);
  });

  it('denies student to suspend users', () => {
    const student = mockUser('u1', 'student');
    expect(canSuspendUser(student)).toBe(false);
  });

  it('allows admin to suspend users and approve instructors', () => {
    const admin = mockUser('admin', 'admin');
    expect(canSuspendUser(admin)).toBe(true);
    expect(canApproveInstructor(admin)).toBe(true);
  });
});
