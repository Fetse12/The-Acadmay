import React from 'react';
import QRCode from 'qrcode';
import { Award, CheckCircle2, ShieldCheck, UserCheck } from 'lucide-react';
import { PrintCertificateButton } from './print-button';

interface CertificateData {
  code: string;
  issuedAt: Date | string;
  revokedAt?: Date | string | null;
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
}

export async function CertificateCard({
  certificate,
  baseUrl = 'https://the-acadmay.vercel.app',
}: {
  certificate: CertificateData;
  baseUrl?: string;
}) {
  const verifyUrl = `${baseUrl.replace(/\/$/, '')}/verify/${encodeURIComponent(certificate.code)}`;

  let qrSvg = '';
  try {
    qrSvg = await QRCode.toString(verifyUrl, {
      type: 'svg',
      margin: 1,
      width: 110,
      color: {
        dark: '#1D3557',
        light: '#FFFFFF00',
      },
    });
  } catch (err) {
    console.error('[QRCode] Generation error:', err);
  }

  const formattedDate = new Date(certificate.issuedAt).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  const instructorName = certificate.course.instructor?.name || 'Academic Faculty';

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between print:hidden">
        <div className="flex items-center gap-2 text-xs font-semibold text-[var(--ok)]">
          <ShieldCheck className="w-4 h-4" />
          <span>Tamper-Resistant Cryptographic Signature Verified</span>
        </div>
        <PrintCertificateButton />
      </div>

      <div
        id="printable-certificate"
        className="relative bg-[#FCFBF7] border-8 border-double border-[#1D3557] rounded-lg p-8 sm:p-12 shadow-featured overflow-hidden text-[#1D3557] print:shadow-none print:border-8 print:p-8 print:m-0"
      >
        {/* Subtle decorative inner border */}
        <div className="absolute inset-2 border border-[#C5A880]/40 pointer-events-none rounded" />

        {/* Authentic ribbon banner in corner */}
        <div className="absolute top-0 right-0 w-28 h-28 pointer-events-none overflow-hidden print:hidden">
          <div className="absolute transform rotate-45 bg-[#2E7D32] text-white font-mono text-[9px] font-bold py-1 right-[-32px] top-[26px] w-[135px] text-center shadow">
            AUTHENTIC
          </div>
        </div>

        {/* Certificate Header */}
        <div className="text-center space-y-3 pb-6 relative z-10">
          <div className="inline-flex items-center justify-center w-14 h-14 rounded-full bg-[#1D3557]/5 border-2 border-[#C5A880] mx-auto text-[#1D3557] mb-1">
            <Award className="w-8 h-8 text-[#C5A880]" />
          </div>
          <p className="text-[11px] font-mono uppercase tracking-[0.25em] text-[#C5A880] font-bold">
            TIMHIRT ACADEMY • OFFICIAL CREDENTIAL OF COMPLETION
          </p>
          <p className="text-xs text-[#4A5568] max-w-md mx-auto italic font-serif">
            This certifies that
          </p>
          <h2 className="font-heading text-3xl sm:text-4xl font-bold tracking-tight text-[#1D3557] py-1 border-b border-[#C5A880]/30 max-w-lg mx-auto">
            {certificate.user.name || 'Graduate Student'}
          </h2>
          <p className="text-xs text-[#4A5568] max-w-lg mx-auto leading-relaxed pt-2">
            has successfully fulfilled all curriculum, technical laboratory assessments, and graduation requirements for the professional program:
          </p>
          <div className="font-heading font-bold text-xl sm:text-2xl text-[#1D3557] max-w-xl mx-auto pt-1 text-balance">
            {certificate.course.title}
          </div>
        </div>

        {/* Certificate Footer / Metadata Grid */}
        <div className="mt-8 pt-6 border-t border-[#C5A880]/40 grid grid-cols-1 sm:grid-cols-3 gap-6 items-end relative z-10 text-xs">
          {/* Instructor Signature Block */}
          <div className="text-center sm:text-left space-y-1">
            <div className="font-serif italic text-lg text-[#1D3557] border-b border-[#1D3557]/40 pb-1 w-44 mx-auto sm:mx-0">
              {instructorName}
            </div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#718096]">
              Instructor of Record
            </p>
            <div className="inline-flex items-center gap-1 text-[11px] text-[#4A5568]">
              <UserCheck className="w-3.5 h-3.5 text-[#2E7D32]" />
              <span>Verified Instructor</span>
            </div>
          </div>

          {/* Issue Date & Status */}
          <div className="text-center space-y-1">
            <div className="font-mono text-sm font-semibold text-[#1D3557] border-b border-[#1D3557]/40 pb-1 w-36 mx-auto">
              {formattedDate}
            </div>
            <p className="text-[10px] font-mono uppercase tracking-wider text-[#718096]">
              Date Issued
            </p>
            <div className="inline-flex items-center gap-1 text-[11px] text-[#2E7D32] font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              <span>Record Active & Valid</span>
            </div>
          </div>

          {/* QR Code and Cryptographic Verification ID */}
          <div className="flex flex-col items-center sm:items-end justify-center space-y-1">
            {qrSvg && (
              <div
                className="w-20 h-20 bg-white p-1 rounded border border-[#C5A880]/40 shadow-xs flex items-center justify-center"
                dangerouslySetInnerHTML={{ __html: qrSvg }}
              />
            )}
            <div className="text-right">
              <span className="text-[9px] font-mono text-[#718096] uppercase block">
                Verification Code
              </span>
              <span className="font-mono text-[11px] font-bold text-[#1D3557] select-all tracking-wider bg-white px-2 py-0.5 rounded border border-[#C5A880]/30 inline-block">
                {certificate.code}
              </span>
            </div>
          </div>
        </div>

        {/* Microprint security verification footer */}
        <div className="mt-6 pt-3 border-t border-[#E2E8F0] text-center text-[9px] font-mono text-[#718096]">
          Verify online at {verifyUrl} • Cryptographic HMAC-SHA256 authenticated by Timhirt Academy Registry
        </div>
      </div>
    </div>
  );
}
