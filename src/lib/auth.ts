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
        if (email === 'student@academy.com' && (password === 'student123' || password === 'demo123')) {
          return {
            id: 'demo-student-id',
            name: 'Abebe Bekele',
            email: 'student@academy.com',
            role: 'student',
            status: 'active',
            locale: 'en',
          };
        }

        if (email === 'instructor@academy.com' && (password === 'instructor123' || password === 'demo123')) {
          return {
            id: 'demo-instructor-id',
            name: 'Sara Tadesse',
            email: 'instructor@academy.com',
            role: 'instructor',
            status: 'active',
            locale: 'en',
          };
        }

        if (email === 'admin@academy.com' && (password === 'admin123' || password === 'demo123')) {
          return {
            id: 'demo-admin-id',
            name: 'System Admin',
            email: 'admin@academy.com',
            role: 'admin',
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

export async function getCurrentUser() {
  try {
    const session = await auth();
    if (session?.user?.id) return session.user;
  } catch {
    // Ignore auth session error and check fallback
  }

  try {
    const { cookies } = await import('next/headers');
    const cookieStore = await cookies();
    const role = cookieStore.get('demo_user_role')?.value;

    if (role === 'student') {
      return {
        id: 'demo-student-id',
        name: 'Abebe Bekele',
        email: 'student@academy.com',
        role: 'student',
        status: 'active',
        locale: 'en',
      };
    }
    if (role === 'instructor') {
      return {
        id: 'demo-instructor-id',
        name: 'Sara Tadesse',
        email: 'instructor@academy.com',
        role: 'instructor',
        status: 'active',
        locale: 'en',
      };
    }
    if (role === 'admin') {
      return {
        id: 'demo-admin-id',
        name: 'System Admin',
        email: 'admin@academy.com',
        role: 'admin',
        status: 'active',
        locale: 'en',
      };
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
