import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

const publicPaths = [
  '/',
  '/courses',
  '/verify',
  '/login',
  '/register',
  '/forgot-password',
  '/verify-email',
  '/design-system',
  '/api/auth',
  '/api/register',
  '/api/certificates',
  '/api/webhooks',
  '/api/health',
  '/uploads',
];

export function middleware(req: NextRequest) {
  const { nextUrl } = req;
  const isPublic =
    nextUrl.pathname === '/' ||
    publicPaths.some((p) => p !== '/' && nextUrl.pathname.startsWith(p));

  const cookies = req.cookies.getAll();
  const hasAuth = cookies.some(
    (c) =>
      c.name.includes('session-token') ||
      c.name.includes('authjs') ||
      c.name === 'demo_user_role'
  );

  if (!isPublic && !hasAuth) {
    return NextResponse.redirect(
      new URL(`/login?callbackUrl=${encodeURIComponent(nextUrl.pathname)}`, req.url)
    );
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|images|uploads|api/auth).*)'],
};
