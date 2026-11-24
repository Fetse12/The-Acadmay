import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { auth } from '@/lib/auth';
import { toApiError, UnauthorizedError, ForbiddenError } from '@/lib/errors';

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.id) throw new UnauthorizedError();
    const userRole = (session.user as { role?: string }).role;
    if (userRole !== 'admin') throw new ForbiddenError('Admin access required');

    const body = await request.json();
    const { name, slug, description, position } = body;

    const category = await db.category.update({
      where: { id },
      data: {
        name,
        slug,
        description,
        position: position !== undefined ? Number(position) : undefined,
      },
    });

    return NextResponse.json({ category });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params;
    const session = await auth();
    if (!session?.user?.id) throw new UnauthorizedError();
    const userRole = (session.user as { role?: string }).role;
    if (userRole !== 'admin') throw new ForbiddenError('Admin access required');

    await db.category.delete({ where: { id } });
    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json(toApiError(error), {
      status: (error as { statusCode?: number }).statusCode ?? 500,
    });
  }
}
