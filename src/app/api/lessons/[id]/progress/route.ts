import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { recordProgress, markLessonComplete } from '@/modules/learning';
import { toApiError } from '@/lib/errors';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id } = await params;
    const body = await request.json();
    if (body?.completed === true) {
      const result = await markLessonComplete(id);
      return NextResponse.json(result);
    }
    const result = await recordProgress(id, body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(toApiError(error), { status: 500 });
  }
}
