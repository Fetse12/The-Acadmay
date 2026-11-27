import { NextResponse } from 'next/server';
import { db } from '@/lib/db';
import { z } from 'zod';
import { nanoid } from 'nanoid';
import argon2 from 'argon2';
import { rateLimit } from '@/lib/rate-limit';

export const dynamic = 'force-dynamic';

const registerSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters').max(100),
  email: z.string().email('Please enter a valid email address'),
  password: z.string().min(8, 'Password must be at least 8 characters').max(128),
});

export async function POST(request: Request) {
  try {
    const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'anonymous';
    const rl = rateLimit({ key: `register:${ip}`, limit: 5, windowMs: 60000 });
    if (!rl.success) {
      return NextResponse.json(
        { error: 'Too many registration attempts. Please wait 60 seconds.' },
        { status: 429, headers: { 'Retry-After': Math.ceil((rl.resetAt - Date.now()) / 1000).toString() } }
      );
    }
    let body: any = {};
    const contentType = request.headers.get('content-type') || '';
    
    if (contentType.includes('application/json')) {
      body = await request.json();
    } else {
      const formData = await request.formData();
      body = {
        name: formData.get('name'),
        email: formData.get('email'),
        password: formData.get('password'),
      };
    }

    const parsed = registerSchema.safeParse(body);
    if (!parsed.success) {
      const errors = parsed.error.flatten().fieldErrors;
      const firstError = Object.values(errors)[0]?.[0] || 'Invalid input';
      return NextResponse.json({ error: firstError, details: errors }, { status: 400 });
    }

    const { name, password } = parsed.data;
    const email = parsed.data.email.toLowerCase().trim();

    // Check if user already exists
    const existing = await db.user.findUnique({
      where: { email },
    }).catch((err) => {
      console.warn('DB check warning:', err?.message);
      return null;
    });

    if (existing) {
      return NextResponse.json(
        { error: 'An account with this email already exists. Please sign in.' },
        { status: 409 }
      );
    }

    // Hash password with Argon2
    const passwordHash = await argon2.hash(password);

    // Create user in database
    const user = await db.user.create({
      data: {
        name,
        email,
        passwordHash,
        role: 'student',
        status: 'active',
      },
    });

    // Verification token (optional, non-blocking)
    try {
      const token = nanoid(48);
      const expires = new Date(Date.now() + 24 * 60 * 60 * 1000);
      await db.verificationToken.create({
        data: {
          identifier: email,
          token,
          expires,
        },
      });
    } catch (e: any) {
      console.warn('Could not generate verification token (non-fatal):', e?.message);
    }

    return NextResponse.json(
      {
        success: true,
        message: 'Account created successfully',
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error('Registration error:', error);
    return NextResponse.json(
      { error: error?.message || 'Failed to create account. Please try again.' },
      { status: 500 }
    );
  }
}
