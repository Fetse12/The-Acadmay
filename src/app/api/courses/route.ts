import { NextResponse } from 'next/server';
import { getPublishedCourses } from '@/modules/catalog';
import { toApiError } from '@/lib/errors';

export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const result = await getPublishedCourses({
      categoryId: searchParams.get('category') ?? undefined,
      level: searchParams.get('level') ?? undefined,
      search: searchParams.get('q') ?? undefined,
      page: parseInt(searchParams.get('page') ?? '1'),
    });
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(toApiError(error), { status: 500 });
  }
}
