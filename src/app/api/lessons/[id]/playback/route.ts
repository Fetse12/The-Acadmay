import { NextResponse } from 'next/server';
import { getPlayback } from '@/modules/content/application/get-playback';
import { toApiError, AppError } from '@/lib/errors';

export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params;
    const playback = await getPlayback(id);
    return NextResponse.json(playback);
  } catch (error) {
    const status = error instanceof AppError ? error.statusCode : 500;
    return NextResponse.json(toApiError(error), { status });
  }
}
