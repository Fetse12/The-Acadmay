import type { Course, User } from '@prisma/client';

export function canManageCourseContent(course: Course, user: User): boolean {
  return course.instructorId === user.id || user.role === 'admin';
}
