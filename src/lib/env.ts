import { z } from 'zod';

const emptyToUndefined = (val: unknown) => (typeof val === 'string' && val.trim() === '' ? undefined : val);

const envSchema = z.object({
  DATABASE_URL: z.preprocess(
    emptyToUndefined,
    z.string().default('postgresql://postgres:postgres@localhost:5432/online_academy?schema=public')
  ),
  AUTH_SECRET: z.preprocess(
    emptyToUndefined,
    z.string().min(32).default('development-auth-secret-key-32-characters-minimum')
  ),
  AUTH_GOOGLE_ID: z.preprocess(emptyToUndefined, z.string().optional()),
  AUTH_GOOGLE_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  PAYMENT_PROVIDER: z.preprocess(
    emptyToUndefined,
    z.enum(['melapays', 'chapa', 'telebirr', 'stripe']).default('melapays')
  ),
  MELAPAYS_SECRET_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  MELAPAYS_WEBHOOK_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  NEXT_PUBLIC_MELAPAYS_PUBLISHABLE_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  CHAPA_SECRET_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  CHAPA_WEBHOOK_SECRET: z.preprocess(emptyToUndefined, z.string().optional()),
  R2_ACCOUNT_ID: z.preprocess(emptyToUndefined, z.string().optional()),
  R2_ACCESS_KEY_ID: z.preprocess(emptyToUndefined, z.string().optional()),
  R2_SECRET_ACCESS_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  R2_BUCKET: z.preprocess(emptyToUndefined, z.string().optional()),
  R2_PUBLIC_URL: z.preprocess(emptyToUndefined, z.string().url().optional()),
  RESEND_API_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  EMAIL_FROM: z.preprocess(
    emptyToUndefined,
    z.string().email().default('noreply@academy.com')
  ),
  INNGEST_EVENT_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  INNGEST_SIGNING_KEY: z.preprocess(emptyToUndefined, z.string().optional()),
  SENTRY_DSN: z.preprocess(emptyToUndefined, z.string().url().optional()),
  APP_URL: z.preprocess(
    emptyToUndefined,
    z.string().url().default('http://localhost:3000')
  ),
  VIDEO_PROVIDER_DEFAULT: z.preprocess(
    emptyToUndefined,
    z.enum(['youtube', 'bunny', 'mux']).default('youtube')
  ),
  NEXT_PUBLIC_APP_NAME: z.preprocess(
    emptyToUndefined,
    z.string().default('The Academy')
  ),
  NEXT_PUBLIC_APP_URL: z.preprocess(
    emptyToUndefined,
    z.string().url().default('http://localhost:3000')
  ),
});

export const env = envSchema.parse(process.env);
