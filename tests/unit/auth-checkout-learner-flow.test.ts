import { describe, it, expect } from 'vitest';
import {
  decideLessonAccess,
  isLessonUnlocked,
  lessonContentFinished,
  quizSatisfied,
  lessonIsComplete,
  progressPercent,
} from '@/modules/learning/domain/rules';
import { paymentAmountDecision } from '@/modules/commerce/domain/checkout-rules';

describe('Phase 3: Auth, Checkout & Learner Flow Suite', () => {
  describe('Access Decision Hierarchy (Section 6)', () => {
    const studentUser = { id: 'student-1', role: 'student', status: 'active' };
    const adminUser = { id: 'admin-1', role: 'admin', status: 'active' };
    const instructorUser = { id: 'inst-1', role: 'instructor', status: 'active' };

    it('returns 404 for deleted or non-existent course/lesson', () => {
      const decision = decideLessonAccess({
        courseExists: true,
        lessonExists: false,
        courseDeleted: false,
        courseStatus: 'published',
        user: studentUser,
        isOwner: false,
        isPreview: false,
        enrollmentStatus: 'active',
        locked: false,
      });
      expect(decision.allowed).toBe(false);
      if (!decision.allowed) {
        expect(decision.status).toBe(404);
        expect(decision.reason).toBe('NOT_FOUND');
      }
    });

    it('returns 404 for draft course accessed by normal student (does not leak unpublished existence)', () => {
      const decision = decideLessonAccess({
        courseExists: true,
        lessonExists: true,
        courseDeleted: false,
        courseStatus: 'draft',
        user: studentUser,
        isOwner: false,
        isPreview: false,
        enrollmentStatus: null,
        locked: false,
      });
      expect(decision.allowed).toBe(false);
      if (!decision.allowed) {
        expect(decision.status).toBe(404);
        expect(decision.reason).toBe('NOT_FOUND');
      }
    });

    it('allows course owner and admin to access draft course lessons', () => {
      const ownerDecision = decideLessonAccess({
        courseExists: true,
        lessonExists: true,
        courseDeleted: false,
        courseStatus: 'draft',
        user: instructorUser,
        isOwner: true,
        isPreview: false,
        enrollmentStatus: null,
        locked: false,
      });
      expect(ownerDecision.allowed).toBe(true);

      const adminDecision = decideLessonAccess({
        courseExists: true,
        lessonExists: true,
        courseDeleted: false,
        courseStatus: 'draft',
        user: adminUser,
        isOwner: false,
        isPreview: false,
        enrollmentStatus: null,
        locked: false,
      });
      expect(adminDecision.allowed).toBe(true);
    });

    it('allows public visitor to view preview lessons on published courses', () => {
      const visitorDecision = decideLessonAccess({
        courseExists: true,
        lessonExists: true,
        courseDeleted: false,
        courseStatus: 'published',
        user: null, // unauthenticated visitor
        isOwner: false,
        isPreview: true,
        enrollmentStatus: null,
        locked: false,
      });
      expect(visitorDecision.allowed).toBe(true);
    });

    it('returns 401 for unauthenticated visitor trying to view non-preview lesson', () => {
      const decision = decideLessonAccess({
        courseExists: true,
        lessonExists: true,
        courseDeleted: false,
        courseStatus: 'published',
        user: null,
        isOwner: false,
        isPreview: false,
        enrollmentStatus: null,
        locked: false,
      });
      expect(decision.allowed).toBe(false);
      if (!decision.allowed) {
        expect(decision.status).toBe(401);
        expect(decision.reason).toBe('SIGN_IN_REQUIRED');
      }
    });

    it('returns 403 ENROLLMENT_REQUIRED for authenticated student without active enrollment', () => {
      const decision = decideLessonAccess({
        courseExists: true,
        lessonExists: true,
        courseDeleted: false,
        courseStatus: 'published',
        user: studentUser,
        isOwner: false,
        isPreview: false,
        enrollmentStatus: null,
        locked: false,
      });
      expect(decision.allowed).toBe(false);
      if (!decision.allowed) {
        expect(decision.status).toBe(403);
        expect(decision.reason).toBe('ENROLLMENT_REQUIRED');
      }
    });

    it('returns 403 LOCKED when previous sequential lesson or gating quiz is not satisfied', () => {
      const decision = decideLessonAccess({
        courseExists: true,
        lessonExists: true,
        courseDeleted: false,
        courseStatus: 'published',
        user: studentUser,
        isOwner: false,
        isPreview: false,
        enrollmentStatus: 'active',
        locked: true,
      });
      expect(decision.allowed).toBe(false);
      if (!decision.allowed) {
        expect(decision.status).toBe(403);
        expect(decision.reason).toBe('LOCKED');
      }
    });

    it('allows authenticated enrolled student when all prerequisites are met', () => {
      const decision = decideLessonAccess({
        courseExists: true,
        lessonExists: true,
        courseDeleted: false,
        courseStatus: 'published',
        user: studentUser,
        isOwner: false,
        isPreview: false,
        enrollmentStatus: 'active',
        locked: false,
      });
      expect(decision.allowed).toBe(true);
    });
  });

  describe('Sequential Mode & Gating Quiz Unlock Rules', () => {
    it('locks next lesson if sequentialOnly is true and previous lesson is not completed', () => {
      const isUnlocked = isLessonUnlocked({
        lesson: { id: 'l2', isPreview: false, gatingMode: null, passed: false, complete: false },
        previous: { id: 'l1', isPreview: false, gatingMode: null, passed: false, complete: false },
        isOwnerOrAdmin: false,
        sequentialOnly: true,
      });
      expect(isUnlocked).toBe(false);
    });

    it('locks next lesson if previous lesson has unlock_next quiz that was not passed', () => {
      const isUnlocked = isLessonUnlocked({
        lesson: { id: 'l2', isPreview: false, gatingMode: null, passed: false, complete: false },
        previous: { id: 'l1', isPreview: false, gatingMode: 'unlock_next', passed: false, complete: true },
        isOwnerOrAdmin: false,
        sequentialOnly: false,
      });
      expect(isUnlocked).toBe(false);
    });

    it('unlocks next lesson once previous gating quiz is passed', () => {
      const isUnlocked = isLessonUnlocked({
        lesson: { id: 'l2', isPreview: false, gatingMode: null, passed: false, complete: false },
        previous: { id: 'l1', isPreview: false, gatingMode: 'unlock_next', passed: true, complete: true },
        isOwnerOrAdmin: false,
        sequentialOnly: false,
      });
      expect(isUnlocked).toBe(true);
    });
  });

  describe('Lesson & Course Completion Calculations (Section 5)', () => {
    it('marks video finished only when watched >= 90% or manually completed', () => {
      expect(lessonContentFinished({ lessonType: 'video', watchedPercent: 89, markedComplete: false })).toBe(false);
      expect(lessonContentFinished({ lessonType: 'video', watchedPercent: 90, markedComplete: false })).toBe(true);
      expect(lessonContentFinished({ lessonType: 'video', watchedPercent: 20, markedComplete: true })).toBe(true);
    });

    it('requires quiz to be passed if gating is complete_lesson', () => {
      expect(quizSatisfied({ hasPublishedQuiz: true, gatingMode: 'complete_lesson', countedAttemptPassed: false })).toBe(false);
      expect(quizSatisfied({ hasPublishedQuiz: true, gatingMode: 'complete_lesson', countedAttemptPassed: true })).toBe(true);
    });

    it('completes lesson only when content is finished AND quiz is satisfied', () => {
      expect(lessonIsComplete(true, true)).toBe(true);
      expect(lessonIsComplete(true, false)).toBe(false);
      expect(lessonIsComplete(false, true)).toBe(false);
    });

    it('calculates integer progress percentage correctly', () => {
      expect(progressPercent(3, 4)).toBe(75);
      expect(progressPercent(1, 3)).toBe(33);
      expect(progressPercent(4, 4)).toBe(100);
      expect(progressPercent(0, 0)).toBe(0);
    });
  });

  describe('Payment Verification & Amount Mismatch Safety', () => {
    it('detects and flags amount and currency mismatches', () => {
      const validDecision = paymentAmountDecision({
        orderAmountMinor: 150000, // 1,500.00 ETB
        orderCurrency: 'ETB',
        paidAmount: 1500,
        paidCurrency: 'ETB',
      });
      expect(validDecision).toBe('match');

      const amountMismatch = paymentAmountDecision({
        orderAmountMinor: 150000,
        orderCurrency: 'ETB',
        paidAmount: 500, // Underpaid
        paidCurrency: 'ETB',
      });
      expect(amountMismatch).toBe('mismatch');

      const currencyMismatch = paymentAmountDecision({
        orderAmountMinor: 150000,
        orderCurrency: 'ETB',
        paidAmount: 1500,
        paidCurrency: 'USD',
      });
      expect(currencyMismatch).toBe('mismatch');
    });
  });
});
