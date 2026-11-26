export type QuizOptionInput = { isCorrect?: boolean };
export type QuizQuestionInput = {
  id?: string;
  type: string;
  points: number | string;
  options?: QuizOptionInput[];
};

export function quizPublishIssues(input: {
  passPercent: number;
  timeLimitSeconds: number | null;
  questions: QuizQuestionInput[];
}): string[] {
  const issues: string[] = [];
  if (!Number.isInteger(input.passPercent) || input.passPercent < 1 || input.passPercent > 100) {
    issues.push('Pass mark must be an integer from 1 to 100');
  }
  if (input.timeLimitSeconds != null && input.timeLimitSeconds < 60) {
    issues.push('Time limit must be empty or at least 60 seconds');
  }
  if (input.questions.length === 0) {
    issues.push('Quiz needs at least one question');
  }
  input.questions.forEach((question, index) => {
    const label = `Question ${index + 1}`;
    const points = Number(question.points);
    if (!Number.isFinite(points) || points <= 0) issues.push(`${label}: points must be greater than 0`);
    const choice = question.type === 'single' || question.type === 'multiple' || question.type === 'true_false';
    if (!choice) return;
    const options = question.options ?? [];
    if (options.length < 2 || options.length > 6) {
      issues.push(`${label}: choice questions need 2 to 6 options`);
    }
    const correct = options.filter((option) => option.isCorrect).length;
    if (question.type === 'single' || question.type === 'true_false') {
      if (correct !== 1) issues.push(`${label}: must have exactly one correct option`);
    } else if (correct < 1) {
      issues.push(`${label}: multiple choice needs at least one correct option`);
    }
  });
  return issues;
}
