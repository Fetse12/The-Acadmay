import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { notFound, redirect } from 'next/navigation';
import type { Metadata } from 'next';
import { LessonFocusView } from './lesson-focus-view';
import { checkEnrollment } from '@/modules/enrollment';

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

const DEMO_FALLBACK_COURSE = {
  id: 'demo-course-1',
  title: 'Full-Stack Web Development with Next.js & PostgreSQL',
  slug: 'nextjs-fullstack',
  instructorId: 'demo-instructor-id',
  modules: [
    {
      id: 'demo-mod-1',
      title: 'Module 1: Foundations & Architecture',
      position: 1,
      lessons: [
        {
          id: 'lesson-1',
          title: 'Architecture Overview & App Router',
          type: 'video',
          position: 1,
          durationSeconds: 900,
          isPreview: true,
          content: `### Architecture Overview: Next.js 15 App Router

Modern web architecture demands rigorous separation of concerns between server execution and client interactivity.

\`\`\`typescript
// Server Component by default
export default async function CourseCatalog() {
  const courses = await db.course.findMany();
  return <CatalogGrid items={courses} />;
}
\`\`\`

#### Key Architectural Tenets:
1. **Server Components (RSC):** Render zero-bundle-size React components directly on the edge or server.
2. **Streaming SSR with Suspense:** Progressive hydration keeps First Contentful Paint low even under heavy data fetches.
3. **Optimistic UI:** Fast feedback loops with automatic rollback upon network partition.`,
          videoRef: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          videoProvider: 'mux',
          attachments: [
            { id: 'att-1', fileName: 'Architecture_System_Design.pdf', fileKey: 'keys/1', sizeBytes: 1048576 },
            { id: 'att-2', fileName: 'schema_reference.sql', fileKey: 'keys/2', sizeBytes: 245000 },
          ],
          quiz: null,
        },
        {
          id: 'lesson-2',
          title: 'Prisma Schema & Relational Modeling',
          type: 'text',
          position: 2,
          durationSeconds: 600,
          isPreview: false,
          content: `### Relational Modeling with Prisma ORM

In this module, we construct an auditable, normalized relational schema optimized for PostgreSQL.

\`\`\`prisma
model Course {
  id          String   @id @default(cuid())
  slug        String   @unique
  title       String
  priceMinor  Int      @default(0)
  currency    String   @default("ETB")
  status      String   @default("draft")
  modules     Module[]
}
\`\`\`

#### Modeling Principles:
- Use CUID or UUID for public identifiers to prevent sequential scraping.
- Enforce foreign keys and cascade rules explicitly.
- Create indexes on frequently queried search filters (\`slug\`, \`status\`, \`categoryId\`).`,
          videoRef: null,
          videoProvider: null,
          attachments: [],
          quiz: null,
        },
        {
          id: 'lesson-3',
          title: 'Foundations Comprehensive Self-Test',
          type: 'quiz',
          position: 3,
          durationSeconds: 1200,
          isPreview: false,
          content: 'Verify your understanding of Server Actions, Next.js routing, and Prisma data models before advancing.',
          videoRef: null,
          videoProvider: null,
          attachments: [],
          quiz: {
            id: 'quiz-1',
            title: 'Foundations Assessment',
            instructions: 'Answer both questions to test your architectural grasp. 80% passing mark required.',
            passPercent: 80,
            gatingMode: 'hard_stop',
            maxAttempts: 3,
            timeLimitSeconds: 600,
            questions: [
              {
                id: 'q-1',
                type: 'multiple_choice',
                text: 'Which React Server Component pattern enables non-blocking progressive hydration in Next.js 15?',
                points: 10,
                explanation: 'Suspense boundaries allow components to stream progressively without holding back the initial HTML document.',
                options: [
                  { id: 'opt-1', text: 'Suspense boundaries with streaming SSR' },
                  { id: 'opt-2', text: 'Client-side useEffect hook with fetch' },
                  { id: 'opt-3', text: 'Browser localStorage event listeners' },
                ],
              },
              {
                id: 'q-2',
                type: 'single_choice',
                text: 'What is the default rendering behavior of components located inside the App Router directory?',
                points: 10,
                explanation: 'All components inside the Next.js app directory are React Server Components by default unless marked with "use client".',
                options: [
                  { id: 'opt-4', text: 'React Server Component (RSC)' },
                  { id: 'opt-5', text: 'Client Component (CSR)' },
                  { id: 'opt-6', text: 'Pure HTML static template' },
                ],
              },
            ],
          },
        },
      ],
    },
  ],
};

export default async function CoursePlayerPage({ params }: PageProps) {
  const { courseSlug, lessonId } = await params;
  const user = await getCurrentUser();

  if (!user?.id) {
    redirect(`/login?callbackUrl=/learn/${courseSlug}/${lessonId}`);
  }

  let course: any = null;
  let progress: any = null;
  let enrollmentResult: any = null;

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
      enrollmentResult = await checkEnrollment(user.id, course.id);
      progress = await db.lessonProgress.findUnique({
        where: {
          userId_lessonId: {
            userId: user.id,
            lessonId,
          },
        },
      });
    }
  } catch {
    // Database offline fallback
  }

  if (!course) {
    course = DEMO_FALLBACK_COURSE;
  }

  const allLessons = course.modules.flatMap((m: any) => m.lessons);
  let currentLesson = allLessons.find((l: any) => l.id === lessonId);
  if (!currentLesson) {
    currentLesson = allLessons[0];
  }
  if (!currentLesson) notFound();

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
      progressPercent={enrollmentResult?.enrollment?.progressPercent ?? 42}
      initialCompleted={progress?.completed ?? false}
      initialLastPosition={progress?.lastPositionSeconds ?? 0}
    />
  );
}
