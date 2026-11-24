import { env } from '@/lib/env';

export async function initializeChapaPayment(params: {
  amount: number;
  currency: string;
  email: string;
  firstName: string;
  lastName: string;
  txRef: string;
  callbackUrl: string;
  returnUrl: string;
}) {
  const secretKey = env.CHAPA_SECRET_KEY;
  if (!secretKey) {
    return {
      checkoutUrl: `${env.APP_URL}/mock-checkout?tx_ref=${params.txRef}`,
      mock: true,
    };
  }

  const response = await fetch('https://api.chapa.co/v1/transaction/initialize', {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${secretKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      amount: (params.amount / 100).toString(),
      currency: params.currency,
      email: params.email,
      first_name: params.firstName,
      last_name: params.lastName,
      tx_ref: params.txRef,
      callback_url: params.callbackUrl,
      return_url: params.returnUrl,
    }),
  });

  const data = await response.json();
  if (data.status !== 'success') {
    throw new Error(data.message || 'Chapa initialization failed');
  }

  return {
    checkoutUrl: data.data.checkout_url as string,
    mock: false,
  };
}
