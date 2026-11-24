'use server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { ForbiddenError, NotFoundError } from '@/lib/errors';

export async function createThread(lessonId: string, title: string, initialComment: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  return db.thread.create({
    data: {
      lessonId,
      userId: session.user.id,
      title,
      comments: {
        create: {
          userId: session.user.id,
          content: initialComment,
        },
      },
    },
    include: { comments: true },
  });
}

export async function addComment(threadId: string, content: string) {
  const session = await auth();
  if (!session?.user?.id) throw new ForbiddenError('Not authenticated');

  return db.comment.create({
    data: {
      threadId,
      userId: session.user.id,
      content,
    },
  });
}
