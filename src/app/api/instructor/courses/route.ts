import { NextResponse } from 'next/server';
import { createCourse } from '@/modules/catalog';
import { toApiError } from '@/lib/errors';

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const result = await createCourse(body);
    return NextResponse.json(result, { status: 201 });
  } catch (error) {
    const apiError = toApiError(error);
    return NextResponse.json(apiError, { status: (error as { statusCode?: number }).statusCode ?? 500 });
  }
}
