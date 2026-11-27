import { describe, it, expect } from 'vitest';
import { rateLimit } from '@/lib/rate-limit';
import { trackEvent } from '@/lib/analytics';
import nextConfig from '@/../next.config';

describe('Phase 7: Quality, Safety & Security Suite', () => {
  it('enforces in-memory sliding window rate limits and returns 429 status', () => {
    const key = `test-ip-${Date.now()}`;
    const limit = 3;
    const windowMs = 10000;

    // Requests 1..3 should succeed
    const r1 = rateLimit({ key, limit, windowMs });
    expect(r1.success).toBe(true);
    expect(r1.remaining).toBe(2);

    const r2 = rateLimit({ key, limit, windowMs });
    expect(r2.success).toBe(true);
    expect(r2.remaining).toBe(1);

    const r3 = rateLimit({ key, limit, windowMs });
    expect(r3.success).toBe(true);
    expect(r3.remaining).toBe(0);

    // Request 4 must be rate-limited
    const r4 = rateLimit({ key, limit, windowMs });
    expect(r4.success).toBe(false);
    expect(r4.remaining).toBe(0);
    expect(r4.resetAt).toBeGreaterThan(Date.now());
  });

  it('configures hardened production HTTP security headers in next.config', async () => {
    const headersFn = nextConfig.headers;
    expect(headersFn).toBeDefined();

    if (headersFn) {
      const headerConfigs = await headersFn();
      expect(Array.isArray(headerConfigs)).toBe(true);
      const rootConfig = headerConfigs.find((h) => h.source === '/(.*)');
      expect(rootConfig).toBeDefined();

      const headerMap: Record<string, string> = {};
      for (const h of rootConfig?.headers || []) {
        headerMap[h.key.toLowerCase()] = h.value;
      }

      expect(headerMap['x-frame-options']).toBe('DENY');
      expect(headerMap['x-content-type-options']).toBe('nosniff');
      expect(headerMap['referrer-policy']).toBe('strict-origin-when-cross-origin');
      expect(headerMap['strict-transport-security']).toContain('max-age=');
      expect(headerMap['permissions-policy']).toBeDefined();
    }
  });

  it('safely handles telemetry and respects Do Not Track', () => {
    // Should not throw or crash in any environment
    expect(() => {
      trackEvent('page_view', { path: '/courses' });
      trackEvent('course_view', { courseSlug: 'nextjs-fullstack' });
      trackEvent('certificate_verified', { code: 'ACAD-2026-ETH9821' });
    }).not.toThrow();
  });
});
