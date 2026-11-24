import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedCourses } from '@/modules/catalog';
import { VideoCourseCard } from '@/components/courses/video-course-card';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Course Catalog | Timhirt Academy',
  description: 'Explore practical curriculum tracks in full-stack engineering, fintech, and cloud systems.',
};

interface CatalogPageProps {
  searchParams: Promise<{
    level?: string;
    search?: string;
  }>;
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const { level, search } = await searchParams;
  const { courses } = await getPublishedCourses({ level, search });

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4 border-b border-[var(--line)] pb-5">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--slate)]">
              Curriculum Catalog
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[var(--brand)] tracking-tight mt-1">
              All Academic Tracks
            </h1>
            <p className="text-sm text-[var(--mut)] mt-1">
              Structured video tracks with companion self-tests, downloadable source code, and verified honors.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="border border-[var(--brand)] text-[var(--brand)] hover:bg-[var(--brand-50)] text-xs font-semibold px-4 py-2 rounded-[4px] self-start no-underline"
          >
            My Student Dashboard
          </Link>
        </div>

        {/* Pill Filter Bar (Inspired by Mobbin / Searchable) */}
        <div className="flex items-center gap-2 overflow-x-auto pb-1 text-xs font-semibold">
          <Link
            href="/courses"
            className={`px-3.5 py-1.5 rounded-[4px] border no-underline transition-colors ${
              !level
                ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--brand)]'
            }`}
          >
            All Tracks ({courses.length})
          </Link>
          <Link
            href="/courses?level=beginner"
            className={`px-3.5 py-1.5 rounded-[4px] border no-underline transition-colors ${
              level === 'beginner'
                ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--brand)]'
            }`}
          >
            Beginner
          </Link>
          <Link
            href="/courses?level=intermediate"
            className={`px-3.5 py-1.5 rounded-[4px] border no-underline transition-colors ${
              level === 'intermediate'
                ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--brand)]'
            }`}
          >
            Intermediate
          </Link>
          <Link
            href="/courses?level=advanced"
            className={`px-3.5 py-1.5 rounded-[4px] border no-underline transition-colors ${
              level === 'advanced'
                ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--brand)]'
            }`}
          >
            Advanced
          </Link>
        </div>

        {/* Courses Video Cards Grid */}
        <section className="pt-2">
          {courses.length === 0 ? (
            <div className="bg-[var(--sand)] border border-[var(--sand-2)] rounded-[8px] p-12 text-center space-y-3">
              <p className="text-sm text-[var(--ink)] font-medium">
                No courses found matching this criteria.
              </p>
              <Link
                href="/courses"
                className="inline-block bg-[var(--brand)] text-white text-xs font-semibold px-4 py-2 rounded-[4px] no-underline"
              >
                Clear filters
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {courses.map((course: any, idx: number) => {
                const lessonCount = (course.modules || []).reduce(
                  (acc: number, m: any) => acc + (m.lessons?.length || 0),
                  0
                );
                const cardNumber = course.cardNumber || `0${idx + 1}`;
                const coverTheme = course.coverTheme || (idx === 0 ? 'sand' : idx === 1 ? 'navy' : idx === 2 ? 'cream' : 'slate');
                const categoryName = course.categories?.[0]?.category?.name || course.categoryName || 'technology';

                return (
                  <VideoCourseCard
                    key={course.id}
                    id={course.id}
                    slug={course.slug}
                    title={course.title}
                    titleAmharic={course.titleAmharic}
                    subtitle={course.subtitle || course.description}
                    categoryName={categoryName}
                    level={course.level}
                    instructorName={course.instructor?.name || 'Faculty Member'}
                    durationText={`${lessonCount || 18} lessons`}
                    priceMinor={course.priceMinor}
                    currency="ETB"
                    isEnrolled={false}
                    cardNumber={cardNumber}
                    coverTheme={coverTheme}
                  />
                );
              })}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
