import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { toApiError } from '@/lib/errors';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;

    const user = await getCurrentUser();
    const userRole = (user as any)?.role ?? user?.role;
    if (!user?.id || userRole !== 'admin') {
      return NextResponse.json(
        { error: { code: 'FORBIDDEN', message: 'Admin access required. Make sure you are logged in as an admin.' } },
        { status: 403 }
      );
    }

    const course = await db.course.findUnique({
      where: { id },
      include: { modules: { include: { lessons: true } } },
    });

    if (!course) {
      return NextResponse.json(
        { error: { code: 'NOT_FOUND', message: 'Course not found' } },
        { status: 404 }
      );
    }

    if (course.status === 'published') {
      return NextResponse.json(
        { error: { code: 'CONFLICT', message: 'Course is already published' } },
        { status: 409 }
      );
    }

    const totalModules = course.modules?.length ?? 0;
    const totalLessons = course.modules?.reduce(
      (acc, m) => acc + (m.lessons?.length ?? 0),
      0
    ) ?? 0;

    if (totalModules === 0 || totalLessons === 0) {
      return NextResponse.json(
        {
          error: {
            code: 'VALIDATION_ERROR',
            message: 'Course must have at least one module and one lesson before it can be published.',
          },
        },
        { status: 400 }
      );
    }

    const updated = await db.course.update({
      where: { id },
      data: { status: 'published', publishedAt: new Date() },
      select: { id: true, title: true, slug: true, status: true, publishedAt: true },
    });

    // Audit log (best-effort)
    await db.auditLog
      .create({
        data: {
          actorId: user.id,
          action: 'COURSE_PUBLISHED',
          entity: 'Course',
          entityId: id,
          metadata: { title: course.title, previousStatus: course.status },
        },
      })
      .catch(() => null);

    revalidatePath('/');
    revalidatePath('/courses');
    revalidatePath(`/courses/${updated.slug}`);
    revalidatePath('/admin');
    revalidatePath('/admin/courses');

    return NextResponse.json({ success: true, course: updated });
  } catch (error) {
    return NextResponse.json(toApiError(error), { status: 500 });
  }
}
