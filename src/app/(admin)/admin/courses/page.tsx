import { db } from '@/lib/db';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, ExternalLink } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Course Catalog Moderation | Admin' };

const DEMO_ADMIN_COURSES = [
  {
    id: 'demo-course-1',
    title: 'Full-Stack Web Development with Next.js & PostgreSQL',
    slug: 'nextjs-fullstack',
    level: 'intermediate',
    status: 'published',
    priceMinor: 4999,
    currency: 'ETB',
    instructor: { name: 'Sara Tadesse', email: 'instructor@academy.com' },
    _count: { enrollments: 34, modules: 2 },
  },
  {
    id: 'demo-course-2',
    title: 'Fintech & Payment Integration with Chapa & Telebirr',
    slug: 'fintech-payments',
    level: 'advanced',
    status: 'published',
    priceMinor: 3500,
    currency: 'ETB',
    instructor: { name: 'Dawit Haile', email: 'dawit@academy.com' },
    _count: { enrollments: 28, modules: 1 },
  },
  {
    id: 'demo-course-3',
    title: 'Cloud-Native Distributed Systems with Go & Kubernetes',
    slug: 'cloud-native-go',
    level: 'advanced',
    status: 'in_review',
    priceMinor: 6200,
    currency: 'ETB',
    instructor: { name: 'Abebe Mengistu', email: 'abebe.m@academy.com' },
    _count: { enrollments: 0, modules: 3 },
  },
];

export default async function AdminCoursesPage() {
  let courses: any[] = [];
  try {
    courses = await db.course.findMany({
      where: { deletedAt: null },
      orderBy: { createdAt: 'desc' },
      take: 50,
      include: {
        instructor: { select: { name: true, email: true } },
        _count: { select: { enrollments: true, modules: true } },
      },
    });
  } catch {
    // Database offline fallback
  }

  if (courses.length === 0) {
    courses = DEMO_ADMIN_COURSES;
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <BookOpen className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Curriculum Moderation
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            All Curriculum Tracks ({courses.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Review draft and submitted tracks, verify course content, and manage publication states.
          </p>
        </div>

        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-muted)] border-b border-[var(--border-default)] text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                <th className="py-3 px-4">Track Title</th>
                <th className="py-3 px-4">Instructor</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4">Structure</th>
                <th className="py-3 px-4">Tuition</th>
                <th className="py-3 px-4">Enrolled</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)] text-xs">
              {courses.map((course) => (
                <tr key={course.id} className="hover:bg-[var(--bg-canvas)] transition-colors">
                  <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                    <span className="font-serif font-semibold block">{course.title}</span>
                    <span className="text-[10px] font-mono text-[var(--text-secondary)]">
                      Level: {course.level}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-[var(--text-secondary)]">
                    <span className="font-medium text-[var(--text-primary)] block">{course.instructor.name}</span>
                    <span className="text-[10px] font-mono">{course.instructor.email}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span
                      className={`text-[10px] font-mono px-2 py-0.5 rounded-[4px] uppercase font-semibold ${
                        course.status === 'published'
                          ? 'bg-[var(--accent-subtle)] text-[var(--accent-primary)] border border-[var(--border-default)]'
                          : 'bg-[var(--bg-muted)] text-[var(--text-secondary)] border border-[var(--border-default)]'
                      }`}
                    >
                      {course.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">
                    {course._count?.modules || 0} Modules
                  </td>
                  <td className="py-3 px-4 font-mono font-medium text-[var(--text-primary)]">
                    {course.priceMinor === 0 ? 'Free' : `${course.priceMinor.toLocaleString()} ${course.currency}`}
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">
                    {course._count?.enrollments || 0}
                  </td>
                  <td className="py-3 px-4 text-right">
                    <Link
                      href={`/courses/${course.slug}`}
                      className="text-xs font-mono text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                    >
                      Preview <ExternalLink className="w-3 h-3" />
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
