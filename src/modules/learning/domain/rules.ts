export type CourseStatusName = 'draft' | 'in_review' | 'published' | 'archived';
export type EnrollmentStatusName = 'active' | 'completed' | 'revoked';

export type AccessUser = {
  id: string;
  role: string;
  status: string;
} | null;

export type AccessDecision =
  | { allowed: true }
  | { allowed: false; status: 401 | 403 | 404; reason: string };

export function decideLessonAccess(input: {
  courseExists: boolean;
  lessonExists: boolean;
  courseDeleted: boolean;
  courseStatus: CourseStatusName | null;
  user: AccessUser;
  isOwner: boolean;
  isPreview: boolean;
  enrollmentStatus: EnrollmentStatusName | null;
  locked: boolean;
}): AccessDecision {
  if (input.user?.status === 'suspended') {
    return { allowed: false, status: 403, reason: 'SUSPENDED' };
  }
  if (!input.courseExists || !input.lessonExists || input.courseDeleted) {
    return { allowed: false, status: 404, reason: 'NOT_FOUND' };
  }
  const staff = input.user?.role === 'admin' || input.isOwner;
  if ((input.courseStatus === 'draft' || input.courseStatus === 'in_review') && !staff) {
    return { allowed: false, status: 404, reason: 'NOT_FOUND' };
  }
  if (input.user?.role === 'admin') return { allowed: true };
  if (input.isOwner) return { allowed: true };
  if (input.isPreview && (input.courseStatus === 'published' || input.courseStatus === 'archived')) {
    return { allowed: true };
  }
  if (!input.user) return { allowed: false, status: 401, reason: 'SIGN_IN_REQUIRED' };
  if (input.enrollmentStatus !== 'active' && input.enrollmentStatus !== 'completed') {
    return { allowed: false, status: 403, reason: 'ENROLLMENT_REQUIRED' };
  }
  if (input.locked) return { allowed: false, status: 403, reason: 'LOCKED' };
  return { allowed: true };
}

export function lessonContentFinished(input: {
  lessonType: string;
  watchedPercent: number;
  markedComplete: boolean;
}): boolean {
  if (input.lessonType === 'text' || input.lessonType === 'file') return input.markedComplete;
  return input.watchedPercent >= 90 || input.markedComplete;
}

export function quizSatisfied(input: {
  hasPublishedQuiz: boolean;
  gatingMode: string | null;
  countedAttemptPassed: boolean;
}): boolean {
  if (!input.hasPublishedQuiz) return true;
  if (input.gatingMode === 'none' || input.gatingMode == null) return true;
  return input.countedAttemptPassed;
}

export function lessonIsComplete(contentFinished: boolean, quizOk: boolean): boolean {
  return contentFinished && quizOk;
}

export function progressPercent(completedLessons: number, totalLessons: number): number {
  if (totalLessons <= 0) return 0;
  return Math.round((100 * completedLessons) / totalLessons);
}

export type UnlockLesson = {
  id: string;
  isPreview: boolean;
  isOptional?: boolean;
  gatingMode: string | null;
  passed: boolean;
  complete: boolean;
};

/** Previous lesson must be passed when it gates with unlock_next. Sequential courses also require it complete. */
export function isLessonUnlocked(input: {
  lesson: UnlockLesson;
  previous: UnlockLesson | null;
  isOwnerOrAdmin: boolean;
  sequentialOnly: boolean;
}): boolean {
  if (input.lesson.isPreview || input.isOwnerOrAdmin) return true;
  if (!input.previous) return true;
  if (input.previous.gatingMode === 'unlock_next' && !input.previous.passed) return false;
  if (input.sequentialOnly && !input.previous.complete) return false;
  return true;
}
