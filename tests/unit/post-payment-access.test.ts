import { describe, it, expect, vi, beforeEach } from 'vitest';

const { mockFindUnique } = vi.hoisted(() => ({
  mockFindUnique: vi.fn(),
}));

vi.mock('@/lib/db', () => ({
  db: {
    enrollment: {
      findUnique: mockFindUnique,
    },
  },
}));

import { checkEnrollment } from '@/modules/enrollment/application/check-enrollment';
import { decideLessonAccess } from '@/modules/learning/domain/rules';

describe('Post-payment & Admin Approval Course Access', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('grants checkEnrollment access for active enrollments', async () => {
    mockFindUnique.mockResolvedValue({ id: 'enr-1', status: 'active' });
    const res = await checkEnrollment('user-1', 'course-1');
    expect(res.enrolled).toBe(true);
  });

  it('grants checkEnrollment access for completed enrollments', async () => {
    mockFindUnique.mockResolvedValue({ id: 'enr-2', status: 'completed' });
    const res = await checkEnrollment('user-1', 'course-1');
    expect(res.enrolled).toBe(true);
  });

  it('denies checkEnrollment access for revoked or missing enrollments', async () => {
    mockFindUnique.mockResolvedValue({ id: 'enr-3', status: 'revoked' });
    const revoked = await checkEnrollment('user-1', 'course-1');
    expect(revoked.enrolled).toBe(false);

    mockFindUnique.mockResolvedValue(null);
    const missing = await checkEnrollment('user-1', 'course-1');
    expect(missing.enrolled).toBe(false);
  });

  it('allows lesson access once course is published and student enrollment is active', () => {
    const decision = decideLessonAccess({
      courseExists: true,
      lessonExists: true,
      courseDeleted: false,
      courseStatus: 'published',
      user: { id: 'user-1', role: 'student', status: 'active' },
      isOwner: false,
      isPreview: false,
      enrollmentStatus: 'active',
      locked: false,
    });
    expect(decision).toEqual({ allowed: true });
  });
});
