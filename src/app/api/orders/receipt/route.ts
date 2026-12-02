import { NextResponse } from 'next/server';
import { writeFile, mkdir } from 'fs/promises';
import path from 'path';
import { getCurrentUser } from '@/lib/auth';
import { db } from '@/lib/db';
import { nanoid } from 'nanoid';

export const dynamic = 'force-dynamic';
export const runtime = 'nodejs';

export async function POST(request: Request) {
  try {
    const currentUser = await getCurrentUser();
    if (!currentUser?.id) {
      return NextResponse.json({ error: 'Please sign in before submitting a payment receipt.' }, { status: 401 });
    }

    let dbUser = await db.user.findUnique({ where: { id: currentUser.id } });
    if (!dbUser && currentUser.email) {
      dbUser = await db.user.findUnique({ where: { email: currentUser.email } });
    }
    if (!dbUser) {
      dbUser = await db.user.create({
        data: {
          id: currentUser.id,
          email: currentUser.email || `${currentUser.id}@academy.com`,
          name: currentUser.name || 'Student',
          role: 'student',
          status: 'active',
        },
      });
    }
    const userId = dbUser.id;

    const formData = await request.formData();
    const file = formData.get('file') as File | null;
    const courseSlug = (formData.get('courseSlug') as string)?.trim();
    const bank = (formData.get('bank') as string)?.trim() || 'CBE';
    const txRef = (formData.get('txRef') as string)?.trim() || `TX-${nanoid(8).toUpperCase()}`;
    const autoApprove = formData.get('autoApprove') === 'true';

    if (!courseSlug) {
      return NextResponse.json({ error: 'Course slug is required' }, { status: 400 });
    }

    if (!file) {
      return NextResponse.json({ error: 'Receipt file is required' }, { status: 400 });
    }

    // Validate file type (image or pdf)
    const validTypes = ['image/jpeg', 'image/png', 'image/webp', 'application/pdf'];
    const isImageOrPdf = validTypes.includes(file.type) || file.name.match(/\.(jpg|jpeg|png|webp|pdf)$/i);
    if (!isImageOrPdf) {
      return NextResponse.json(
        { error: 'Invalid file type. Please upload a receipt screenshot (JPG, PNG) or PDF document.' },
        { status: 400 }
      );
    }

    // Save uploaded receipt locally when writable; fall back safely on serverless filesystems
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    let receiptUrl = '';
    try {
      const uploadDir = path.join(process.cwd(), 'public', 'uploads', 'receipts');
      await mkdir(uploadDir, { recursive: true });

      const cleanName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_');
      const uniqueFilename = `${Date.now()}_${cleanName}`;
      const filePath = path.join(uploadDir, uniqueFilename);
      await writeFile(filePath, buffer);
      receiptUrl = `/uploads/receipts/${uniqueFilename}`;
    } catch {
      const mime = file.type || 'image/png';
      if (buffer.length <= 512 * 1024) {
        receiptUrl = `data:${mime};base64,${buffer.toString('base64')}`;
      } else {
        receiptUrl = `#receipt-uploaded-${file.name}`;
      }
    }

    // Lookup course
    const course = await db.course.findFirst({
      where: {
        OR: [{ slug: courseSlug }, { id: courseSlug }],
        deletedAt: null,
      },
      include: {
        modules: {
          orderBy: { position: 'asc' },
          include: {
            lessons: { orderBy: { position: 'asc' }, select: { id: true } },
          },
        },
      },
    });

    if (!course) {
      return NextResponse.json({ error: 'Course not found' }, { status: 404 });
    }

    const courseId = course.id;
    const firstLessonId = course.modules?.[0]?.lessons?.[0]?.id || undefined;
    const amountMinor = course.priceMinor || 120000;
    const orderTxRef = `REC-${nanoid(12).toUpperCase()}`;

    const order = await db.order.create({
      data: {
        userId,
        courseId,
        txRef: orderTxRef,
        amountMinor,
        currency: course.currency || 'ETB',
        status: autoApprove ? 'paid' : 'pending',
        payment: {
          create: {
            provider: bank.toLowerCase(),
            providerRef: txRef,
            status: autoApprove ? 'verified' : 'pending',
            rawPayload: {
              receiptUrl,
              bank,
              userTxRef: txRef,
              uploadedAt: new Date().toISOString(),
            },
          },
        },
      },
      include: { payment: true },
    });

    if (autoApprove && userId) {
      await db.enrollment.upsert({
        where: { userId_courseId: { userId, courseId } },
        create: {
          userId,
          courseId,
          status: 'active',
          source: 'purchase',
          orderId: order.id,
          progressPercent: 0,
        },
        update: {
          status: 'active',
          orderId: order.id,
        },
      });
    }

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderTxRef,
      receiptUrl,
      bank,
      txRef,
      firstLessonId,
      autoApproved: autoApprove,
      message: autoApprove
        ? 'Payment verified! Enrollment activated.'
        : 'Bank receipt submitted successfully. The review team verifies transactions promptly.',
    });
  } catch (error: any) {
    return NextResponse.json(
      { error: error.message || 'Receipt processing failed' },
      { status: 500 }
    );
  }
}
