import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { notFound, redirect } from 'next/navigation';

export const dynamic = 'force-dynamic';

export default async function CourseLearnEntryPage({
  params,
}: {
  params: Promise<{ courseSlug: string }>;
}) {
  const { courseSlug } = await params;
  const user = await getCurrentUser();
  if (!user?.id) {
    redirect(`/login?callbackUrl=${encodeURIComponent(`/learn/${courseSlug}`)}`);
  }

  const course = await db.course.findFirst({
    where: { slug: courseSlug, deletedAt: null },
    include: {
      modules: {
        orderBy: { position: 'asc' },
        include: {
          lessons: {
            where: { isArchived: false },
            orderBy: { position: 'asc' },
            select: { id: true },
          },
        },
      },
    },
  });

  if (!course) notFound();

  const firstLessonId = course.modules?.[0]?.lessons?.[0]?.id;
  if (!firstLessonId) {
    redirect(`/courses/${course.slug}`);
  }

  redirect(`/learn/${course.slug}/${firstLessonId}`);
}
