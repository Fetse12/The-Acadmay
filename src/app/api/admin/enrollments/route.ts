import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';

export async function POST(request: Request) {
  try {
    const adminUser = await getCurrentUser();
    if (!adminUser?.id || adminUser.role !== 'admin') {
      return NextResponse.json({ error: 'Admin access required' }, { status: 403 });
    }

    const body = await request.json();
    const { userId, courseId, action, reason } = body;

    if (!userId || !courseId) {
      return NextResponse.json({ error: 'Missing userId or courseId' }, { status: 400 });
    }

    const course = await db.course.findUnique({
      where: { id: courseId },
      select: { slug: true },
    });

    if (action === 'revoke') {
      await db.enrollment.updateMany({
        where: { userId, courseId },
        data: { status: 'revoked' },
      });

      await db.auditLog
        .create({
          data: {
            actorId: adminUser.id,
            action: 'ENROLLMENT_REVOKED',
            entity: 'Enrollment',
            entityId: `${userId}:${courseId}`,
            metadata: { reason: reason || 'Manual revocation by admin' },
          },
        })
        .catch(() => null);

      revalidatePath('/dashboard');
      revalidatePath('/admin/users');
      if (course?.slug) revalidatePath(`/courses/${course.slug}`);

      return NextResponse.json({ success: true, action: 'revoked' });
    } else {
      // Manually activate access for paying student
      const enrollment = await db.enrollment.upsert({
        where: { userId_courseId: { userId, courseId } },
        update: { status: 'active', source: 'manual' },
        create: {
          userId,
          courseId,
          status: 'active',
          source: 'manual',
          progressPercent: 0,
        },
      });

      await db.auditLog
        .create({
          data: {
            actorId: adminUser.id,
            action: 'MANUAL_COURSE_ACTIVATION',
            entity: 'Enrollment',
            entityId: `${userId}:${courseId}`,
            metadata: { reason: reason || 'Manual activation for paying student' },
          },
        })
        .catch(() => null);

      revalidatePath('/dashboard');
      revalidatePath('/admin/users');
      if (course?.slug) revalidatePath(`/courses/${course.slug}`);

      return NextResponse.json({ success: true, action: 'enrolled', enrollment });
    }
  } catch (error: any) {
    return NextResponse.json({ error: error.message || 'Operation failed' }, { status: 500 });
  }
}
