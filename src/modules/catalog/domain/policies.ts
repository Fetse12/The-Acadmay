import type { Course, User } from '@prisma/client';

export function canEditCourse(course: Course, user: User): boolean {
  return course.instructorId === user.id || user.role === 'admin';
}

export function canPublishCourse(user: User): boolean {
  return user.role === 'instructor' || user.role === 'admin';
}
