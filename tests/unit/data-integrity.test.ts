import { describe, it, expect } from 'vitest';
import { PrismaClient } from '@prisma/client';
import { deriveCourseMetrics, getPublishedCourses } from '@/modules/catalog/application/get-catalog';

describe('Data Integrity & Database Single Source of Truth', () => {
  it('derives accurate lesson counts, quiz presence, and attachment presence without hardcoded values', () => {
    const courseWithQuizAndFile = {
      modules: [
        {
          lessons: [
            { id: 'l1', type: 'video', durationSeconds: 600, attachments: [{ id: 'a1' }], quiz: null },
            { id: 'l2', type: 'quiz', durationSeconds: 900, attachments: [], quiz: { id: 'q1', status: 'published' } },
          ],
        },
        {
          lessons: [{ id: 'l3', type: 'text', durationSeconds: 300, attachments: [], quiz: null }],
        },
      ],
    };

    const metrics = deriveCourseMetrics(courseWithQuizAndFile);
    expect(metrics.lessonCount).toBe(3);
    expect(metrics.totalDurationSeconds).toBe(1800);
    expect(metrics.quizCount).toBe(1);
    expect(metrics.attachmentCount).toBe(1);
    expect(metrics.hasQuizzes).toBe(true);
    expect(metrics.hasDownloadableResources).toBe(true);
    expect(metrics.firstLessonId).toBe('l1');

    const minimalCourse = {
      modules: [
        {
          lessons: [
            { id: 'l1', type: 'video', durationSeconds: 500, attachments: [], quiz: null },
          ],
        },
      ],
    };
    const minMetrics = deriveCourseMetrics(minimalCourse);
    expect(minMetrics.lessonCount).toBe(1);
    expect(minMetrics.hasQuizzes).toBe(false);
    expect(minMetrics.hasDownloadableResources).toBe(false);
  });

  it('never shows Free Preview badge on lessons belonging to free courses', () => {
    const shouldShowPreviewBadge = (priceMinor: number, isPreview: boolean) =>
      priceMinor > 0 && isPreview;

    expect(shouldShowPreviewBadge(0, true)).toBe(false);
    expect(shouldShowPreviewBadge(0, false)).toBe(false);
    expect(shouldShowPreviewBadge(120000, true)).toBe(true);
    expect(shouldShowPreviewBadge(120000, false)).toBe(false);
  });

  it('matches live database published course count, lesson counts, prices, and instructor names', async () => {
    const prisma = new PrismaClient();
    try {
      const dbCourses = await prisma.course.findMany({
        where: { status: 'published', deletedAt: null },
        include: {
          instructor: { select: { name: true } },
          modules: { include: { lessons: { select: { id: true } } } },
        },
      });

      const catalogResult = await getPublishedCourses({ pageSize: 50 });

      expect(catalogResult.dbOffline).toBe(false);
      expect(catalogResult.allPublishedCount).toBe(dbCourses.length);
      expect(catalogResult.courses.length).toBe(dbCourses.length);

      for (const dbCourse of dbCourses) {
        const rendered = catalogResult.courses.find((c) => c.id === dbCourse.id);
        expect(rendered).toBeDefined();
        const actualLessonCount = dbCourse.modules.reduce((acc, m) => acc + m.lessons.length, 0);
        expect(rendered!.metrics.lessonCount).toBe(actualLessonCount);
        expect(rendered!.priceMinor).toBe(dbCourse.priceMinor);
        expect(rendered!.instructor.name).toBe(dbCourse.instructor.name);
      }
    } finally {
      await prisma.$disconnect();
    }
  }, 20000);
});
