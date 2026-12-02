import { NextResponse } from 'next/server';
import { getCurrentUser } from '@/lib/auth';
import { markLessonComplete } from '@/modules/learning';
import { toApiError } from '@/lib/errors';

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const user = await getCurrentUser();
    if (!user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id } = await params;
    const result = await markLessonComplete(id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(toApiError(error), { status: (error as { statusCode?: number }).statusCode ?? 500 });
  }
}
