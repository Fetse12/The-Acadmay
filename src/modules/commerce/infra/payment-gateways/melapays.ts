import { env } from '@/lib/env';

const MELAPAYS_BASE = 'https://melapays.com';

export async function initializeMelapaysPayment(params: {
  amount: number;      // amount in minor units (cents / santim). We convert to major.
  currency: string;    // 'ETB'
  txRef: string;
  callbackUrl: string; // webhook URL – fires when payment completes
  returnUrl: string;   // browser redirect after payment
}) {
  const secretKey = process.env.MELAPAYS_SECRET_KEY;

  // --- Mock / sandbox fallback when no key is configured ---
  if (!secretKey) {
    return {
      checkoutUrl: `${process.env.NEXTAUTH_URL || 'http://localhost:3000'}/mock-checkout?tx_ref=${params.txRef}&gateway=melapays`,
      mock: true,
    };
  }

  const response = await fetch(`${MELAPAYS_BASE}/api/v1/payment/initialize`, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: (params.amount / 100).toString(), // convert santim → birr
      currency: params.currency,
      tx_ref: params.txRef,
      callback_url: params.callbackUrl,
      return_url: params.returnUrl,
      session_expired: 86400, // 24 hours
    }),
  });

  const data = await response.json();

  const isSuccess = data.success === true || data.status === 'success';
  if (!isSuccess) {
    throw new Error(data.message || 'Melapays initialization failed');
  }

  const checkoutUrl: string =
    data.data?.checkout_url || data.data?.payment_url || data.checkout_url || data.payment_url;

  if (!checkoutUrl) {
    throw new Error('Melapays did not return a checkout URL');
  }

  return { checkoutUrl, mock: false };
}

/** Verify an HMAC-SHA256 webhook signature from Melapays */
export async function verifyMelapaysWebhook(
  rawBody: string,
  signature: string | null,
): Promise<boolean> {
  const secret = process.env.MELAPAYS_WEBHOOK_SECRET;
  if (!secret || !signature) return !secret; // allow if no secret configured (dev)

  const encoder = new TextEncoder();
  const keyData = encoder.encode(secret);
  const bodyData = encoder.encode(rawBody);

  const cryptoKey = await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'HMAC', hash: 'SHA-256' },
    false,
    ['sign'],
  );

  const sigBuffer = await crypto.subtle.sign('HMAC', cryptoKey, bodyData);
  const expected = Buffer.from(sigBuffer).toString('hex');

  return expected === signature;
}
