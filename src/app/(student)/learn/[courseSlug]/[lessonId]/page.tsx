import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { LessonFocusView } from './lesson-focus-view';
import { checkEnrollment } from '@/modules/enrollment';
import { resolveLessonAccess } from '@/modules/learning/application/resolve-lesson-access';

export const dynamic = 'force-dynamic';

interface PageProps {
  params: Promise<{ courseSlug: string; lessonId: string }>;
}

export async function generateMetadata({ params }: PageProps): Promise<Metadata> {
  const { courseSlug, lessonId } = await params;
  try {
    const course = await db.course.findFirst({
      where: { slug: courseSlug, deletedAt: null },
      include: {
        modules: {
          include: { lessons: { where: { id: lessonId } } },
        },
      },
    });

    const lesson = course?.modules.flatMap((m) => m.lessons)[0];
    return {
      title: lesson ? `${lesson.title} — ${course?.title}` : 'Lesson Focus View | The Academy',
    };
  } catch {
    return {
      title: 'Lesson Focus View | The Academy',
    };
  }
}

export default async function CoursePlayerPage({ params }: PageProps) {
  const { courseSlug, lessonId } = await params;
  const user = await getCurrentUser();

  if (!user?.id) {
    redirect(`/login?callbackUrl=/learn/${courseSlug}/${lessonId}`);
  }

  let course: any = null;
  let progress: any = null;
  let enrollmentResult: any = null;
  let completedLessonIds: string[] = [];
  let initialQuizAttempt: {
    scorePercent: number;
    pointsEarned: number;
    pointsPossible: number;
    passed: boolean;
  } | null = null;
  let attemptsUsed = 0;
  let initialCertificateCode: string | null = null;

  try {
    course = await db.course.findFirst({
      where: { slug: courseSlug, deletedAt: null },
      include: {
        modules: {
          orderBy: { position: 'asc' },
          include: {
            lessons: {
              orderBy: { position: 'asc' },
              include: {
                attachments: true,
                quiz: {
                  where: { status: 'published' },
                  include: {
                    questions: {
                      orderBy: { position: 'asc' },
                      include: {
                        options: {
                          orderBy: { position: 'asc' },
                          select: { id: true, text: true },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (course) {
      const lessonIds = course.modules.flatMap((m: any) => m.lessons.map((l: any) => l.id));
      const [er, lp, allProgress, cert] = await Promise.all([
        checkEnrollment(user.id, course.id),
        db.lessonProgress.findUnique({
          where: {
            userId_lessonId: {
              userId: user.id,
              lessonId,
            },
          },
        }),
        db.lessonProgress.findMany({
          where: { userId: user.id, lessonId: { in: lessonIds }, completed: true },
          select: { lessonId: true },
        }),
        db.certificate.findUnique({
          where: { userId_courseId: { userId: user.id, courseId: course.id } },
          select: { code: true, revokedAt: true },
        }),
      ]);
      enrollmentResult = er;
      progress = lp;
      completedLessonIds = allProgress.map((p) => p.lessonId);
      if (cert && !cert.revokedAt) {
        initialCertificateCode = cert.code;
      }

      const activeLesson = course.modules
        .flatMap((m: any) => m.lessons)
        .find((l: any) => l.id === lessonId);
      if (activeLesson?.quiz?.id) {
        const attempts = await db.quizAttempt.findMany({
          where: { quizId: activeLesson.quiz.id, userId: user.id, status: 'submitted' },
          orderBy: { attemptNumber: 'desc' },
          select: {
            scorePercent: true,
            pointsEarned: true,
            pointsPossible: true,
            passed: true,
          },
        });
        attemptsUsed = attempts.length;
        if (attempts[0]) {
          initialQuizAttempt = {
            scorePercent: Number(attempts[0].scorePercent ?? 0),
            pointsEarned: Number(attempts[0].pointsEarned ?? 0),
            pointsPossible: Number(attempts[0].pointsPossible ?? 0),
            passed: Boolean(attempts[0].passed),
          };
        }
      }
    }
  } catch {
    // Database offline fallback
  }

  if (!course) {
    notFound();
  }

  const allLessons = course.modules.flatMap((m: any) => m.lessons);
  const currentLesson = allLessons.find((l: any) => l.id === lessonId);
  if (!currentLesson) notFound();

  // Enforce Section 6 Access Hierarchy
  const accessUser = {
    id: user.id,
    role: user.role || 'student',
    status: user.status || 'active',
  };

  const resolved = await resolveLessonAccess(currentLesson.id, accessUser);
  if (!resolved.decision.allowed) {
    if (resolved.decision.status === 404) notFound();
    if (resolved.decision.status === 401) {
      redirect(`/login?callbackUrl=${encodeURIComponent(`/learn/${courseSlug}/${currentLesson.id}`)}`);
    }
    if (resolved.decision.status === 403) {
      if (resolved.decision.reason === 'ENROLLMENT_REQUIRED') {
        redirect(`/courses/${courseSlug}?enroll=required`);
      }
      if (resolved.decision.reason === 'LOCKED') {
        redirect(`/courses/${courseSlug}?locked=true`);
      }
      redirect(`/courses/${courseSlug}`);
    }
  }

  return (
    <LessonFocusView
      course={{
        id: course.id,
        title: course.title,
        slug: course.slug,
      }}
      currentLesson={{
        id: currentLesson.id,
        title: currentLesson.title,
        type: currentLesson.type,
        position: currentLesson.position,
        durationSeconds: currentLesson.durationSeconds,
        isPreview: currentLesson.isPreview,
        content: currentLesson.content,
        videoRef: currentLesson.videoRef,
        videoProvider: currentLesson.videoProvider,
        attachments: (currentLesson.attachments || []).map((a: any) => ({
          id: a.id,
          fileName: a.fileName,
          fileKey: a.fileKey,
          sizeBytes: a.sizeBytes,
        })),
        quiz: currentLesson.quiz
          ? {
              id: currentLesson.quiz.id,
              title: currentLesson.quiz.title,
              instructions: currentLesson.quiz.instructions,
              passPercent: currentLesson.quiz.passPercent,
              gatingMode: currentLesson.quiz.gatingMode,
              maxAttempts: currentLesson.quiz.maxAttempts,
              timeLimitSeconds: currentLesson.quiz.timeLimitSeconds,
              questions: (currentLesson.quiz.questions || []).map((q: any) => ({
                id: q.id,
                type: q.type,
                text: q.text,
                points: Number(q.points),
                explanation: q.explanation,
                options: q.options || [],
              })),
            }
          : null,
      }}
      modules={course.modules.map((m: any) => ({
        id: m.id,
        title: m.title,
        position: m.position,
        lessons: m.lessons.map((l: any) => ({
          id: l.id,
          title: l.title,
          type: l.type,
          position: l.position,
          durationSeconds: l.durationSeconds,
          isPreview: l.isPreview,
        })),
      }))}
      progressPercent={enrollmentResult?.enrollment?.progressPercent ?? 0}
      initialCompleted={progress?.completed ?? false}
      initialLastPosition={progress?.lastPositionSeconds ?? 0}
      initialCompletedLessonIds={completedLessonIds}
      initialQuizAttempt={initialQuizAttempt}
      initialAttemptsUsed={attemptsUsed}
      initialCertificateCode={initialCertificateCode}
    />
  );
}
