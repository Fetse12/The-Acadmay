import { db } from '@/lib/db';
import type { Metadata } from 'next';
import Link from 'next/link';
import { BookOpen, ExternalLink } from 'lucide-react';
import { ApproveButton } from './_components/approve-button';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Course Catalog Moderation | Admin' };

const STATUS_COLORS: Record<string, string> = {
  published: 'bg-green-50 text-green-700 border-green-200',
  in_review: 'bg-yellow-50 text-yellow-700 border-yellow-200',
  draft: 'bg-gray-100 text-gray-600 border-gray-200',
};

export default async function AdminCoursesPage() {
  let courses: {
    id: string;
    title: string;
    slug: string;
    level: string;
    status: string;
    priceMinor: number;
    currency: string;
    instructor: { name: string; email: string };
    _count: { enrollments: number; modules: number };
  }[] = [];

  let dbError: string | null = null;

  try {
    courses = await db.course.findMany({
      where: { deletedAt: null },
      orderBy: [{ status: 'asc' }, { createdAt: 'desc' }],
      take: 100,
      include: {
        instructor: { select: { name: true, email: true } },
        _count: { select: { enrollments: true, modules: true } },
      },
    });
  } catch (err) {
    dbError = 'Could not connect to database. Showing no courses.';
    console.error('[AdminCoursesPage] DB error:', err);
  }

  const pendingCount = courses.filter((c) => c.status !== 'published').length;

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
            {pendingCount > 0 && (
              <span className="ml-2 inline-flex items-center px-2 py-0.5 rounded-[4px] bg-yellow-50 border border-yellow-200 text-yellow-700 font-mono text-[10px] font-semibold">
                {pendingCount} pending approval
              </span>
            )}
          </p>
        </div>

        {dbError && (
          <div className="rounded-[6px] border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 font-mono">
            {dbError}
          </div>
        )}

        {courses.length === 0 && !dbError ? (
          <div className="text-center py-16 text-[var(--text-secondary)] text-sm font-mono">
            No courses found in the database.
          </div>
        ) : (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-x-auto shadow-sm">
            <table className="w-full text-left border-collapse min-w-[700px]">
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
                      <span className="font-medium text-[var(--text-primary)] block">
                        {course.instructor.name}
                      </span>
                      <span className="text-[10px] font-mono">{course.instructor.email}</span>
                    </td>
                    <td className="py-3 px-4">
                      <span
                        className={`text-[10px] font-mono px-2 py-0.5 rounded-[4px] uppercase font-semibold border ${
                          STATUS_COLORS[course.status] ?? 'bg-gray-100 text-gray-600 border-gray-200'
                        }`}
                      >
                        {course.status.replace('_', ' ')}
                      </span>
                    </td>
                    <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">
                      {course._count?.modules ?? 0} Modules
                    </td>
                    <td className="py-3 px-4 font-mono font-medium text-[var(--text-primary)]">
                      {course.priceMinor === 0
                        ? 'Free'
                        : `${course.priceMinor.toLocaleString()} ${course.currency}`}
                    </td>
                    <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">
                      {course._count?.enrollments ?? 0}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="inline-flex items-center gap-3 justify-end">
                        <Link
                          href={`/courses/${course.slug}`}
                          className="text-xs font-mono text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                          title="Preview course page"
                        >
                          Preview <ExternalLink className="w-3 h-3" />
                        </Link>
                        {course.status !== 'published' && (
                          <ApproveButton
                            courseId={course.id}
                            courseTitle={course.title}
                          />
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
