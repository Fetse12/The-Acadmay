import { NextResponse } from 'next/server';
import { readFile } from 'fs/promises';
import path from 'path';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { AppError, ForbiddenError, NotFoundError, toApiError, UnauthorizedError } from '@/lib/errors';
import { resolveLessonAccess } from '@/modules/learning/application/resolve-lesson-access';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function GET(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const attachment = await db.attachment.findUnique({
      where: { id },
      include: { lesson: true },
    });

    if (!attachment) throw new NotFoundError('Attachment not found');

    const user = await getCurrentUser();
    const accessUser = user?.id
      ? { id: user.id, role: user.role || 'student', status: user.status || 'active' }
      : null;

    const resolved = await resolveLessonAccess(attachment.lessonId, accessUser);
    if (!resolved.decision.allowed) {
      if (resolved.decision.status === 401) throw new UnauthorizedError('Sign in required');
      if (resolved.decision.status === 404) throw new NotFoundError('Attachment not found');
      throw new ForbiddenError(resolved.decision.reason);
    }

    if (attachment.fileKey.startsWith('http://') || attachment.fileKey.startsWith('https://')) {
      return NextResponse.redirect(attachment.fileKey);
    }

    const cleanRel = attachment.fileKey.replace(/^\/+/, '');
    const publicPath = path.join(process.cwd(), 'public', cleanRel);
    try {
      const fileBytes = await readFile(publicPath);
      return new NextResponse(fileBytes, {
        status: 200,
        headers: {
          'Content-Type': attachment.mimeType || 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${attachment.fileName.replace(/"/g, '')}"`,
          'Content-Length': String(fileBytes.byteLength),
        },
      });
    } catch {
      throw new NotFoundError('Attachment file is not available on storage yet');
    }
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}
