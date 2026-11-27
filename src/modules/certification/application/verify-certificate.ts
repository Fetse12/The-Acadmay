'use server';

import { db } from '@/lib/db';
import {
  verifyCertificateSignature,
} from '../domain/certificate-crypto';

export interface VerifiedCertificateResult {
  valid: boolean;
  status: 'valid' | 'revoked' | 'not_found' | 'invalid_signature';
  certificate: {
    code: string;
    issuedAt: Date;
    revokedAt?: Date | null;
    signature?: string | null;
    user: {
      name: string | null;
    };
    course: {
      title: string;
      instructor: {
        name: string | null;
      };
    };
  } | null;
  message?: string;
}

export async function verifyCertificate(code: string): Promise<VerifiedCertificateResult> {
  const normalizedCode = code?.trim().toUpperCase();
  if (!normalizedCode) {
    return { valid: false, status: 'not_found', certificate: null };
  }

  try {
    const cert = await db.certificate.findUnique({
      where: { code: normalizedCode },
      include: {
        user: { select: { id: true, name: true } },
        course: {
          select: {
            id: true,
            title: true,
            instructor: { select: { id: true, name: true } },
          },
        },
      },
    });

    if (!cert) {
      return { valid: false, status: 'not_found', certificate: null };
    }

    // Verify cryptographic tamper resistance
    const isSignatureValid = verifyCertificateSignature(
      {
        code: cert.code,
        userId: cert.userId,
        courseId: cert.courseId,
        issuedAt: cert.issuedAt,
      },
      cert.signature
    );

    // If signature is present and invalid, flag as tampered
    if (cert.signature && !isSignatureValid) {
      return {
        valid: false,
        status: 'invalid_signature',
        certificate: null,
        message: 'Cryptographic signature mismatch: record appears tampered or invalid.',
      };
    }

    const privacySafeCert = {
      code: cert.code,
      issuedAt: cert.issuedAt,
      revokedAt: cert.revokedAt,
      signature: cert.signature,
      user: {
        name: cert.user?.name || 'Graduate Student',
      },
      course: {
        title: cert.course?.title || 'Academic Coursework',
        instructor: {
          name: cert.course?.instructor?.name || 'Faculty Member',
        },
      },
    };

    if (cert.revokedAt) {
      return {
        valid: false,
        status: 'revoked',
        certificate: privacySafeCert,
        message: 'This credential was officially revoked by an administrator.',
      };
    }

    return {
      valid: true,
      status: 'valid',
      certificate: privacySafeCert,
    };
  } catch (error) {
    console.error('[verifyCertificate] Error looking up certificate:', error);
    return { valid: false, status: 'not_found', certificate: null };
  }
}
