import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedCourses, getCatalogCategoriesAndTags } from '@/modules/catalog';
import { VideoCourseCard } from '@/components/courses/video-course-card';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Course Catalog | Timhirt Academy',
  description: 'Explore practical curriculum tracks in software engineering, accounting, web design, and agriculture.',
};

interface CatalogPageProps {
  searchParams: Promise<{
    level?: string;
    search?: string;
    q?: string;
    category?: string;
    tag?: string;
    language?: string;
  }>;
}

export default async function CatalogPage({ searchParams }: CatalogPageProps) {
  const { level, search, q, category, tag, language } = await searchParams;
  const searchQuery = (q || search || '').trim() || undefined;

  const [{ courses, allPublishedCount }, { categories }] = await Promise.all([
    getPublishedCourses({ level, search: searchQuery, category, tag, language }),
    getCatalogCategoriesAndTags(),
  ]);

  const buildFilterHref = (overrides: { level?: string; category?: string; language?: string }) => {
    const params = new URLSearchParams();
    const nextLevel = overrides.level !== undefined ? overrides.level : level;
    const nextCategory = overrides.category !== undefined ? overrides.category : category;
    const nextLanguage = overrides.language !== undefined ? overrides.language : language;

    if (nextLevel) params.set('level', nextLevel);
    if (nextCategory) params.set('category', nextCategory);
    if (nextLanguage) params.set('language', nextLanguage);
    if (tag) params.set('tag', tag);
    if (searchQuery) params.set('q', searchQuery);
    const qs = params.toString();
    return qs ? `/courses?${qs}` : '/courses';
  };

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
              Structured courses with recorded lessons, downloadable study materials or assessments where included, and verifiable completion certificates.
            </p>
          </div>
          <Link
            href="/dashboard"
            className="border border-[var(--brand)] text-[var(--brand)] hover:bg-[var(--brand-50)] text-xs font-semibold px-4 py-2 rounded-[4px] self-start no-underline"
          >
            My Student Dashboard
          </Link>
        </div>

        {/* Category & Level & Language Filter Bar */}
        <div className="space-y-3">
          <div className="flex flex-wrap items-center gap-2 text-xs font-semibold">
            <Link
              href="/courses"
              className={`px-3.5 py-1.5 rounded-[4px] border no-underline transition-colors ${
                !level && !category && !tag && !searchQuery && !language
                  ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                  : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--brand)]'
              }`}
            >
              All Tracks ({allPublishedCount})
            </Link>
            {(['beginner', 'intermediate', 'advanced'] as const).map((lvl) => (
              <Link
                key={lvl}
                href={buildFilterHref({ level: level === lvl ? '' : lvl })}
                className={`px-3.5 py-1.5 rounded-[4px] border no-underline capitalize transition-colors ${
                  level === lvl
                    ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                    : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--brand)]'
                }`}
              >
                {lvl}
              </Link>
            ))}
          </div>

          {/* Language Filter */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="text-[var(--mut)] mr-1">Language:</span>
            {[
              { code: '', label: 'All' },
              { code: 'en', label: 'English' },
              { code: 'am', label: 'አማርኛ (Amharic)' },
              { code: 'om', label: 'Afaan Oromoo' },
              { code: 'ti', label: 'ትግርኛ' },
            ].map((langItem) => {
              const isActive = (language || '') === langItem.code;
              return (
                <Link
                  key={langItem.code || 'all'}
                  href={buildFilterHref({ language: isActive && langItem.code ? '' : langItem.code })}
                  className={`px-3 py-1 rounded-[4px] border no-underline transition-colors ${
                    isActive
                      ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                      : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--brand)]'
                  }`}
                >
                  {langItem.label}
                </Link>
              );
            })}
          </div>

          {categories.length > 0 && (
            <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
              <span className="text-[var(--mut)] mr-1">Categories:</span>
              {categories.map((cat) => (
                <Link
                  key={cat.id}
                  href={buildFilterHref({ category: category === cat.slug ? '' : cat.slug })}
                  className={`px-3 py-1 rounded-[4px] border no-underline transition-colors ${
                    category === cat.slug
                      ? 'bg-[var(--slate)] text-white border-[var(--slate)]'
                      : 'bg-[var(--sand)] text-[var(--brand)] border-[var(--sand-2)] hover:border-[var(--brand)]'
                  }`}
                >
                  {cat.name} ({cat._count.courses})
                </Link>
              ))}
            </div>
          )}

          {(searchQuery || tag) && (
            <div className="flex items-center gap-2 text-xs text-[var(--mut)]">
              <span>
                Showing results
                {searchQuery ? ` for “${searchQuery}”` : ''}
                {tag ? ` tagged “${tag}”` : ''}: <strong>{courses.length}</strong>
              </span>
              <Link href="/courses" className="text-[var(--brand)] underline font-semibold">
                Reset filters
              </Link>
            </div>
          )}
        </div>

        {/* Courses Grid */}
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
              {courses.map((course) => {
                const lessonCount = course.metrics.lessonCount;
                const categoryName = course.categories?.[0]?.category?.name || 'general';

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
                    durationText={`${lessonCount} ${lessonCount === 1 ? 'lesson' : 'lessons'}`}
                    priceMinor={course.priceMinor}
                    currency={course.currency || 'ETB'}
                    isEnrolled={false}
                    firstLessonId={course.firstLessonId || undefined}
                    cardNumber={course.cardNumber}
                    coverTheme={course.coverTheme}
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
