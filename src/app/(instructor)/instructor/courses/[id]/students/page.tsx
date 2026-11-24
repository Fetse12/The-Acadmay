import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft, Users, Mail, CheckCircle } from 'lucide-react';

interface PageProps {
  params: Promise<{ id: string }>;
}

export const metadata: Metadata = { title: 'Enrolled Learners | The Academy' };

export default async function CourseStudentsPage({ params }: PageProps) {
  const { id } = await params;
  const session = await auth();
  if (!session?.user?.id) redirect('/login');

  const course = await db.course.findUnique({
    where: { id },
    include: {
      enrollments: {
        include: {
          user: {
            select: { id: true, name: true, email: true, createdAt: true },
          },
        },
        orderBy: { createdAt: 'desc' },
      },
    },
  });

  if (!course) notFound();
  const userRole = (session.user as { role?: string }).role;
  if (course.instructorId !== session.user.id && userRole !== 'admin') {
    redirect('/instructor');
  }

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <Link
          href={`/instructor/courses/${course.id}/edit`}
          className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Course Builder
        </Link>

        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <Users className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Roster & Learner Analytics
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Enrolled Students ({course.enrollments.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Track student progress, completion status, and enrollment dates for <span className="font-medium text-[var(--text-primary)]">{course.title}</span>.
          </p>
        </div>

        {course.enrollments.length === 0 ? (
          <div className="p-12 border border-[var(--border-default)] rounded-[8px] text-center bg-[var(--bg-surface)]">
            <Users className="w-8 h-8 text-[var(--text-secondary)] mx-auto mb-3" />
            <h3 className="font-serif font-semibold text-lg text-[var(--text-primary)]">
              No Learners Enrolled Yet
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-1">
              Once your course is published, registered students will appear in this roster.
            </p>
          </div>
        ) : (
          <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-hidden shadow-sm">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-[var(--bg-muted)] border-b border-[var(--border-default)] text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                  <th className="py-3 px-4">Learner</th>
                  <th className="py-3 px-4">Email</th>
                  <th className="py-3 px-4">Enrolled Date</th>
                  <th className="py-3 px-4">Completion</th>
                  <th className="py-3 px-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-default)] text-xs">
                {course.enrollments.map((enrollment) => {
                  const isCompleted = enrollment.status === 'completed' || enrollment.progressPercent === 100;
                  return (
                    <tr key={enrollment.id} className="hover:bg-[var(--bg-canvas)] transition-colors">
                      <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                        {enrollment.user.name}
                      </td>
                      <td className="py-3 px-4 font-mono text-[var(--text-secondary)] flex items-center gap-1.5">
                        <Mail className="w-3 h-3" /> {enrollment.user.email}
                      </td>
                      <td className="py-3 px-4 font-mono text-[var(--text-secondary)] tabular-nums">
                        {new Date(enrollment.createdAt).toLocaleDateString()}
                      </td>
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2">
                          <div className="h-1.5 w-24 bg-[var(--bg-muted)] rounded-full overflow-hidden">
                            <div
                              className="h-full bg-[var(--accent-primary)]"
                              style={{ width: `${enrollment.progressPercent}%` }}
                            />
                          </div>
                          <span className="font-mono text-[11px] tabular-nums text-[var(--text-secondary)]">
                            {enrollment.progressPercent}%
                          </span>
                        </div>
                      </td>
                      <td className="py-3 px-4">
                        {isCompleted ? (
                          <span className="inline-flex items-center gap-1 text-[10px] font-mono text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded-[4px]">
                            <CheckCircle className="w-3 h-3" /> Completed
                          </span>
                        ) : (
                          <span className="inline-flex items-center text-[10px] font-mono text-[var(--accent-primary)] bg-[var(--bg-muted)] px-2 py-0.5 rounded-[4px]">
                            Active
                          </span>
                        )}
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
