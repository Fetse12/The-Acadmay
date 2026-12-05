import { NextResponse } from 'next/server';
import { revalidatePath } from 'next/cache';
import { refundOrder } from '@/modules/commerce/application/refund-order';
import { AppError, toApiError } from '@/lib/errors';

export async function POST(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id: orderId } = await params;
    const result = await refundOrder(orderId);
    revalidatePath('/admin');
    revalidatePath('/admin/orders');
    revalidatePath('/dashboard');
    revalidatePath('/orders');
    if (result.courseSlug) revalidatePath(`/courses/${result.courseSlug}`);
    return NextResponse.json(result);
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}
