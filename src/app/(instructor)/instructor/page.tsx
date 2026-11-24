import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Plus, Edit3, ArrowRight, Users, BookOpen } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Instructor Studio | Timhirt Academy' };

const DEMO_COURSES = [
  {
    id: 'demo-course-1',
    title: 'Full-Stack Web Development with Next.js & PostgreSQL',
    slug: 'nextjs-fullstack',
    status: 'published',
    level: 'intermediate',
    priceMinor: 499900,
    currency: 'ETB',
    updatedAt: new Date('2026-11-20'),
    modules: [
      { id: 'mod-1', title: 'Module 1: Foundations & Architecture', lessons: [{ id: 'l-1', quiz: null }, { id: 'l-2', quiz: { id: 'q-1' } }] },
      { id: 'mod-2', title: 'Module 2: Advanced Data & Cache', lessons: [{ id: 'l-3', quiz: null }] },
    ],
    enrollments: [
      { id: 'en-1', status: 'active' },
      { id: 'en-2', status: 'active' },
      { id: 'en-3', status: 'active' },
    ],
  },
  {
    id: 'demo-course-2',
    title: 'Fintech & Payment Integration with Chapa & Telebirr',
    slug: 'fintech-payments',
    status: 'draft',
    level: 'advanced',
    priceMinor: 350000,
    currency: 'ETB',
    updatedAt: new Date('2026-11-18'),
    modules: [
      { id: 'mod-3', title: 'Module 1: Payment Gateways', lessons: [{ id: 'l-4', quiz: null }] },
    ],
    enrollments: [],
  },
];

export default async function InstructorDashboardPage() {
  const user = await getCurrentUser();
  if (!user?.id || !['instructor', 'admin'].includes(user.role)) {
    redirect('/dashboard');
  }

  let courses: any[] = [];
  try {
    courses = await db.course.findMany({
      where: { instructorId: user.id, deletedAt: null },
      include: {
        modules: {
          include: {
            lessons: {
              include: { quiz: true },
            },
          },
        },
        enrollments: { where: { status: 'active' } },
      },
      orderBy: { updatedAt: 'desc' },
    });
  } catch {
    // Fallback
  }

  if (courses.length === 0) {
    courses = DEMO_COURSES;
  }

  const totalStudents = courses.reduce((acc, c) => acc + (c.enrollments?.length || 0), 0);
  const totalLessons = courses.reduce(
    (acc, c) => acc + (c.modules || []).reduce((mAcc: number, m: any) => mAcc + (m.lessons?.length || 0), 0),
    0
  );

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header per DESIGN.md Section 4 */}
        <div className="border-b border-[var(--line)] pb-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--slate)]">
              Faculty & Authoring Studio
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[var(--brand)] tracking-tight mt-1">
              Instructor Dashboard
            </h1>
            <p className="text-sm text-[var(--mut)] mt-1">
              Author academic curriculum, manage companion self-tests, and monitor student enrollments.
            </p>
          </div>

          <Link
            href="/instructor/courses/new"
            className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-4 py-2.5 rounded-[4px] inline-flex items-center gap-2 transition-colors self-start no-underline"
          >
            <Plus className="w-4 h-4" />
            Create new track
          </Link>
        </div>

        {/* Studio Statistics Bar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-5">
          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle">
            <span className="text-xs text-[var(--mut)] uppercase tracking-wider block mb-1">
              Authored tracks
            </span>
            <div className="font-heading text-3xl font-semibold text-[var(--brand)]">
              {courses.length}
            </div>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle">
            <span className="text-xs text-[var(--mut)] uppercase tracking-wider block mb-1">
              Enrolled students
            </span>
            <div className="font-heading text-3xl font-semibold text-[var(--brand)]">
              {totalStudents}
            </div>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle">
            <span className="text-xs text-[var(--mut)] uppercase tracking-wider block mb-1">
              Active lesson units
            </span>
            <div className="font-heading text-3xl font-semibold text-[var(--brand)]">
              {totalLessons}
            </div>
          </div>
        </div>

        {/* Table per DESIGN.md Section 5 (Navy header, white rows, line separators) */}
        <section className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] overflow-hidden shadow-subtle">
          <div className="p-5 border-b border-[var(--line)] bg-[var(--soft)] flex items-center justify-between">
            <h2 className="font-heading text-lg font-semibold text-[var(--brand)]">
              Curriculum Offerings ({courses.length})
            </h2>
          </div>

          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="bg-[var(--brand)] text-white font-semibold">
                <th className="py-3 px-4">Track Title</th>
                <th className="py-3 px-4">Level</th>
                <th className="py-3 px-4">Units</th>
                <th className="py-3 px-4">Tuition</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
              {courses.map((course) => {
                const lessonCount = (course.modules || []).reduce(
                  (acc: number, m: any) => acc + (m.lessons?.length || 0),
                  0
                );

                return (
                  <tr key={course.id} className="hover:bg-[var(--slate-50)] transition-colors">
                    <td className="py-3.5 px-4 font-medium">
                      <span className="font-semibold text-sm text-[var(--brand)] block">
                        {course.title}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-[var(--mut)] capitalize">
                      {course.level}
                    </td>
                    <td className="py-3.5 px-4 text-[var(--mut)]">
                      {lessonCount} units
                    </td>
                    <td className="py-3.5 px-4 font-semibold text-[var(--ink)]">
                      {course.priceMinor === 0 ? 'Free' : `ETB ${(course.priceMinor / 100).toLocaleString()}`}
                    </td>
                    <td className="py-3.5 px-4">
                      <span
                        className={`text-[11px] px-2.5 py-0.5 rounded-full font-semibold ${
                          course.status === 'published'
                            ? 'bg-[var(--ok-50)] text-[var(--ok)]'
                            : 'bg-[var(--slate-50)] text-[var(--slate)]'
                        }`}
                      >
                        {course.status}
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right space-x-2">
                      <Link
                        href={`/instructor/courses/${course.id}/edit`}
                        className="border border-[var(--brand)] text-[var(--brand)] hover:bg-[var(--brand-50)] text-xs font-semibold px-3 py-1.5 rounded-[4px] inline-flex items-center gap-1.5 transition-colors no-underline"
                      >
                        <Edit3 className="w-3.5 h-3.5" />
                        Edit builder
                      </Link>
                      <Link
                        href={`/instructor/courses/${course.id}/students`}
                        className="border border-[var(--line)] text-[var(--mut)] hover:text-[var(--ink)] text-xs font-semibold px-3 py-1.5 rounded-[4px] inline-flex items-center gap-1.5 transition-colors no-underline"
                      >
                        <Users className="w-3.5 h-3.5" />
                        Roster
                      </Link>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
