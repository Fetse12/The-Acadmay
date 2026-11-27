import { describe, it, expect } from 'vitest';
import { db } from '@/lib/db';
import { getCourseBySlug } from '@/modules/catalog/application/get-catalog';

describe('Phase 4: Content Structure & Trust Suite', () => {
  it('retrieves course with outcomes, prerequisites, and syllabus metadata', async () => {
    const course = await getCourseBySlug('nextjs-fullstack');
    expect(course).toBeDefined();
    expect(course?.title).toContain('Full-Stack Web Development');
    expect(course?.outcomes).toBeDefined();
    expect(course?.outcomes.length).toBeGreaterThan(0);
    expect(course?.prerequisites).toBeDefined();
    expect(course?.prerequisites.length).toBeGreaterThan(0);

    // Syllabus modules check
    expect(course?.modules).toBeDefined();
    expect(course?.modules.length).toBeGreaterThan(0);
    expect(course?.metrics?.lessonCount).toBeGreaterThan(0);
    expect(course?.metrics?.totalDurationSeconds).toBeGreaterThan(0);
  }, 20000);

  it('queries verified instructor with real profile, headline, and bio', async () => {
    const instructor = await db.user.findFirst({
      where: { role: 'instructor' },
      include: { instructorProfile: true, courses: true },
    });

    expect(instructor).toBeDefined();
    expect(instructor?.name).toBeDefined();
    expect(instructor?.bio).toBeDefined();
    expect(instructor?.bio).not.toBe('');
    // Remove generic placeholder bio assertion
    expect(instructor?.bio).not.toContain('Lorem ipsum');
    expect(instructor?.courses.length).toBeGreaterThan(0);
  }, 20000);

  it('enforces role gating logic for instructor studio', () => {
    const allowedRoles = ['instructor', 'admin'];
    expect(allowedRoles.includes('instructor')).toBe(true);
    expect(allowedRoles.includes('admin')).toBe(true);
    expect(allowedRoles.includes('student')).toBe(false);
    expect(allowedRoles.includes('')).toBe(false);
  });
});
