import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { toApiError, UnauthorizedError, ForbiddenError, NotFoundError } from '@/lib/errors';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.id) throw new UnauthorizedError();

    const course = await db.course.findUnique({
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

    if (!course) throw new NotFoundError('Course not found');
    const userRole = (session.user as { role?: string }).role;
    if (course.instructorId !== session.user.id && userRole !== 'admin') {
      throw new ForbiddenError();
    }

    return NextResponse.json({ modules: course.modules });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}

export async function PUT(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id: courseId } = await params;
    const session = await auth();
    if (!session?.user?.id) throw new UnauthorizedError();

    const course = await db.course.findUnique({ where: { id: courseId } });
    if (!course) throw new NotFoundError('Course not found');
    const userRole = (session.user as { role?: string }).role;
    if (course.instructorId !== session.user.id && userRole !== 'admin') {
      throw new ForbiddenError();
    }

    const body = await request.json();
    const { modules } = body as {
      modules: Array<{
        id?: string;
        title: string;
        position: number;
        lessons: Array<{
          id?: string;
          title: string;
          type: 'video' | 'text' | 'quiz' | 'file';
          position: number;
          isPreview?: boolean;
          videoRef?: string;
          videoProvider?: string;
          content?: string;
          durationSeconds?: number;
        }>;
      }>;
    };

    // Transaction to update modules and lessons
    await db.$transaction(async (tx) => {
      // 1. Get existing modules
      const existingModules = await tx.module.findMany({
        where: { courseId },
        include: { lessons: true },
      });

      const incomingModuleIds = modules.filter((m) => m.id).map((m) => m.id as string);
      const modulesToDelete = existingModules.filter((m) => !incomingModuleIds.includes(m.id));

      // Delete removed modules
      for (const m of modulesToDelete) {
        await tx.module.delete({ where: { id: m.id } });
      }

      // Upsert modules & lessons
      for (const m of modules) {
        let moduleId = m.id;
        if (moduleId && existingModules.some((em) => em.id === moduleId)) {
          await tx.module.update({
            where: { id: moduleId },
            data: { title: m.title, position: m.position },
          });
        } else {
          const newMod = await tx.module.create({
            data: {
              courseId,
              title: m.title,
              position: m.position,
            },
          });
          moduleId = newMod.id;
        }

        // Handle lessons
        const existingLessons = existingModules.find((em) => em.id === moduleId)?.lessons || [];
        const incomingLessonIds = m.lessons.filter((l) => l.id).map((l) => l.id as string);
        const lessonsToDelete = existingLessons.filter((l) => !incomingLessonIds.includes(l.id));

        for (const l of lessonsToDelete) {
          await tx.lesson.delete({ where: { id: l.id } });
        }

        for (const l of m.lessons) {
          const vProvider =
            l.videoProvider === 'bunny' || l.videoProvider === 'mux' || l.videoProvider === 'youtube'
              ? (l.videoProvider as any)
              : null;

          if (l.id && existingLessons.some((el) => el.id === l.id)) {
            await tx.lesson.update({
              where: { id: l.id },
              data: {
                title: l.title,
                type: l.type,
                position: l.position,
                isPreview: !!l.isPreview,
                videoRef: l.videoRef ?? null,
                videoProvider: vProvider,
                content: l.content ?? null,
                durationSeconds: l.durationSeconds ?? null,
              },
            });
          } else {
            await tx.lesson.create({
              data: {
                moduleId: moduleId!,
                title: l.title,
                type: l.type,
                position: l.position,
                isPreview: !!l.isPreview,
                videoRef: l.videoRef ?? null,
                videoProvider: vProvider,
                content: l.content ?? null,
                durationSeconds: l.durationSeconds ?? null,
              },
            });
          }
        }
      }
    });

    const updated = await db.course.findUnique({
      where: { id: courseId },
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

    return NextResponse.json({ success: true, modules: updated?.modules });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}
