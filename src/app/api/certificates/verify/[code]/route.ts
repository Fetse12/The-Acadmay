import { NextResponse } from 'next/server';
import { verifyCertificate } from '@/modules/certification';
import { toApiError } from '@/lib/errors';
import { rateLimit } from '@/lib/rate-limit';

export async function GET(req: Request, { params }: { params: Promise<{ code: string }> }) {
  try {
    const ip = req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anonymous';
    const rl = rateLimit({ key: `verify:${ip}`, limit: 30, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Rate limit exceeded. Please wait a moment.' },
        { status: 429, headers: { 'Retry-After': Math.ceil((rl.resetAt - Date.now()) / 1000).toString() } }
      );
    }

    const { code } = await params;
    const result = await verifyCertificate(code);
    return NextResponse.json(result);
  } catch (error) {
    return NextResponse.json(toApiError(error), { status: 500 });
  }
}
