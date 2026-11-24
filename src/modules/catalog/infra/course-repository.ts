import { db } from '@/lib/db';

export const courseRepository = {
  findById(id: string) {
    return db.course.findUnique({
      where: { id },
      include: {
        instructor: true,
        modules: {
          orderBy: { position: 'asc' },
          include: { lessons: { orderBy: { position: 'asc' } } },
        },
        categories: { include: { category: true } },
      },
    });
  },
  findBySlug(slug: string) {
    return db.course.findUnique({
      where: { slug },
      include: {
        instructor: true,
        modules: {
          orderBy: { position: 'asc' },
          include: { lessons: { orderBy: { position: 'asc' } } },
        },
        categories: { include: { category: true } },
      },
    });
  },
};
