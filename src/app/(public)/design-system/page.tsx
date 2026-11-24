import React from 'react';
import type { Metadata } from 'next';
import {
  CourseCover,
  TeacherTick,
  GradeCircle,
  MarginRail,
  TibebBorder,
  Wordmark,
  RuledDivider,
} from '@/components/exercise-book';

export const metadata: Metadata = {
  title: 'Design System: The Exercise Book | The Academy',
};

const SAMPLE_MODULES = [
  {
    id: 'm-1',
    title: 'Basics & Protocol Foundations',
    lessons: [
      { id: 'l-1', title: 'What is the web', type: 'video', durationMinutes: 4, completed: true },
      { id: 'l-2', title: 'How browsers work', type: 'video', durationMinutes: 9, completed: true },
      { id: 'l-3', title: 'Writing semantic HTML', type: 'video', durationMinutes: 12, completed: false },
      { id: 'l-4', title: 'Quiz: HTML basics', type: 'quiz', durationMinutes: 15, completed: false },
    ],
  },
  {
    id: 'm-2',
    title: 'Styling & Layout',
    lessons: [
      { id: 'l-5', title: 'CSS Cascading Rules', type: 'video', durationMinutes: 14, locked: true },
      { id: 'l-6', title: 'Flexbox and Grid layout', type: 'video', durationMinutes: 18, locked: true },
    ],
  },
];

export default function DesignSystemPreviewPage() {
  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--graphite)] font-body py-12 px-6">
      <div className="max-w-6xl mx-auto space-y-16">
        {/* Header & Wordmark */}
        <div className="space-y-4">
          <Wordmark name="The Academy" />
          <h1 className="font-heading text-3xl sm:text-4xl font-normal text-[var(--ink)] leading-tight">
            The Exercise Book Design System
          </h1>
          <p className="text-base text-[var(--text-muted)] max-w-[68ch] leading-relaxed">
            Rooted in the shared memory of Ethiopian school exercise books: ruled pages, red margin lines,
            teacher&apos;s marks in pen, and covers as books on a shelf.
          </p>
        </div>

        <RuledDivider major />

        {/* 1. The Signature Component: Course Covers Shelf */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Signature Component
            </span>
            <h2 className="font-heading text-2xl font-normal text-[var(--ink)]">
              Course Covers (Books on the Shelf)
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Aspect ratio 3:4, spine strip on the left, white label box, hover tilt with page-stack edge.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 pt-2">
            <CourseCover
              id="c1"
              slug="nextjs-fullstack"
              title="Full-Stack Web Development with Next.js & PostgreSQL"
              instructorName="Sara Tadesse"
              level="intermediate"
              lessonCount={24}
              priceMinor={499900}
              coverColor="quink-blue"
              ratingAvg={4.9}
              reviewCount={38}
            />
            <CourseCover
              id="c2"
              slug="fintech-payments"
              title="Fintech & Payment Integration with Chapa & Telebirr"
              instructorName="Dawit Haile"
              level="advanced"
              lessonCount={16}
              priceMinor={350000}
              coverColor="pen-red"
              ratingAvg={4.8}
              reviewCount={22}
            />
            <CourseCover
              id="c3"
              slug="distributed-go"
              title="Distributed Cloud Systems & Concurrency in Go"
              instructorName="Abebe Mengistu"
              level="advanced"
              lessonCount={32}
              priceMinor={620000}
              coverColor="chalk-green"
              ratingAvg={5.0}
              reviewCount={14}
            />
            <CourseCover
              id="c4"
              slug="python-foundations"
              title="Practical Programming & Algorithms in Python"
              instructorName="Hana Tefera"
              level="beginner"
              lessonCount={18}
              priceMinor={0}
              coverColor="mustard"
              ratingAvg={4.7}
              reviewCount={54}
            />
          </div>
        </section>

        <RuledDivider />

        {/* 2. Hand-Drawn Elements: Teacher's Tick & Grade Circles */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Hand-Drawn Evaluative Feedback
            </span>
            <h2 className="font-heading text-2xl font-normal text-[var(--ink)]">
              Teacher&apos;s Marks & Grade Circles
            </h2>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            <div className="bg-[var(--sheet)] border border-[var(--rule)] p-6 rounded-[4px] space-y-3">
              <span className="text-xs font-semibold text-[var(--text-muted)] block">Teacher&apos;s Tick</span>
              <div className="flex items-center gap-3">
                <TeacherTick size={28} />
                <span className="text-sm font-medium text-[var(--tick)]">Completed Lesson Mark</span>
              </div>
              <p className="text-xs text-[var(--text-muted)]">
                A single slightly uneven 2px check stroke in Tick Green (#1E7A4F).
              </p>
            </div>

            <div className="bg-[var(--sheet)] border border-[var(--rule)] p-6 rounded-[4px] space-y-3">
              <span className="text-xs font-semibold text-[var(--text-muted)] block">Passing Score Circle</span>
              <div className="flex items-center gap-4">
                <GradeCircle score={9} total={10} passed={true} />
                <span className="text-xs text-[var(--text-muted)]">
                  Irregular hand-drawn ellipse in Tick Green (#1E7A4F).
                </span>
              </div>
            </div>

            <div className="bg-[var(--sheet)] border border-[var(--rule)] p-6 rounded-[4px] space-y-3">
              <span className="text-xs font-semibold text-[var(--text-muted)] block">Correction Needed</span>
              <div className="flex items-center gap-4">
                <GradeCircle score={5} total={10} passed={false} />
                <span className="text-xs text-[var(--text-muted)]">
                  Irregular hand-drawn ellipse in Red Pen (#C62F2F).
                </span>
              </div>
            </div>
          </div>
        </section>

        <RuledDivider />

        {/* 3. Lesson Player Outline (Margin Rail) */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Player Architecture
            </span>
            <h2 className="font-heading text-2xl font-normal text-[var(--ink)]">
              The Margin Rail
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Features a notebook pen margin line on the left, highlighter background for the active unit, and flat ruled progress line.
            </p>
          </div>

          <div className="max-w-md bg-[var(--sheet)] border border-[var(--rule)] p-5 rounded-[4px] [box-shadow:2px_2px_0_var(--rule-strong)]">
            <MarginRail
              courseTitle="Introduction to Web Development"
              courseSlug="intro-web-dev"
              currentLessonId="l-3"
              modules={SAMPLE_MODULES}
              completedCount={2}
              totalCount={6}
            />
          </div>
        </section>

        <RuledDivider />

        {/* 4. Tibeb Textile Border Pattern */}
        <section className="space-y-6">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Traditional Geometric Motif
            </span>
            <h2 className="font-heading text-2xl font-normal text-[var(--ink)]">
              Tibeb Border
            </h2>
            <p className="text-sm text-[var(--text-muted)] mt-1">
              Repeating Ethiopian woven textile pattern in Rule-Strong (#8FA0CC) and Ink Blue (#1D2F6F). Used on footer top edge, certificate frame, and empty state.
            </p>
          </div>

          <div className="bg-[var(--sheet)] border border-[var(--rule)] p-6 rounded-[4px] space-y-4">
            <TibebBorder />
            <div className="py-8 text-center space-y-2">
              <h3 className="font-heading text-xl text-[var(--ink)]">You haven&apos;t started a course yet.</h3>
              <p className="text-xs text-[var(--text-muted)]">
                Browse courses to find a topic you want to learn.
              </p>
            </div>
            <TibebBorder />
          </div>
        </section>
      </div>
    </div>
  );
}
