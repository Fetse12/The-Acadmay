import { inngest } from './inngest-client';
import { db } from '@/lib/db';
import { AttemptStatus } from '@prisma/client';

export const expireAttemptsJob = inngest.createFunction(
  { id: 'expire-attempts', name: 'Expire Overdue Quiz Attempts' },
  { cron: '*/15 * * * *' }, // every 15 min
  async () => {
    const now = new Date();
    const result = await db.quizAttempt.updateMany({
      where: {
        status: AttemptStatus.in_progress,
        deadlineAt: { lt: now },
      },
      data: { status: AttemptStatus.expired },
    });
    return { expiredCount: result.count };
  },
);
