import { NextResponse } from 'next/server';
import { publishCourse } from '@/modules/catalog/application/publish-course';
import { AppError } from '@/lib/errors';

export async function POST(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const result = await publishCourse(id);
    return NextResponse.json(result);
  } catch (error: any) {
    const message = error?.message || 'Failed to submit course';
    const statusCode = error instanceof AppError ? error.statusCode : (error?.statusCode || 400);
    return NextResponse.json({ error: message, message }, { status: statusCode });
  }
}
