'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError, NotFoundError } from '@/lib/errors';
import { LessonType, VideoProvider } from '@prisma/client';

export interface CreateLessonInput {
  moduleId: string;
  title: string;
  type?: LessonType;
  videoProvider?: VideoProvider;
  videoRef?: string;
  durationSeconds?: number;
  content?: string;
  isPreview?: boolean;
}

export async function createLesson(input: CreateLessonInput) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  const moduleObj = await db.module.findUnique({ where: { id: input.moduleId } });
  if (!moduleObj) throw new NotFoundError('Module not found');

  const count = await db.lesson.count({ where: { moduleId: input.moduleId } });

  return db.lesson.create({
    data: {
      moduleId: input.moduleId,
      title: input.title,
      type: input.type ?? LessonType.video,
      videoProvider: input.videoProvider,
      videoRef: input.videoRef,
      durationSeconds: input.durationSeconds,
      content: input.content,
      isPreview: input.isPreview ?? false,
      position: count,
    },
  });
}

export async function updateLesson(lessonId: string, data: Partial<CreateLessonInput>) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  return db.lesson.update({
    where: { id: lessonId },
    data,
  });
}

export async function deleteLesson(lessonId: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  return db.lesson.delete({ where: { id: lessonId } });
}
