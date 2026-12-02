import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { recordProgress, markLessonComplete } from '@/modules/learning';
import { AppError, toApiError } from '@/lib/errors';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id } = await params;
    const body = await request.json();
    if (typeof body?.completed === 'boolean') {
      const result = await markLessonComplete(id, body.completed);
      return NextResponse.json(result);
    }
    const result = await recordProgress(id, body);
    return NextResponse.json(result);
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}
