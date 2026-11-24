import { NextResponse } from 'next/server';
import { auth } from '@/lib/auth';
import { recordProgress } from '@/modules/learning';
import { toApiError } from '@/lib/errors';

export async function POST(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const session = await auth();
    if (!session?.user?.id) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    const { id } = await params;
    const body = await request.json();
    const result = await recordProgress(id, body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(toApiError(error), { status: 500 });
  }
}
