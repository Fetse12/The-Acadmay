import { describe, it, expect, vi, beforeEach } from 'vitest';

const {
  mockGetCurrentUser,
  mockOrderFindUnique,
  mockOrderUpdate,
  mockEnrollmentUpdateMany,
  mockAuditLogCreate,
  mockQuizFindUnique,
  mockQuizUpdate,
  mockAttachmentFindUnique,
  mockResolveLessonAccess,
  mockTransaction,
} = vi.hoisted(() => {
  const txOrderUpdate = vi.fn().mockResolvedValue({});
  const txEnrollmentUpdateMany = vi.fn().mockResolvedValue({ count: 1 });
  const txAuditLogCreate = vi.fn().mockResolvedValue({});
  return {
    mockGetCurrentUser: vi.fn(),
    mockOrderFindUnique: vi.fn(),
    mockOrderUpdate: txOrderUpdate,
    mockEnrollmentUpdateMany: txEnrollmentUpdateMany,
    mockAuditLogCreate: txAuditLogCreate,
    mockQuizFindUnique: vi.fn(),
    mockQuizUpdate: vi.fn(),
    mockAttachmentFindUnique: vi.fn(),
    mockResolveLessonAccess: vi.fn(),
    mockTransaction: vi.fn(async (fn: (tx: unknown) => Promise<unknown>) =>
      fn({
        order: { update: txOrderUpdate },
        enrollment: { updateMany: txEnrollmentUpdateMany },
        auditLog: { create: txAuditLogCreate },
      })
    ),
  };
});

vi.mock('@/lib/auth', () => ({
  getCurrentUser: mockGetCurrentUser,
}));

vi.mock('@/lib/db', () => ({
  db: {
    order: { findUnique: mockOrderFindUnique },
    quiz: { findUnique: mockQuizFindUnique, update: mockQuizUpdate },
    attachment: { findUnique: mockAttachmentFindUnique },
    $transaction: mockTransaction,
  },
}));

vi.mock('@/modules/learning/application/resolve-lesson-access', () => ({
  resolveLessonAccess: mockResolveLessonAccess,
}));

import { refundOrder } from '@/modules/commerce/application/refund-order';
import { publishQuiz } from '@/modules/assessment/application/publish-quiz';
import { GET as downloadAttachmentGET } from '@/app/api/attachments/[id]/download/route';

describe('Batch B & C fixes', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  describe('refundOrder', () => {
    it('rejects non-admin callers with ForbiddenError', async () => {
      mockGetCurrentUser.mockResolvedValue({ id: 'stu-1', role: 'student', status: 'active' });

      await expect(refundOrder('ord-1')).rejects.toThrow('Admin permission required');
      expect(mockTransaction).not.toHaveBeenCalled();
    });

    it('marks order refunded, revokes enrollment, and logs ORDER_REFUNDED for admin', async () => {
      mockGetCurrentUser.mockResolvedValue({ id: 'adm-1', role: 'admin', status: 'active' });
      mockOrderFindUnique.mockResolvedValue({
        id: 'ord-1',
        txRef: 'MELA-123',
        userId: 'stu-1',
        courseId: 'crs-1',
        course: { slug: 'react-foundations' },
      });

      const res = await refundOrder('ord-1');

      expect(res).toEqual({ success: true, courseSlug: 'react-foundations' });
      expect(mockOrderUpdate).toHaveBeenCalledWith({
        where: { id: 'ord-1' },
        data: { status: 'refunded' },
      });
      expect(mockEnrollmentUpdateMany).toHaveBeenCalledWith({
        where: { orderId: 'ord-1' },
        data: { status: 'revoked', revokedReason: 'Order refunded by administrator' },
      });
      expect(mockAuditLogCreate).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            actorId: 'adm-1',
            action: 'ORDER_REFUNDED',
            entity: 'Order',
            entityId: 'ord-1',
          }),
        })
      );
    });
  });

  describe('publishQuiz', () => {
    it('rejects publishing when caller does not own the course', async () => {
      mockGetCurrentUser.mockResolvedValue({ id: 'other-inst', role: 'instructor', status: 'active' });
      mockQuizFindUnique.mockResolvedValue({
        id: 'quiz-1',
        questions: [{ id: 'q-1', options: [] }],
        lesson: { module: { course: { instructorId: 'owner-inst' } } },
      });

      await expect(publishQuiz('quiz-1')).rejects.toThrow('Not your course');
      expect(mockQuizUpdate).not.toHaveBeenCalled();
    });

    it('rejects publishing a quiz with zero questions', async () => {
      mockGetCurrentUser.mockResolvedValue({ id: 'owner-inst', role: 'instructor', status: 'active' });
      mockQuizFindUnique.mockResolvedValue({
        id: 'quiz-1',
        questions: [],
        lesson: { module: { course: { instructorId: 'owner-inst' } } },
      });

      await expect(publishQuiz('quiz-1')).rejects.toThrow('Quiz must have at least one question');
      expect(mockQuizUpdate).not.toHaveBeenCalled();
    });

    it('publishes quiz when owner provides at least one question', async () => {
      mockGetCurrentUser.mockResolvedValue({ id: 'owner-inst', role: 'instructor', status: 'active' });
      mockQuizFindUnique.mockResolvedValue({
        id: 'quiz-1',
        questions: [{ id: 'q-1', options: [{ id: 'o-1' }] }],
        lesson: { module: { course: { instructorId: 'owner-inst' } } },
      });
      mockQuizUpdate.mockResolvedValue({ id: 'quiz-1', status: 'published' });

      const updated = await publishQuiz('quiz-1');

      expect(updated.status).toBe('published');
      expect(mockQuizUpdate).toHaveBeenCalledWith({
        where: { id: 'quiz-1' },
        data: { status: 'published' },
      });
    });
  });

  describe('GET /api/attachments/[id]/download', () => {
    it('denies download with 403 when resolveLessonAccess rejects an unenrolled user', async () => {
      mockAttachmentFindUnique.mockResolvedValue({
        id: 'att-1',
        lessonId: 'les-1',
        fileName: 'syllabus.pdf',
        fileKey: 'https://cdn.example.com/syllabus.pdf',
        mimeType: 'application/pdf',
        lesson: { id: 'les-1' },
      });
      mockGetCurrentUser.mockResolvedValue({ id: 'stu-2', role: 'student', status: 'active' });
      mockResolveLessonAccess.mockResolvedValue({
        decision: { allowed: false, status: 403, reason: 'Enrollment required' },
      });

      const response = await downloadAttachmentGET(new Request('http://localhost/api/attachments/att-1/download'), {
        params: Promise.resolve({ id: 'att-1' }),
      });

      expect(response.status).toBe(403);
      const json = await response.json();
      expect(json.error?.message || json.message || JSON.stringify(json)).toContain('Enrollment required');
    });

    it('redirects external attachment URLs when lesson access is allowed', async () => {
      mockAttachmentFindUnique.mockResolvedValue({
        id: 'att-1',
        lessonId: 'les-1',
        fileName: 'slides.pdf',
        fileKey: 'https://cdn.example.com/slides.pdf',
        mimeType: 'application/pdf',
        lesson: { id: 'les-1' },
      });
      mockGetCurrentUser.mockResolvedValue({ id: 'stu-1', role: 'student', status: 'active' });
      mockResolveLessonAccess.mockResolvedValue({
        decision: { allowed: true, status: 200 },
      });

      const response = await downloadAttachmentGET(new Request('http://localhost/api/attachments/att-1/download'), {
        params: Promise.resolve({ id: 'att-1' }),
      });

      expect(response.status).toBe(307);
      expect(response.headers.get('location')).toBe('https://cdn.example.com/slides.pdf');
    });
  });
});
