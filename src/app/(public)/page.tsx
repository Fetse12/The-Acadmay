import React from 'react';
import type { Metadata } from 'next';
import Link from 'next/link';
import { getPublishedCourses, getCatalogCategoriesAndTags } from '@/modules/catalog';
import { formatMoney } from '@/lib/utils';
import { ArrowRight, Search, ShieldCheck, Zap, Award, BookOpen, Play } from 'lucide-react';
import { VideoCourseCard } from '@/components/courses/video-course-card';

export const dynamic = 'force-dynamic';

export const metadata: Metadata = {
  title: 'Timhirt Academy | Learn Something Useful Today',
  description:
    'Calm, credible, and practical education in software engineering, fintech, business accounting, and modern skills for learners across Ethiopia and East Africa.',
};

export default async function HomePage() {
  const [{ courses, allPublishedCount }, { categories, tags }] = await Promise.all([
    getPublishedCourses({ pageSize: 12 }),
    getCatalogCategoriesAndTags(),
  ]);

  const featuredCourse = courses.find((c) => c.isFeatured) || courses[0] || null;

  const popularLinks = [
    ...categories.map((cat) => ({
      label: cat.name,
      href: `/courses?category=${encodeURIComponent(cat.slug)}`,
    })),
    ...tags.map((t) => ({
      label: t.name,
      href: `/courses?tag=${encodeURIComponent(t.slug)}`,
    })),
  ].slice(0, 6);

  return (
    <div className="space-y-16">
      {/* Split Hero Section */}
      <section className="bg-[var(--sand)] border-b border-[var(--sand-2)] py-12 sm:py-20 px-6">
        <div className="max-w-6xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          {/* Left Hero Column */}
          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--sand-2)] text-xs font-semibold text-[var(--brand)]">
              <span className="w-2 h-2 rounded-full bg-[var(--brand)]" />
              Online Academy · Ethiopia &amp; East Africa
            </div>

            <h1 className="font-heading text-4xl sm:text-6xl font-semibold text-[var(--brand)] leading-[1.12] tracking-tight">
              Learn something useful today.
            </h1>

            <p className="text-base sm:text-lg text-[var(--mut)] max-w-xl leading-relaxed">
              Distraction-free education in software engineering, accounting, digital design, and sustainable agriculture. Lightweight on data, rich in depth, with employer-verifiable certificates.
            </p>

            {/* Search / Action Box */}
            <form action="/courses" method="GET" className="max-w-lg flex items-center bg-[var(--bg)] border border-[var(--line)] rounded-[6px] p-1.5 shadow-subtle focus-within:border-[var(--brand)] transition-all">
              <div className="relative flex-1 flex items-center pl-3">
                <Search className="w-4 h-4 text-[var(--mut)] mr-2 flex-shrink-0" />
                <input
                  type="text"
                  name="q"
                  aria-label="Search courses"
                  placeholder="What do you want to learn today?"
                  className="w-full bg-transparent text-xs text-[var(--ink)] placeholder:text-[var(--mut)] focus:outline-none py-2"
                />
              </div>
              <button
                type="submit"
                className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-5 py-2.5 rounded-[4px] transition-colors flex-shrink-0"
              >
                Explore
              </button>
            </form>

            {/* Real Database Categories & Tags */}
            {popularLinks.length > 0 && (
              <div className="flex flex-wrap items-center gap-2 pt-1 text-xs">
                <span className="text-[var(--mut)] font-medium">Browse by topic:</span>
                {popularLinks.map((tag) => (
                  <Link
                    key={tag.href}
                    href={tag.href}
                    className="bg-[var(--bg)] border border-[var(--line)] hover:border-[var(--brand)] text-[var(--slate)] hover:text-[var(--brand)] px-2.5 py-1 rounded-[4px] font-medium transition-colors no-underline"
                  >
                    {tag.label}
                  </Link>
                ))}
              </div>
            )}
          </div>

          {/* Right Hero Column */}
          <div className="lg:col-span-5">
            <div className="bg-[var(--brand)] text-white rounded-xl p-8 relative overflow-hidden shadow-featured border border-[var(--brand)]/80 flex flex-col justify-between min-h-[380px]">
              {/* Concentric Orbital Rings Graphic */}
              <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-80 h-80 pointer-events-none opacity-20">
                <div className="absolute inset-0 rounded-full border border-dashed border-white/40" />
                <div className="absolute inset-8 rounded-full border border-white/30" />
                <div className="absolute inset-16 rounded-full border border-dashed border-white/20" />
              </div>

              {/* Top Metric Header — Real Published Course Count */}
              <div className="relative z-10 flex items-start justify-between">
                <div>
                  <span className="font-heading text-5xl sm:text-6xl font-bold tracking-tight text-white block" data-testid="published-course-count">
                    {allPublishedCount}
                  </span>
                  <span className="text-xs uppercase tracking-wider text-white/70 font-mono mt-1 block">
                    Curated Career Units
                  </span>
                </div>
                <div className="bg-white/10 backdrop-blur-sm border border-white/20 px-3 py-1 rounded-full text-[11px] font-mono text-white/90">
                  Batch 2026 Active
                </div>
              </div>

              {/* Featured Course Card Derived Directly from Database */}
              {featuredCourse ? (
                <div className="relative z-10 mt-8 bg-[var(--bg)] text-[var(--ink)] p-4 rounded-[8px] shadow-lg border border-white/20" data-testid="featured-course-card">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-[6px] bg-[var(--brand-50)] text-[var(--brand)] flex items-center justify-center flex-shrink-0">
                      <Play className="w-4 h-4 ml-0.5 fill-current" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--slate)]">
                        Featured Curriculum Track
                      </div>
                      <div className="text-xs font-heading font-semibold text-[var(--brand)] truncate">
                        {featuredCourse.title}
                      </div>
                      <div className="text-[11px] text-[var(--mut)] truncate mt-0.5">
                        {featuredCourse.instructor.name} · {featuredCourse.metrics.lessonCount}{' '}
                        {featuredCourse.metrics.lessonCount === 1 ? 'Lesson' : 'Lessons'} ·{' '}
                        {featuredCourse.priceMinor === 0
                          ? 'Free'
                          : formatMoney(featuredCourse.priceMinor, featuredCourse.currency)}
                      </div>
                    </div>
                    <Link
                      href={`/courses/${featuredCourse.slug}`}
                      className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-[11px] font-semibold px-3 py-1.5 rounded-[4px] transition-colors flex-shrink-0 no-underline"
                    >
                      View
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="relative z-10 mt-8 bg-[var(--bg)] text-[var(--ink)] p-4 rounded-[8px] shadow-lg border border-white/20">
                  <div className="text-xs font-heading font-semibold text-[var(--brand)]">
                    Catalog Publishing Soon
                  </div>
                  <div className="text-[11px] text-[var(--mut)] mt-0.5">
                    Instructors are preparing new courses. Check back shortly.
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Value Pillars */}
      <section className="max-w-6xl mx-auto px-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-6 space-y-3 shadow-subtle">
            <div className="w-10 h-10 rounded-[6px] bg-[var(--brand-50)] text-[var(--brand)] flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-lg font-semibold text-[var(--brand)]">
              Metered Connection Friendly
            </h3>
            <p className="text-xs text-[var(--mut)] leading-relaxed">
              Designed for mobile devices and metered networks. Lean pages and byte-range video streaming ensure reliable playback without wasting data.
            </p>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-6 space-y-3 shadow-subtle">
            <div className="w-10 h-10 rounded-[6px] bg-[var(--slate-50)] text-[var(--slate)] flex items-center justify-center">
              <BookOpen className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-lg font-semibold text-[var(--brand)]">
              Structured Assessments
            </h3>
            <p className="text-xs text-[var(--mut)] leading-relaxed">
              Tracks with self-test quizzes provide instant automated grading and concept feedback so you can verify mastery as you progress.
            </p>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-6 space-y-3 shadow-subtle">
            <div className="w-10 h-10 rounded-[6px] bg-[var(--ok-50)] text-[var(--ok)] flex items-center justify-center">
              <ShieldCheck className="w-5 h-5" />
            </div>
            <h3 className="font-heading text-lg font-semibold text-[var(--brand)]">
              Employer-Verifiable Registry
            </h3>
            <p className="text-xs text-[var(--mut)] leading-relaxed">
              Graduation certificates carry unique signed verification codes that employers can confirm on our public credential registry.
            </p>
          </div>
        </div>
      </section>

      {/* Featured Courses Grid */}
      <section className="max-w-6xl mx-auto px-6 space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[var(--line)] pb-6">
          <div>
            <span className="text-xs font-semibold text-[var(--slate)] block mb-1">
              Start here
            </span>
            <h2 className="font-heading text-4xl sm:text-5xl font-extrabold text-[var(--brand)] leading-[1.05] tracking-tight">
              Courses built around<br />
              real work.
            </h2>
          </div>
          <Link
            href="/courses"
            className="text-sm font-semibold text-[var(--brand)] hover:underline inline-flex items-center gap-1.5 self-start sm:self-end no-underline group"
          >
            View all courses <ArrowRight className="w-4 h-4 group-hover:translate-x-0.5 transition-transform" />
          </Link>
        </div>

        {courses.length === 0 ? (
          <div className="bg-[var(--sand)] border border-[var(--sand-2)] rounded-[8px] p-12 text-center space-y-2">
            <p className="text-sm font-semibold text-[var(--brand)]">No published courses available yet.</p>
            <p className="text-xs text-[var(--mut)]">Please ensure the catalog database is reachable and seeded.</p>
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
                  firstLessonId={course.firstLessonId || undefined}
                  cardNumber={course.cardNumber}
                  coverTheme={course.coverTheme}
                />
              );
            })}
          </div>
        )}
      </section>

      {/* Verification Authority Band */}
      <section className="bg-[var(--brand)] text-white py-16 px-6">
        <div className="max-w-4xl mx-auto text-center space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 border border-white/20 text-xs font-mono text-white/90">
            <Award className="w-3.5 h-3.5" /> Official Certification Authority
          </div>
          <h2 className="font-heading text-3xl sm:text-4xl font-semibold text-white tracking-tight">
            Verifiable Credentials That Employers Trust
          </h2>
          <p className="text-base text-white/80 max-w-2xl mx-auto leading-relaxed">
            Every completed track awards a graduation certificate tied directly to your verified enrollment and registered on Timhirt Academy&apos;s public verification lookup.
          </p>
          <div className="flex flex-wrap justify-center items-center gap-4 pt-2">
            <Link
              href="/courses"
              className="bg-[var(--sand)] hover:bg-[var(--sand-2)] text-[var(--brand)] font-semibold text-sm px-6 py-3 rounded-[4px] transition-colors inline-block no-underline"
            >
              Browse courses now
            </Link>
            <Link
              href="/verify"
              className="border border-white/40 text-white hover:bg-white/10 font-semibold text-sm px-6 py-3 rounded-[4px] transition-colors inline-block no-underline"
            >
              Verify credential
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
