import { describe, it, expect, vi, beforeEach } from 'vitest';

const {
  mockGetCurrentUser,
  mockResolveLessonAccess,
  mockRecomputeCourseProgress,
  mockLessonProgressUpsert,
  mockCertificateFindUnique,
  mockQuizAttemptFindUnique,
  mockQuizAttemptUpdate,
  mockQuizAttemptCount,
  mockAnswerUpsert,
  mockAnswerFindMany,
  mockAnswerUpdate,
} = vi.hoisted(() => ({
  mockGetCurrentUser: vi.fn(),
  mockResolveLessonAccess: vi.fn(),
  mockRecomputeCourseProgress: vi.fn(),
  mockLessonProgressUpsert: vi.fn(),
  mockCertificateFindUnique: vi.fn(),
  mockQuizAttemptFindUnique: vi.fn(),
  mockQuizAttemptUpdate: vi.fn(),
  mockQuizAttemptCount: vi.fn(),
  mockAnswerUpsert: vi.fn(),
  mockAnswerFindMany: vi.fn(),
  mockAnswerUpdate: vi.fn(),
}));

vi.mock('@/lib/auth', () => ({
  getCurrentUser: mockGetCurrentUser,
}));

vi.mock('@/modules/learning/application/resolve-lesson-access', () => ({
  resolveLessonAccess: mockResolveLessonAccess,
}));

vi.mock('@/modules/learning/application/recompute-progress', () => ({
  recomputeCourseProgress: mockRecomputeCourseProgress,
}));

vi.mock('@/lib/db', () => ({
  db: {
    lessonProgress: {
      upsert: mockLessonProgressUpsert,
    },
    certificate: {
      findUnique: mockCertificateFindUnique,
    },
    quizAttempt: {
      findUnique: mockQuizAttemptFindUnique,
      update: mockQuizAttemptUpdate,
      count: mockQuizAttemptCount,
    },
    answer: {
      upsert: mockAnswerUpsert,
      findMany: mockAnswerFindMany,
      update: mockAnswerUpdate,
    },
  },
}));

import { markLessonComplete } from '@/modules/learning/application/mark-complete';
import { submitAttempt } from '@/modules/assessment/application/submit-attempt';

describe('Batch A: Lesson Completion, Certificates & Server Quiz Grading', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockGetCurrentUser.mockResolvedValue({
      id: 'user-1',
      role: 'student',
      status: 'active',
    });
    mockResolveLessonAccess.mockResolvedValue({
      decision: { allowed: true },
      course: { id: 'course-1' },
      lesson: { id: 'lesson-1' },
    });
    mockLessonProgressUpsert.mockResolvedValue({ id: 'lp-1', completed: true });
  });

  it('marks lesson complete with contentFinished=true and returns issued certificateCode at 100%', async () => {
    mockRecomputeCourseProgress.mockResolvedValue({ progressPercent: 100, completed: true });
    mockCertificateFindUnique.mockResolvedValue({ code: 'ACAD-2026-TEST01' });

    const res = await markLessonComplete('lesson-1', true);

    expect(mockLessonProgressUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        create: expect.objectContaining({ contentFinished: true, completed: true }),
        update: expect.objectContaining({ contentFinished: true, completed: true }),
      }),
    );
    expect(mockRecomputeCourseProgress).toHaveBeenCalledWith('user-1', 'course-1');
    expect(res.progressPercent).toBe(100);
    expect(res.courseCompleted).toBe(true);
    expect(res.certificateCode).toBe('ACAD-2026-TEST01');
  });

  it('supports un-completing a lesson and recomputing progress', async () => {
    mockRecomputeCourseProgress.mockResolvedValue({ progressPercent: 50, completed: false });

    const res = await markLessonComplete('lesson-1', false);

    expect(mockLessonProgressUpsert).toHaveBeenCalledWith(
      expect.objectContaining({
        update: expect.objectContaining({ contentFinished: false, completed: false, completedAt: null }),
      }),
    );
    expect(res.progressPercent).toBe(50);
    expect(res.courseCompleted).toBe(false);
    expect(res.certificateCode).toBeNull();
  });

  it('denies marking a lesson complete when enrollment access is missing', async () => {
    mockResolveLessonAccess.mockResolvedValue({
      decision: { allowed: false, status: 403, reason: 'ENROLLMENT_REQUIRED' },
      course: null,
      lesson: null,
    });

    await expect(markLessonComplete('lesson-1', true)).rejects.toThrow('ENROLLMENT_REQUIRED');
    expect(mockLessonProgressUpsert).not.toHaveBeenCalled();
  });

  it('grades quiz attempts using real DB snapshot options and triggers progress recomputation', async () => {
    mockQuizAttemptFindUnique.mockResolvedValue({
      id: 'att-1',
      quizId: 'quiz-1',
      userId: 'user-1',
      status: 'in_progress',
      questionsSnapshot: [
        {
          id: 'q1',
          type: 'single',
          points: 10,
          options: [
            { id: 'opt-wrong', text: 'Wrong', isCorrect: false },
            { id: 'opt-right', text: 'Right', isCorrect: true },
          ],
        },
      ],
      quiz: {
        id: 'quiz-1',
        lessonId: 'lesson-quiz',
        passPercent: 70,
        showAnswers: 'after_submit',
        maxAttempts: 3,
        lesson: { module: { courseId: 'course-1' } },
      },
    });
    mockAnswerFindMany.mockResolvedValue([
      { id: 'ans-1', attemptId: 'att-1', questionId: 'q1', response: 'opt-right' },
    ]);
    mockQuizAttemptUpdate.mockResolvedValue({ id: 'att-1', scorePercent: 100, passed: true });
    mockRecomputeCourseProgress.mockResolvedValue({ progressPercent: 100, completed: true });
    mockQuizAttemptCount.mockResolvedValue(1);
    mockCertificateFindUnique.mockResolvedValue({ code: 'ACAD-2026-QUIZ01' });

    const res = await submitAttempt('att-1', [{ questionId: 'q1', response: 'opt-right' }]);

    expect(mockAnswerUpsert).toHaveBeenCalledTimes(1);
    expect(mockAnswerUpdate).toHaveBeenCalledWith({
      where: { id: 'ans-1' },
      data: { isCorrect: true, pointsAwarded: 10 },
    });
    expect(res.scorePercent).toBe(100);
    expect(res.passed).toBe(true);
    expect(res.courseCompleted).toBe(true);
    expect(res.certificateCode).toBe('ACAD-2026-QUIZ01');
  });
});
