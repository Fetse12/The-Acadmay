import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import Link from 'next/link';
import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { Plus, Edit3, Users, ExternalLink, ArrowLeft } from 'lucide-react';

export const metadata: Metadata = { title: 'My Authored Tracks | The Academy' };

export default async function InstructorCoursesPage() {
  const user = await getCurrentUser();
  if (!user?.id) redirect('/login');

  const courses = await db.course.findMany({
    where: user.role === 'admin' ? { deletedAt: null } : { instructorId: user.id, deletedAt: null },
    include: {
      modules: {
        include: { lessons: true },
      },
      enrollments: { where: { status: 'active' } },
    },
    orderBy: { updatedAt: 'desc' },
  });

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <Link
          href="/instructor"
          className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Return to Studio Dashboard
        </Link>

        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4 border-b border-[var(--border-default)] pb-6">
          <div>
            <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
              Authored Curriculum Catalog
            </h1>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Review and manage drafts, published tracks, and learner counts.
            </p>
          </div>

          <Link
            href="/instructor/courses/new"
            className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono font-medium px-4 py-2.5 rounded-[6px] inline-flex items-center gap-2 transition-colors self-start"
          >
            <Plus className="w-4 h-4" />
            Create New Track
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-12 text-center">
            <p className="text-xs font-mono text-[var(--text-secondary)] mb-4">
              You haven&apos;t created any courses yet.
            </p>
            <Link
              href="/instructor/courses/new"
              className="bg-[var(--accent-primary)] text-white text-xs font-mono px-4 py-2 rounded-[6px] inline-block"
            >
              Start Authoring First Course →
            </Link>
          </div>
        ) : (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-muted)] border-b border-[var(--border-default)] text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                  <th className="py-3.5 px-4">Track Title</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Modules & Lessons</th>
                  <th className="py-3.5 px-4">Learners</th>
                  <th className="py-3.5 px-4">Tuition</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)] text-xs">
                {courses.map((course) => {
                  const lessonCount = course.modules.reduce((acc, m) => acc + m.lessons.length, 0);

                  return (
                    <tr key={course.id} className="hover:bg-[var(--bg-canvas)] transition-colors">
                      <td className="py-4 px-4 font-medium text-[var(--text-primary)]">
                        <div>
                          <span className="font-serif font-semibold text-sm block">
                            {course.title}
                          </span>
                          <span className="text-[10px] font-mono text-[var(--text-secondary)] uppercase">
                            Level: {course.level}
                          </span>
                        </div>
                      </td>

                      <td className="py-4 px-4">
                        <span
                          className={`text-[10px] font-mono uppercase px-2 py-0.5 rounded-[4px] font-medium ${
                            course.status === 'published'
                              ? 'bg-[#DCFCE7] text-[#15803D]'
                              : course.status === 'in_review'
                              ? 'bg-[#FEF3C7] text-[#B45309]'
                              : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
                          }`}
                        >
                          {course.status.replace('_', ' ')}
                        </span>
                      </td>

                      <td className="py-4 px-4 font-mono text-[var(--text-secondary)] tabular-nums">
                        {course.modules.length} modules · {lessonCount} units
                      </td>

                      <td className="py-4 px-4 font-mono text-[var(--text-secondary)] tabular-nums">
                        <Link
                          href={`/instructor/courses/${course.id}/students`}
                          className="hover:text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                        >
                          <Users className="w-3 h-3" /> {course.enrollments.length}
                        </Link>
                      </td>

                      <td className="py-4 px-4 font-mono tabular-nums">
                        {course.priceMinor === 0 ? (
                          <span className="text-[#15803D] font-medium">Free</span>
                        ) : (
                          `${course.currency} ${(course.priceMinor / 100).toFixed(2)}`
                        )}
                      </td>

                      <td className="py-4 px-4 text-right">
                        <div className="flex items-center justify-end gap-2">
                          <Link
                            href={`/instructor/courses/${course.id}/edit`}
                            className="text-xs font-mono border border-[var(--border-default)] px-2.5 py-1 rounded-[4px] hover:bg-[var(--bg-muted)] text-[var(--text-primary)] transition-colors inline-flex items-center gap-1"
                          >
                            <Edit3 className="w-3 h-3" /> Edit
                          </Link>
                          <Link
                            href={`/courses/${course.slug}`}
                            target="_blank"
                            className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] p-1"
                            title="Public View"
                          >
                            <ExternalLink className="w-3.5 h-3.5" />
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
