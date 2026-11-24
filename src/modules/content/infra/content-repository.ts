import { db } from '@/lib/db';

export const contentRepository = {
  findLessonById(id: string) {
    return db.lesson.findUnique({
      where: { id },
      include: { module: true, attachments: true, quiz: true },
    });
  },
  findModuleById(id: string) {
    return db.module.findUnique({
      where: { id },
      include: { lessons: { orderBy: { position: 'asc' } } },
    });
  },
  listCourseOutline(courseId: string) {
    return db.module.findMany({
      where: { courseId },
      orderBy: { position: 'asc' },
      include: {
        lessons: {
          orderBy: { position: 'asc' },
        },
      },
    });
  },
};
