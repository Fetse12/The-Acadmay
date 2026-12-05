import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { QuizBuilderUI } from './quiz-builder-ui';

interface PageProps {
  params: Promise<{ id: string; lessonId: string }>;
}

export const metadata: Metadata = { title: 'Quiz Studio | The Academy' };

export default async function LessonQuizPage({ params }: PageProps) {
  const { id: courseId, lessonId } = await params;
  const user = await getCurrentUser();
  if (!user?.id) redirect('/login');

  const lesson = await db.lesson.findUnique({
    where: { id: lessonId },
    include: {
      module: { include: { course: true } },
      quiz: {
        include: {
          questions: {
            orderBy: { position: 'asc' },
            include: {
              options: { orderBy: { position: 'asc' } },
            },
          },
        },
      },
    },
  });

  if (!lesson) notFound();
  if (lesson.module.course.instructorId !== user.id && user.role !== 'admin') {
    redirect('/instructor');
  }

  // If quiz doesn't exist yet, automatically initialize one
  let quiz = lesson.quiz;
  if (!quiz) {
    quiz = await db.quiz.create({
      data: {
        lessonId: lesson.id,
        title: `${lesson.title} - Assessment`,
        passPercent: 70,
        status: 'published',
      },
      include: {
        questions: {
          include: { options: true },
        },
      },
    });
  }

  // Format quiz for client
  const formattedQuiz = {
    id: quiz.id,
    title: quiz.title,
    instructions: quiz.instructions,
    passPercent: quiz.passPercent,
    gatingMode: quiz.gatingMode,
    timeLimitSeconds: quiz.timeLimitSeconds,
    maxAttempts: quiz.maxAttempts,
    shuffleQuestions: quiz.shuffleQuestions,
    shuffleOptions: quiz.shuffleOptions,
    questions: quiz.questions.map((q) => ({
      id: q.id,
      text: q.text,
      points: Number(q.points),
      difficulty: q.difficulty,
      explanation: q.explanation,
      type: q.type,
      options: q.options.map((o) => ({
        id: o.id,
        text: o.text,
        isCorrect: o.isCorrect,
      })),
    })),
  };

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-4xl mx-auto space-y-6">
        <Link
          href={`/instructor/courses/${courseId}/edit`}
          className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] inline-flex items-center gap-1.5"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Curriculum Outline
        </Link>

        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            Assessment Authoring
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            {lesson.title} — Quiz Studio
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Author companion questions, set passing percentage thresholds, and view performance results.
          </p>
        </div>

        <QuizBuilderUI
          courseId={courseId}
          lessonId={lessonId}
          quiz={formattedQuiz}
        />
      </div>
    </div>
  );
}
