import { db } from '@/lib/db';
import { notFound } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Award, BookOpen, Users, Globe, Twitter, Linkedin, ArrowRight, ShieldCheck } from 'lucide-react';
import { formatMoney } from '@/lib/utils';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ id: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { id } = await params;
  const user = await db.user.findFirst({
    where: { id, role: 'instructor' },
    select: { name: true, bio: true },
  });

  if (!user) return { title: 'Faculty Profile | Timhirt Academy' };
  return {
    title: `${user.name} — Instructor Profile | Timhirt Academy`,
    description: user.bio || `Explore courses taught by ${user.name} on Timhirt Academy.`,
  };
}

export default async function InstructorProfilePage({ params }: PageProps) {
  const { id } = await params;

  const instructor = await db.user.findFirst({
    where: { id, role: 'instructor' },
    include: {
      instructorProfile: true,
      courses: {
        where: { status: 'published', deletedAt: null },
        include: {
          modules: {
            include: {
              lessons: { where: { isArchived: false }, select: { id: true, durationSeconds: true } },
            },
          },
          enrollments: { select: { id: true } },
        },
      },
    },
  });

  if (!instructor) {
    notFound();
  }

  const publishedCourses = instructor.courses;
  const totalStudents = publishedCourses.reduce((acc, c) => acc + c.enrollments.length, 0);
  const totalLessons = publishedCourses.reduce(
    (acc, c) => acc + c.modules.flatMap((m) => m.lessons).length,
    0
  );

  return (
    <div className="min-h-screen bg-[var(--sand)] py-12 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-10">
        {/* Header Hero */}
        <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-8 sm:p-10 shadow-featured relative overflow-hidden">
          <div className="flex flex-col sm:flex-row items-start sm:items-center gap-6">
            <div className="w-20 h-20 rounded-full bg-[var(--brand)] text-white flex items-center justify-center font-heading text-2xl font-bold border-2 border-[var(--sand-2)] shadow-subtle shrink-0">
              {instructor.name.charAt(0)}
            </div>

            <div className="space-y-2 flex-1">
              <div className="inline-flex items-center gap-1.5 px-3 py-0.5 rounded-full bg-[var(--ok-50)] text-[var(--ok)] text-[11px] font-semibold">
                <ShieldCheck className="w-3.5 h-3.5" />
                Verified Academy Faculty
              </div>
              <h1 className="font-heading text-3xl font-semibold text-[var(--brand)]">
                {instructor.name}
              </h1>
              {instructor.instructorProfile?.headline && (
                <p className="text-sm font-medium text-[var(--ink)]">
                  {instructor.instructorProfile.headline}
                </p>
              )}
              <p className="text-xs text-[var(--mut)] max-w-2xl leading-relaxed pt-1">
                {instructor.bio ||
                  'Professional instructor at Timhirt Academy, advancing technical curriculum and career readiness across Ethiopia and East Africa.'}
              </p>
            </div>
          </div>

          {/* Social / External Links */}
          {(instructor.instructorProfile?.website ||
            instructor.instructorProfile?.twitter ||
            instructor.instructorProfile?.linkedin) && (
            <div className="mt-6 pt-6 border-t border-[var(--line)] flex items-center gap-4 text-xs font-mono text-[var(--slate)]">
              {instructor.instructorProfile.website && (
                <a
                  href={instructor.instructorProfile.website}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:underline"
                >
                  <Globe className="w-3.5 h-3.5" /> Website
                </a>
              )}
              {instructor.instructorProfile.twitter && (
                <a
                  href={instructor.instructorProfile.twitter}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:underline"
                >
                  <Twitter className="w-3.5 h-3.5" /> Twitter
                </a>
              )}
              {instructor.instructorProfile.linkedin && (
                <a
                  href={instructor.instructorProfile.linkedin}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-center gap-1.5 hover:underline"
                >
                  <Linkedin className="w-3.5 h-3.5" /> LinkedIn
                </a>
              )}
            </div>
          )}
        </div>

        {/* Metrics Row */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle flex items-center gap-4">
            <div className="w-10 h-10 rounded-[4px] bg-[var(--brand-50)] text-[var(--brand)] flex items-center justify-center shrink-0">
              <BookOpen className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-xl font-bold text-[var(--brand)]">
                {publishedCourses.length}
              </div>
              <div className="text-xs text-[var(--mut)]">Published Courses</div>
            </div>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle flex items-center gap-4">
            <div className="w-10 h-10 rounded-[4px] bg-[var(--brand-50)] text-[var(--brand)] flex items-center justify-center shrink-0">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-xl font-bold text-[var(--brand)]">
                {totalStudents}
              </div>
              <div className="text-xs text-[var(--mut)]">Active Students</div>
            </div>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle flex items-center gap-4">
            <div className="w-10 h-10 rounded-[4px] bg-[var(--brand-50)] text-[var(--brand)] flex items-center justify-center shrink-0">
              <Award className="w-5 h-5" />
            </div>
            <div>
              <div className="font-mono text-xl font-bold text-[var(--brand)]">
                {totalLessons}
              </div>
              <div className="text-xs text-[var(--mut)]">Curriculum Units</div>
            </div>
          </div>
        </div>

        {/* Authored Courses */}
        <div className="space-y-4">
          <div className="flex items-baseline justify-between">
            <h2 className="font-heading text-2xl font-semibold text-[var(--brand)]">
              Courses Taught by {instructor.name}
            </h2>
            <span className="text-xs font-mono text-[var(--mut)]">
              {publishedCourses.length} available
            </span>
          </div>

          {publishedCourses.length === 0 ? (
            <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-8 text-center text-xs text-[var(--mut)]">
              No published courses found for this instructor yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
              {publishedCourses.map((c) => {
                const lessonsCount = c.modules.flatMap((m) => m.lessons).length;
                return (
                  <div
                    key={c.id}
                    className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-6 shadow-subtle hover:border-[var(--brand)] transition-colors flex flex-col justify-between"
                  >
                    <div className="space-y-2">
                      <div className="flex items-center justify-between text-xs font-mono text-[var(--mut)]">
                        <span className="uppercase">{c.level}</span>
                        <span>{lessonsCount} lessons</span>
                      </div>
                      <h3 className="font-heading font-semibold text-lg text-[var(--ink)]">
                        {c.title}
                      </h3>
                      {c.subtitle && (
                        <p className="text-xs text-[var(--mut)] line-clamp-2">
                          {c.subtitle}
                        </p>
                      )}
                    </div>

                    <div className="mt-5 pt-4 border-t border-[var(--line)] flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-[var(--brand)]">
                        {c.priceMinor === 0 ? 'Free' : formatMoney(c.priceMinor, c.currency)}
                      </span>
                      <Link
                        href={`/courses/${c.slug}`}
                        className="text-xs font-semibold text-[var(--brand)] hover:underline inline-flex items-center gap-1"
                      >
                        Explore Course <ArrowRight className="w-3.5 h-3.5" />
                      </Link>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
