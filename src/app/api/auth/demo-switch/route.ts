import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const role = searchParams.get('role') || 'student';
  const target = searchParams.get('target') || (role === 'instructor' ? '/instructor' : role === 'admin' ? '/admin' : '/dashboard');

  const response = NextResponse.redirect(new URL(target, req.url));

  // Set the demo role cookie (valid for 30 days)
  response.cookies.set('demo_user_role', role, {
    path: '/',
    httpOnly: false,
    maxAge: 60 * 60 * 24 * 30,
    sameSite: 'lax',
  });

  return response;
}
