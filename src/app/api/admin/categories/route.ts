import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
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
    const session = await auth();
    if (!session?.user?.id) throw new UnauthorizedError();
    const userRole = (session.user as { role?: string }).role;
    if (userRole !== 'admin') throw new ForbiddenError('Admin access required');

    const body = await request.json();
    const { name, slug, description, position = 0 } = body;

    const category = await db.category.create({
      data: {
        name,
        slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-'),
        description,
        position: Number(position),
      },
    });

    return NextResponse.json({ category }, { status: 201 });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}
