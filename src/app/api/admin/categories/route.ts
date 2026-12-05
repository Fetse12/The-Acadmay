import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { toApiError, UnauthorizedError, ForbiddenError } from '@/lib/errors';

export async function GET() {
  try {
    const categories = await db.category.findMany({
      orderBy: { position: 'asc' },
      include: {
        _count: { select: { courses: true } },
      },
    });
    return NextResponse.json({ categories });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}

export async function POST(request: Request) {
  try {
    const user = await getCurrentUser();
    if (!user?.id) throw new UnauthorizedError();
    if (user.role !== 'admin') throw new ForbiddenError('Admin access required');

    const body = await request.json();
    const { name, slug, description, position = 0 } = body;

    if (!name || typeof name !== 'string' || !name.trim()) {
      return NextResponse.json(
        { error: { code: 'VALIDATION_ERROR', message: 'Category name is required' } },
        { status: 400 },
      );
    }

    const category = await db.category.create({
      data: {
        name: name.trim(),
        slug: (slug && String(slug).trim()) || name.trim().toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description: description || null,
        position: Number(position) || 0,
      },
      include: { _count: { select: { courses: true } } },
    });

    revalidatePath('/admin/categories');
    revalidatePath('/courses');
    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}
