import NextAuth from 'next-auth';
import Google from 'next-auth/providers/google';
import Credentials from 'next-auth/providers/credentials';
import { db } from '@/lib/db';
import { z } from 'zod';

const signInSchema = z.object({
  email: z.string().email(),
  password: z.string().min(6),
});

export const { handlers, signIn, signOut, auth } = NextAuth({
  trustHost: true,
  session: { strategy: 'jwt' },
  providers: [
    Google({
      clientId: process.env.AUTH_GOOGLE_ID,
      clientSecret: process.env.AUTH_GOOGLE_SECRET,
    }),
    Credentials({
      name: 'credentials',
      credentials: {
        email: { label: 'Email', type: 'email' },
        password: { label: 'Password', type: 'password' },
      },
      async authorize(credentials) {
        const email = String(credentials?.email || '').toLowerCase().trim();
        const password = String(credentials?.password || '');

        // 1. Built-in Demo Accounts (Instant access for testing all 3 roles)
        const demoAccounts: Record<string, { id: string; name: string; role: string; passes: string[] }> = {
          'student@academy.com': { id: 'demo-student-id', name: 'Abebe Bekele', role: 'student', passes: ['student123', 'demo123'] },
          'instructor@academy.com': { id: 'demo-instructor-id', name: 'Sara Tadesse', role: 'instructor', passes: ['instructor123', 'demo123'] },
          'admin@academy.com': { id: 'demo-admin-id', name: 'System Admin', role: 'admin', passes: ['admin123', 'demo123'] },
        };
        const demo = demoAccounts[email];
        if (demo && demo.passes.includes(password)) {
          try {
            const dbUser = await db.user.findUnique({ where: { email } });
            if (dbUser) {
              if (dbUser.status === 'suspended') return null;
              return {
                id: dbUser.id,
                name: dbUser.name,
                email: dbUser.email,
                image: dbUser.avatarUrl,
                role: dbUser.role,
                status: dbUser.status,
                locale: dbUser.locale,
              };
            }
          } catch {
            // Database offline fallback
          }
          return {
            id: demo.id,
            name: demo.name,
            email,
            role: demo.role,
            status: 'active',
            locale: 'en',
          };
        }

        // 2. Database verification (when PostgreSQL is active)
        try {
          const user = await db.user.findUnique({
            where: { email },
          });
          if (!user || !user.passwordHash) return null;
          if (user.status === 'suspended') return null;

          const argon2 = await import('argon2');
          const valid = await argon2.verify(user.passwordHash, password);
          if (!valid) return null;

          return {
            id: user.id,
            email: user.email,
            name: user.name,
            image: user.avatarUrl,
            role: user.role,
            status: user.status,
            locale: user.locale,
          };
        } catch {
          // Fallback if database is unreachable
          return null;
        }
      },
    }),
  ],
  callbacks: {
    async jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = (user as any).role || 'student';
        token.status = (user as any).status || 'active';
        token.locale = (user as any).locale || 'en';
      }
      return token;
    },
    async session({ session, token }) {
      if (token) {
        session.user.id = token.id as string;
        (session.user as any).role = (token.role as string) || 'student';
        (session.user as any).status = (token.status as string) || 'active';
        (session.user as any).locale = (token.locale as string) || 'en';
      }
      return session;
    },
  },
  pages: {
    signIn: '/login',
    error: '/login',
  },
});

async function resolveCanonicalUser<
  T extends { id: string; name?: string | null; email?: string | null; image?: string | null; role?: string; status?: string; locale?: string }
>(candidate: T): Promise<T> {
  try {
    let dbUser = candidate.id
      ? await db.user.findUnique({
          where: { id: candidate.id },
          select: { id: true, name: true, email: true, avatarUrl: true, role: true, status: true, locale: true },
        })
      : null;
    if (!dbUser && candidate.email) {
      dbUser = await db.user.findUnique({
        where: { email: candidate.email.toLowerCase().trim() },
        select: { id: true, name: true, email: true, avatarUrl: true, role: true, status: true, locale: true },
      });
    }
    if (dbUser) {
      return {
        ...candidate,
        id: dbUser.id,
        name: dbUser.name || candidate.name,
        email: dbUser.email || candidate.email,
        image: dbUser.avatarUrl ?? candidate.image,
        role: dbUser.role,
        status: dbUser.status,
        locale: dbUser.locale || candidate.locale || 'en',
      };
    }
  } catch {
    // Database offline or mocked in tests: keep candidate as-is
  }
  return candidate;
}

export async function getCurrentUser() {
  try {
    const session = await auth();
    if (session?.user?.id) {
      return await resolveCanonicalUser(session.user);
    }
  } catch {
    // Ignore auth session error and check fallback
  }

  try {
    const { cookies } = await import('next/headers');
    const cookieStore = await cookies();
    const role = cookieStore.get('demo_user_role')?.value;

    if (role === 'student') {
      return await resolveCanonicalUser({
        id: 'demo-student-id',
        name: 'Abebe Bekele',
        email: 'student@academy.com',
        role: 'student',
        status: 'active',
        locale: 'en',
      });
    }
    if (role === 'instructor') {
      return await resolveCanonicalUser({
        id: 'demo-instructor-id',
        name: 'Sara Tadesse',
        email: 'instructor@academy.com',
        role: 'instructor',
        status: 'active',
        locale: 'en',
      });
    }
    if (role === 'admin') {
      return await resolveCanonicalUser({
        id: 'demo-admin-id',
        name: 'System Admin',
        email: 'admin@academy.com',
        role: 'admin',
        status: 'active',
        locale: 'en',
      });
    }
  } catch {
    // Edge/build time fallback
  }

  return null;
}

declare module 'next-auth' {
  interface Session {
    user: {
      id: string;
      name: string;
      email: string;
      image?: string;
      role: string;
      locale: string;
      status: string;
    };
  }
}
