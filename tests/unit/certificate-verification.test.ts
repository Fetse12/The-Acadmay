import { describe, it, expect } from 'vitest';
import {
  generateCertificateSignature,
  verifyCertificateSignature,
} from '@/modules/certification/domain/certificate-crypto';
import { verifyCertificate } from '@/modules/certification/application/verify-certificate';
import { rateLimit } from '@/lib/rate-limit';

describe('Phase 2: Certificate Cryptography & Verification Suite', () => {
  const samplePayload = {
    code: 'ACAD-2026-ETH9821',
    userId: 'user-abebe-123',
    courseId: 'course-fullstack-456',
    issuedAt: new Date('2026-02-14T09:30:00.000Z'),
  };

  it('generates consistent HMAC-SHA256 signature for identical payload', () => {
    const sig1 = generateCertificateSignature(samplePayload);
    const sig2 = generateCertificateSignature({
      ...samplePayload,
      code: '  acad-2026-eth9821  ', // case & whitespace normalization
    });

    expect(sig1).toBeDefined();
    expect(sig1.length).toBe(64); // hex sha256
    expect(sig1).toBe(sig2);
  });

  it('validates authentic signature successfully', () => {
    const signature = generateCertificateSignature(samplePayload);
    const isValid = verifyCertificateSignature(samplePayload, signature);
    expect(isValid).toBe(true);
  });

  it('detects tampering when verification code is altered', () => {
    const signature = generateCertificateSignature(samplePayload);
    const alteredPayload = { ...samplePayload, code: 'ACAD-2026-FORGED' };
    const isValid = verifyCertificateSignature(alteredPayload, signature);
    expect(isValid).toBe(false);
  });

  it('detects tampering when student userId is altered', () => {
    const signature = generateCertificateSignature(samplePayload);
    const alteredPayload = { ...samplePayload, userId: 'user-impostor-999' };
    const isValid = verifyCertificateSignature(alteredPayload, signature);
    expect(isValid).toBe(false);
  });

  it('detects tampering when courseId is altered', () => {
    const signature = generateCertificateSignature(samplePayload);
    const alteredPayload = { ...samplePayload, courseId: 'course-different-000' };
    const isValid = verifyCertificateSignature(alteredPayload, signature);
    expect(isValid).toBe(false);
  });

  it('detects tampering when timestamp is altered', () => {
    const signature = generateCertificateSignature(samplePayload);
    const alteredPayload = {
      ...samplePayload,
      issuedAt: new Date('2026-03-01T00:00:00.000Z'),
    };
    const isValid = verifyCertificateSignature(alteredPayload, signature);
    expect(isValid).toBe(false);
  });

  it('rejects null, undefined, or corrupted signature strings', () => {
    expect(verifyCertificateSignature(samplePayload, null)).toBe(false);
    expect(verifyCertificateSignature(samplePayload, undefined)).toBe(false);
    expect(verifyCertificateSignature(samplePayload, '')).toBe(false);
    expect(verifyCertificateSignature(samplePayload, 'not-a-valid-hex-signature')).toBe(false);
    expect(verifyCertificateSignature(samplePayload, 'deadbeef')).toBe(false);
  });

  it('enforces rate limiting on rapid requests', () => {
    const key = `test-rate-limit-${Date.now()}`;
    const limit = 3;
    const windowMs = 5000;

    const r1 = rateLimit({ key, limit, windowMs });
    expect(r1.success).toBe(true);
    expect(r1.remaining).toBe(2);

    const r2 = rateLimit({ key, limit, windowMs });
    expect(r2.success).toBe(true);
    expect(r2.remaining).toBe(1);

    const r3 = rateLimit({ key, limit, windowMs });
    expect(r3.success).toBe(true);
    expect(r3.remaining).toBe(0);

    const r4 = rateLimit({ key, limit, windowMs });
    expect(r4.success).toBe(false);
    expect(r4.remaining).toBe(0);
  });

  it('verifies seeded authentic certificate from live database with signature check', async () => {
    const result = await verifyCertificate('ACAD-2026-ETH9821');
    expect(result.valid).toBe(true);
    expect(result.status).toBe('valid');
    expect(result.certificate).toBeDefined();
    expect(result.certificate?.user.name).toBe('Abebe Bekele');
    expect(result.certificate?.course.title).toContain('Full-Stack Web Development');
    expect(result.certificate?.course.instructor.name).toBe('Sara Tadesse');
    expect(result.certificate?.signature).toBeDefined();

    // Confirm privacy safety: no sensitive fields exposed
    const certRecord = result.certificate as Record<string, unknown>;
    expect(certRecord.email).toBeUndefined();
    expect(certRecord.userId).toBeUndefined();
    expect(certRecord.password).toBeUndefined();
    expect(certRecord.passwordHash).toBeUndefined();
  }, 20000);

  it('correctly reports revoked status for revoked certificate', async () => {
    const result = await verifyCertificate('ACAD-2026-REVOKED1');
    expect(result.valid).toBe(false);
    expect(result.status).toBe('revoked');
    expect(result.certificate).toBeDefined();
    expect(result.certificate?.revokedAt).toBeDefined();
  }, 20000);

  it('returns not_found status for non-existent certificate code', async () => {
    const result = await verifyCertificate('ACAD-NON-EXISTENT-CODE');
    expect(result.valid).toBe(false);
    expect(result.status).toBe('not_found');
    expect(result.certificate).toBeNull();
  }, 20000);
});
