import crypto from 'crypto';

export function getSigningSecret(): string {
  return (
    process.env.CERTIFICATE_SECRET ||
    process.env.AUTH_SECRET ||
    process.env.NEXTAUTH_SECRET ||
    'development-auth-secret-key-32-characters-minimum'
  );
}

export interface CertificateSignaturePayload {
  code: string;
  userId: string;
  courseId: string;
  issuedAt: Date | string;
}

export function buildCanonicalCertificateData(payload: CertificateSignaturePayload): string {
  const normalizedCode = payload.code.trim().toUpperCase();
  const isoDate = new Date(payload.issuedAt).toISOString();
  return `${normalizedCode}:${payload.userId}:${payload.courseId}:${isoDate}`;
}

export function generateCertificateSignature(payload: CertificateSignaturePayload): string {
  const canonical = buildCanonicalCertificateData(payload);
  return crypto.createHmac('sha256', getSigningSecret()).update(canonical).digest('hex');
}

export function verifyCertificateSignature(
  payload: CertificateSignaturePayload,
  signature: string | null | undefined
): boolean {
  if (!signature) return false;
  try {
    const expected = generateCertificateSignature(payload);
    const expectedBuf = Buffer.from(expected, 'hex');
    const actualBuf = Buffer.from(signature, 'hex');

    if (expectedBuf.length !== actualBuf.length) {
      return false;
    }

    return crypto.timingSafeEqual(expectedBuf, actualBuf);
  } catch {
    return false;
  }
}
