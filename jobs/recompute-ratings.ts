import { inngest } from './inngest-client';
import { db } from '@/lib/db';

export const recomputeRatingsJob = inngest.createFunction(
  { id: 'recompute-ratings', name: 'Recompute Course Ratings' },
  { cron: '0 2 * * *' }, // every night at 2am
  async () => {
    const courses = await db.course.findMany({ select: { id: true } });
    for (const c of courses) {
      const reviews = await db.review.findMany({
        where: { courseId: c.id, status: 'visible' },
        select: { rating: true },
      });
      const count = reviews.length;
      const avg = count > 0 ? reviews.reduce((acc, r) => acc + r.rating, 0) / count : 0;
      await db.course.update({
        where: { id: c.id },
        data: { ratingAvg: avg, ratingCount: count },
      });
    }
    return { processed: courses.length };
  },
);
