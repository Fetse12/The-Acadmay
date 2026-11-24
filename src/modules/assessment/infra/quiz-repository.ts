import { db } from '@/lib/db';

export const quizRepository = {
  findQuizByLessonId(lessonId: string) {
    return db.quiz.findUnique({
      where: { lessonId },
      include: {
        questions: {
          orderBy: { position: 'asc' },
          include: { options: { orderBy: { position: 'asc' } } },
        },
      },
    });
  },
  findAttemptById(id: string) {
    return db.quizAttempt.findUnique({
      where: { id },
      include: { answers: true, quiz: true },
    });
  },
};
