import { sendEmail } from './infra/resend-mailer';
import { env } from '@/lib/env';

export async function sendVerificationEmail(email: string, name: string, token: string) {
  const url = `${env.APP_URL}/verify-email?token=${token}`;
  await sendEmail(
    email,
    'Verify your email address',
    `<h1>Welcome, ${name}!</h1><p>Click <a href="${url}">here</a> to verify your email address. This link expires in 24 hours.</p>`,
  );
}

export async function sendPasswordResetEmail(email: string, name: string, token: string) {
  const url = `${env.APP_URL}/forgot-password/reset?token=${token}`;
  await sendEmail(
    email,
    'Reset your password',
    `<h1>Hi ${name},</h1><p>Click <a href="${url}">here</a> to reset your password. This link expires in 1 hour.</p><p>If you did not request this, ignore this email.</p>`,
  );
}

export async function sendEnrollmentConfirmationEmail(
  email: string,
  name: string,
  courseTitle: string,
  courseSlug: string,
) {
  const url = `${env.APP_URL}/learn/${courseSlug}`;
  await sendEmail(
    email,
    `You're enrolled: ${courseTitle}`,
    `<h1>Hi ${name}!</h1><p>You are now enrolled in <strong>${courseTitle}</strong>.</p><p><a href="${url}">Start learning now</a></p>`,
  );
}

export async function sendPaymentReceiptEmail(
  email: string,
  name: string,
  courseTitle: string,
  amountFormatted: string,
  txRef: string,
) {
  await sendEmail(
    email,
    `Payment receipt for ${courseTitle}`,
    `<h1>Payment Confirmed</h1><p>Hi ${name},</p><p>Your payment of <strong>${amountFormatted}</strong> for <strong>${courseTitle}</strong> has been confirmed.</p><p>Transaction reference: ${txRef}</p>`,
  );
}

export async function sendCertificateEmail(
  email: string,
  name: string,
  courseTitle: string,
  certificateCode: string,
) {
  const url = `${env.APP_URL}/certificates`;
  await sendEmail(
    email,
    `Your certificate for ${courseTitle}`,
    `<h1>Congratulations, ${name}!</h1><p>You have completed <strong>${courseTitle}</strong>.</p><p>Your certificate code is: <strong>${certificateCode}</strong></p><p><a href="${url}">Download your certificate</a></p>`,
  );
}
