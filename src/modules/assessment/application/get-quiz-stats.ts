import { db } from '@/lib/db';

export async function getQuizStats(quizId: string) {
  const attempts = await db.quizAttempt.findMany({
    where: { quizId, status: 'submitted' },
    select: { scorePercent: true, passed: true },
  });

  const total = attempts.length;
  const passed = attempts.filter((a) => a.passed).length;
  const passRate = total > 0 ? Math.round((passed / total) * 100) : 0;
  const avgScore =
    total > 0
      ? Math.round(attempts.reduce((sum, a) => sum + Number(a.scorePercent ?? 0), 0) / total)
      : 0;

  return {
    totalAttempts: total,
    passedAttempts: passed,
    passRate,
    avgScore,
  };
}
