import { NextResponse } from 'next/server';
import { getCourseBySlug } from '@/modules/catalog';
import { toApiError } from '@/lib/errors';

export async function GET(_req: Request, { params }: { params: Promise<{ slug: string }> }) {
  try {
    const { slug } = await params;
    const course = await getCourseBySlug(slug);
    if (!course) return NextResponse.json({ error: { code: 'NOT_FOUND', message: 'Course not found' } }, { status: 404 });
    return NextResponse.json({ course });
  } catch (error) {
    return NextResponse.json(toApiError(error), { status: 500 });
  }
}
