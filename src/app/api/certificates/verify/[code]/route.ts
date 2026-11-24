import { NextResponse } from 'next/server';
import { verifyCertificate } from '@/modules/certification';
import { toApiError } from '@/lib/errors';

export async function GET(_req: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const { code } = await params;
    const result = await verifyCertificate(code);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(toApiError(error), { status: 500 });
  }
}
