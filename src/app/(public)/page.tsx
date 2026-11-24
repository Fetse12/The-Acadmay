import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedCourses } from '@/modules/catalog';
import { ArrowRight } from 'lucide-react';
import { VideoCourseCard } from '@/components/courses/video-course-card';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Timhirt Academy | Professional Online Learning',
  description:
    'Calm, credible, and practical education in software engineering, fintech, and modern systems for learners across Ethiopia and East Africa.',
};

export default async function HomePage() {
  const { courses } = await getPublishedCourses();

  return (
    <div className="space-y-16">
      {/* Hero Section (~25% Cream per DESIGN.md Section 3 & 4) */}
      <section className="bg-[var(--sand)] border-b border-[var(--sand-2)] py-16 sm:py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-6 text-left">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--sand-2)] text-xs font-semibold text-[var(--brand)]">
            Accredited & Verifiable Learning
          </div>
          <h1 className="font-heading text-4xl sm:text-6xl font-semibold text-[var(--brand)] leading-[1.15] max-w-3xl tracking-tight">
            Master practical, career-ready skills with confidence.
          </h1>
          <p className="text-base sm:text-lg text-[var(--mut)] max-w-2xl leading-relaxed">
            Distraction-free courses built for deep mastery. High-definition lessons, companion self-tests, and verifiable certificates trusted by employers.
          </p>
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <Link
              href="/courses"
              className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white font-semibold text-sm px-6 py-3 rounded-[4px] transition-colors inline-flex items-center gap-2 no-underline"
            >
              Explore courses <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/verify/ACAD-2026-ETH9821"
              className="border border-[var(--brand)] text-[var(--brand)] hover:bg-[var(--brand-50)] font-semibold text-sm px-6 py-3 rounded-[4px] transition-colors no-underline"
            >
              Verify certificate
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Courses Grid (~60% White Surface) */}
      <div className="max-w-6xl mx-auto px-6 space-y-10">
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4 border-b border-[var(--line)] pb-4">
          <div>
            <h2 className="font-heading text-2xl sm:text-3xl font-semibold text-[var(--brand)]">
              Published Curriculum Tracks
            </h2>
            <p className="text-xs text-[var(--mut)] mt-1">
              Rigorous, structured learning paths with hands-on source code and assessments.
            </p>
          </div>
          <Link href="/courses" className="text-xs font-semibold text-[var(--slate)] hover:underline">
            View full catalog
          </Link>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {courses.map((course: any) => {
            const lessonCount = (course.modules || []).reduce(
              (acc: number, m: any) => acc + (m.lessons?.length || 0),
              0
            );

            return (
              <VideoCourseCard
                key={course.id}
                id={course.id}
                slug={course.slug}
                title={course.title}
                subtitle={course.subtitle || course.description}
                categoryName={course.category?.name || `${course.level} Level`}
                level={course.level}
                instructorName={course.instructor?.name || 'Faculty Member'}
                durationText={`${lessonCount || 12} lessons`}
                priceMinor={course.priceMinor}
                currency={course.currency || 'ETB'}
              />
            );
          })}
        </div>
      </div>

      {/* One Dark Band Per Page per DESIGN.md Section 3 (~12% Navy) */}
      <section className="bg-[var(--brand)] text-white py-16 px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-white tracking-tight">
            Verifiable Credentials That Employers Trust
          </h2>
          <p className="text-base text-white/80 max-w-2xl mx-auto leading-relaxed">
            Every track includes tamper-proof certificate generation with unique cryptographic verification codes, ensuring your achievements can be validated anywhere in seconds.
          </p>
          <div className="pt-2">
            <Link
              href="/courses"
              className="bg-[var(--sand)] hover:bg-[var(--sand-2)] text-[var(--brand)] font-semibold text-sm px-6 py-3 rounded-[4px] transition-colors inline-block no-underline"
            >
              Browse courses now
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
