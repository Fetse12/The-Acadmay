import { db } from '@/lib/db';
import { notFound, redirect } from 'next/navigation';
import { getCurrentUser } from '@/lib/auth';
import type { Metadata } from 'next';
import Link from 'next/link';
import { CourseBuilderClient } from './course-builder';
import { ArrowLeft } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Curriculum Studio | Course Builder' };

interface PageProps {
  params: Promise<{ id: string }>;
}

const DEMO_BUILDER_COURSE = {
  id: 'demo-course-1',
  slug: 'nextjs-fullstack',
  title: 'Full-Stack Web Development with Next.js & PostgreSQL',
  subtitle: 'Master production-grade modern web development with TypeScript, Prisma, and Next.js 15',
  description: 'An intensive curriculum designed for engineers aiming to master full-stack applications with robust architecture and automated testing.',
  level: 'intermediate',
  priceMinor: 499900,
  currency: 'ETB',
  status: 'published',
  thumbnailUrl: null,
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
          type: 'video' as const,
          position: 1,
          isPreview: true,
          videoRef: 'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
          content: 'Deep dive into App Router and Server Components.',
          durationSeconds: 900,
        },
        {
          id: 'lesson-2',
          title: 'Prisma Schema & Relational Modeling',
          type: 'text' as const,
          position: 2,
          isPreview: false,
          videoRef: undefined,
          content: 'Relational data design with Prisma ORM.',
          durationSeconds: 600,
        },
      ],
    },
    {
      id: 'demo-mod-2',
      title: 'Module 2: Advanced Data & Cache',
      position: 2,
      lessons: [
        {
          id: 'lesson-3',
          title: 'Foundations Comprehensive Self-Test',
          type: 'quiz' as const,
          position: 1,
          isPreview: false,
          videoRef: undefined,
          content: 'Mastery self-test.',
          durationSeconds: 1200,
        },
      ],
    },
  ],
};

export default async function EditCoursePage({ params }: PageProps) {
  const { id } = await params;
  const user = await getCurrentUser();
  if (!user?.id) redirect('/login');

  let course: any = null;
  try {
    course = await db.course.findUnique({
      where: { id },
      include: {
        modules: {
          orderBy: { position: 'asc' },
          include: {
            lessons: {
              orderBy: { position: 'asc' },
              include: { quiz: true },
            },
          },
        },
      },
    });
  } catch (err) {
    console.error('Failed to load course for editing:', err);
  }

  if (!course) {
    if (id === 'demo-course-1') {
      course = DEMO_BUILDER_COURSE;
    } else {
      notFound();
    }
  }

  const formattedCourse = {
    id: course.id,
    slug: course.slug,
    title: course.title,
    subtitle: course.subtitle,
    description: course.description,
    level: course.level,
    priceMinor: course.priceMinor,
    currency: course.currency,
    status: course.status,
    thumbnailUrl: course.thumbnailUrl,
    modules: (course.modules || []).map((m: any) => ({
      id: m.id,
      title: m.title,
      position: m.position,
      lessons: (m.lessons || []).map((l: any) => ({
        id: l.id,
        title: l.title,
        type: l.type as 'video' | 'text' | 'quiz' | 'file',
        position: l.position,
        isPreview: l.isPreview,
        videoRef: l.videoRef ?? undefined,
        content: l.content ?? undefined,
        durationSeconds: l.durationSeconds ?? undefined,
      })),
    })),
  };

  return (
    <div className="min-h-screen bg-[var(--paper)] text-[var(--graphite)] font-body py-10 px-6">
      <div className="max-w-5xl mx-auto space-y-6">
        <div className="flex items-center justify-between border-b-2 border-[var(--ink)] pb-4">
          <div className="flex items-center gap-3">
            <Link
              href="/instructor"
              className="text-xs font-semibold text-[var(--ink)] hover:underline flex items-center gap-1"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              Instructor Studio
            </Link>
            <span className="text-[var(--rule-strong)]">/</span>
            <span className="text-xs text-[var(--text-muted)] truncate max-w-xs">
              {course.title}
            </span>
          </div>
          <span
            className={`text-[11px] px-2 py-0.5 rounded-full font-medium ${
              course.status === 'published'
                ? 'bg-[var(--tint-tick)] text-[var(--tick)]'
                : 'bg-[var(--tint-ink)] text-[var(--ink)]'
            }`}
          >
            {course.status}
          </span>
        </div>

        <CourseBuilderClient course={formattedCourse} />
      </div>
    </div>
  );
}
