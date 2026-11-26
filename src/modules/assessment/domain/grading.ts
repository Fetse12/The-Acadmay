export type SnapshotOption = { id: string; isCorrect?: boolean; text?: string };
export type SnapshotQuestion = {
  id: string;
  type: string;
  points: number | string;
  options?: SnapshotOption[];
  config?: { acceptedAnswers?: string[] } | null;
};

export type CountedAttempt = {
  scorePercent: number;
  passed: boolean;
  submittedAt: string | Date | null;
  supersededAt: string | Date | null;
  status: string;
};

function asIdSet(value: unknown): string[] {
  if (Array.isArray(value)) return value.map(String);
  if (typeof value === 'string' && value) return [value];
  return [];
}

function normalizeAnswer(value: string): string {
  return value.trim().toLowerCase().replace(/\s+/g, ' ');
}

export function gradeQuestion(question: SnapshotQuestion, response: unknown): { correct: boolean; points: number } {
  const points = Number(question.points) || 0;
  const correctIds = (question.options ?? []).filter((option) => option.isCorrect).map((option) => option.id);

  if (question.type === 'single' || question.type === 'true_false') {
    const selected = asIdSet(response);
    const correct = selected.length === 1 && correctIds.length === 1 && selected[0] === correctIds[0];
    return { correct, points: correct ? points : 0 };
  }

  if (question.type === 'multiple') {
    const selected = new Set(asIdSet(response));
    const expected = new Set(correctIds);
    const correct =
      selected.size === expected.size && [...selected].every((id) => expected.has(id));
    return { correct, points: correct ? points : 0 };
  }

  if (question.type === 'short_answer' || question.type === 'fill_blank') {
    const accepted = (question.config?.acceptedAnswers ?? []).map(normalizeAnswer);
    const given = normalizeAnswer(typeof response === 'string' ? response : '');
    const correct = given.length > 0 && accepted.includes(given);
    return { correct, points: correct ? points : 0 };
  }

  return { correct: false, points: 0 };
}

export function gradeSnapshot(input: {
  questions: SnapshotQuestion[];
  responses: Record<string, unknown>;
  passPercent: number;
}): { pointsEarned: number; pointsPossible: number; scorePercent: number; passed: boolean; perQuestion: Array<{ questionId: string; correct: boolean; points: number }> } {
  let pointsEarned = 0;
  let pointsPossible = 0;
  const perQuestion = input.questions.map((question) => {
    const points = Number(question.points) || 0;
    pointsPossible += points;
    const graded = gradeQuestion(question, input.responses[question.id]);
    pointsEarned += graded.points;
    return { questionId: question.id, correct: graded.correct, points: graded.points };
  });
  const scorePercent = pointsPossible > 0 ? Math.round((100 * pointsEarned) / pointsPossible) : 0;
  return {
    pointsEarned,
    pointsPossible,
    scorePercent,
    passed: scorePercent >= input.passPercent,
    perQuestion,
  };
}

export function countedAttempt(
  attempts: CountedAttempt[],
  policy: 'best' | 'latest',
): CountedAttempt | null {
  const submitted = attempts.filter(
    (attempt) => attempt.status === 'submitted' && !attempt.supersededAt,
  );
  if (submitted.length === 0) return null;
  if (policy === 'latest') {
    return [...submitted].sort((a, b) => {
      const at = a.submittedAt ? new Date(a.submittedAt).getTime() : 0;
      const bt = b.submittedAt ? new Date(b.submittedAt).getTime() : 0;
      return bt - at;
    })[0];
  }
  return [...submitted].sort((a, b) => b.scorePercent - a.scorePercent)[0];
}

export function attemptsRemaining(submittedCount: number, maxAttempts: number | null): boolean {
  if (maxAttempts == null) return true;
  return submittedCount < maxAttempts;
}

export function canRevealAnswers(setting: string, passed: boolean, attemptsLeft: boolean): boolean {
  if (setting === 'never') return false;
  if (setting === 'after_submit') return true;
  if (setting === 'after_pass') return passed;
  if (setting === 'after_attempts_exhausted') return !attemptsLeft;
  return false;
}
