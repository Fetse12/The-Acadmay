import { NextResponse } from 'next/server';
import { updateCourse } from '@/modules/catalog';
import { toApiError } from '@/lib/errors';

export async function PATCH(request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const body = await request.json();
    const result = await updateCourse(id, body);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(toApiError(error), { status: (error as { statusCode?: number }).statusCode ?? 500 });
  }
}
