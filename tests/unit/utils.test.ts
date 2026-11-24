import { describe, it, expect } from 'vitest';
import { slugify, formatMoney, generateVerificationCode } from '@/lib/utils';

describe('Shared Utilities', () => {
  it('slugifies titles correctly', () => {
    expect(slugify('Hello World 101!')).toBe('hello-world-101');
    expect(slugify('Next.js & TypeScript Bootcamp')).toBe('nextjs-typescript-bootcamp');
  });

  it('formats ETB currency properly', () => {
    const formatted = formatMoney(50000, 'ETB');
    expect(formatted).toContain('500');
  });

  it('generates formatted verification code', () => {
    const code = generateVerificationCode();
    expect(code).toMatch(/^[A-Z0-9]{4}-[A-Z0-9]{4}-[A-Z0-9]{4}$/);
  });
});
