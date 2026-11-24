import { NextResponse } from 'next/server';
import { publishCourse } from '@/modules/catalog';
import { toApiError } from '@/lib/errors';

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const result = await publishCourse(id);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(toApiError(error), { status: (error as { statusCode?: number }).statusCode ?? 500 });
  }
}
