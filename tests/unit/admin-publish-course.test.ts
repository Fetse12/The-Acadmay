import { describe, it, expect, vi, beforeEach } from 'vitest';

// ─── Hoist mocks so they are available inside vi.mock factories ───────────────
const { mockCourseUpdate, mockCourseFindUnique, mockAuditLogCreate, mockGetCurrentUser } =
  vi.hoisted(() => ({
    mockCourseUpdate: vi.fn(),
    mockCourseFindUnique: vi.fn(),
    mockAuditLogCreate: vi.fn().mockResolvedValue(null),
    mockGetCurrentUser: vi.fn(),
  }));

vi.mock('@/lib/db', () => ({
  db: {
    course: {
      findUnique: mockCourseFindUnique,
      update: mockCourseUpdate,
    },
    auditLog: {
      create: mockAuditLogCreate,
    },
  },
}));

vi.mock('@/lib/auth', () => ({
  getCurrentUser: mockGetCurrentUser,
}));

// ─── Import after mocks ────────────────────────────────────────────────────────
import { publishCourse } from '@/modules/catalog/application/publish-course';

// ─── Fixtures ─────────────────────────────────────────────────────────────────
const ADMIN_USER = { id: 'admin-1', role: 'admin', name: 'Admin' };
const INSTRUCTOR_USER = { id: 'instructor-1', role: 'instructor', name: 'Sara' };

const DRAFT_COURSE_WITH_CONTENT = {
  id: 'course-1',
  title: 'Digital Marketing',
  status: 'draft',
  instructorId: 'instructor-1',
  modules: [
    {
      id: 'mod-1',
      lessons: [
        { id: 'les-1', title: 'Intro' },
        { id: 'les-2', title: 'Strategy' },
      ],
    },
  ],
};

const IN_REVIEW_COURSE_WITH_CONTENT = {
  ...DRAFT_COURSE_WITH_CONTENT,
  status: 'in_review',
};

const COURSE_NO_CONTENT = {
  id: 'course-empty',
  title: 'Empty Course',
  status: 'draft',
  instructorId: 'instructor-1',
  modules: [],
};

// ─── Tests ────────────────────────────────────────────────────────────────────
describe('publishCourse – admin role', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCourseUpdate.mockResolvedValue({
      ...DRAFT_COURSE_WITH_CONTENT,
      status: 'published',
      publishedAt: new Date(),
    });
  });

  it('publishes a draft course when called by an admin', async () => {
    mockGetCurrentUser.mockResolvedValue(ADMIN_USER);
    mockCourseFindUnique.mockResolvedValue(DRAFT_COURSE_WITH_CONTENT);

    const result = await publishCourse('course-1');

    expect(result.success).toBe(true);
    expect(mockCourseUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        where: { id: 'course-1' },
        data: expect.objectContaining({ status: 'published' }),
      })
    );
  });

  it('publishes an in_review course when called by an admin', async () => {
    mockGetCurrentUser.mockResolvedValue(ADMIN_USER);
    mockCourseFindUnique.mockResolvedValue(IN_REVIEW_COURSE_WITH_CONTENT);
    mockCourseUpdate.mockResolvedValue({
      ...IN_REVIEW_COURSE_WITH_CONTENT,
      status: 'published',
      publishedAt: new Date(),
    });

    const result = await publishCourse('course-1');

    expect(result.success).toBe(true);
    expect(mockCourseUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'published' }),
      })
    );
  });

  it('sets publishedAt when admin publishes a course', async () => {
    mockGetCurrentUser.mockResolvedValue(ADMIN_USER);
    mockCourseFindUnique.mockResolvedValue(DRAFT_COURSE_WITH_CONTENT);

    await publishCourse('course-1');

    const updateCall = mockCourseUpdate.mock.calls[0][0];
    expect(updateCall.data.publishedAt).toBeInstanceOf(Date);
  });

  it('throws ForbiddenError if user is not authenticated', async () => {
    mockGetCurrentUser.mockResolvedValue(null);

    await expect(publishCourse('course-1')).rejects.toThrow('Not authenticated');
  });

  it('throws ForbiddenError if a student tries to publish', async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 'student-1', role: 'student' });
    mockCourseFindUnique.mockResolvedValue(DRAFT_COURSE_WITH_CONTENT);

    await expect(publishCourse('course-1')).rejects.toThrow('permission');
  });

  it('throws NotFoundError if course does not exist', async () => {
    mockGetCurrentUser.mockResolvedValue(ADMIN_USER);
    mockCourseFindUnique.mockResolvedValue(null);

    await expect(publishCourse('course-1')).rejects.toThrow('Course not found');
  });

  it('throws validation error if course has no modules', async () => {
    mockGetCurrentUser.mockResolvedValue(ADMIN_USER);
    mockCourseFindUnique.mockResolvedValue(COURSE_NO_CONTENT);

    await expect(publishCourse('course-empty')).rejects.toThrow('module');
  });
});

describe('publishCourse – instructor role', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockCourseUpdate.mockResolvedValue({
      ...DRAFT_COURSE_WITH_CONTENT,
      status: 'in_review',
    });
  });

  it('sets status to in_review (not published) when called by the course owner instructor', async () => {
    mockGetCurrentUser.mockResolvedValue(INSTRUCTOR_USER);
    mockCourseFindUnique.mockResolvedValue(DRAFT_COURSE_WITH_CONTENT);

    const result = await publishCourse('course-1');

    expect(result.success).toBe(true);
    expect(mockCourseUpdate).toHaveBeenCalledWith(
      expect.objectContaining({
        data: expect.objectContaining({ status: 'in_review' }),
      })
    );
    // publishedAt should NOT be set for in_review
    const updateData = mockCourseUpdate.mock.calls[0][0].data;
    expect(updateData.publishedAt).toBeUndefined();
  });

  it('throws ForbiddenError if instructor does not own the course', async () => {
    mockGetCurrentUser.mockResolvedValue({ id: 'other-instructor', role: 'instructor' });
    mockCourseFindUnique.mockResolvedValue(DRAFT_COURSE_WITH_CONTENT); // owned by instructor-1

    await expect(publishCourse('course-1')).rejects.toThrow('permission');
  });
});
