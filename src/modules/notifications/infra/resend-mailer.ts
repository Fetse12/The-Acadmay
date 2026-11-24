import { Resend } from 'resend';
import { env } from '@/lib/env';
import { logger } from '@/lib/logger';

const resend = env.RESEND_API_KEY ? new Resend(env.RESEND_API_KEY) : null;

export async function sendEmail(to: string, subject: string, html: string): Promise<void> {
  if (!resend) {
    logger.warn('Resend not configured, logging email', { to, subject });
    console.log(`EMAIL TO: ${to}\nSUBJECT: ${subject}\n${html}`);
    return;
  }

  const { error } = await resend.emails.send({
    from: env.EMAIL_FROM,
    to,
    subject,
    html,
  });

  if (error) {
    logger.error('Failed to send email', { to, subject });
    throw new Error(`Email send failed: ${error.message}`);
  }
}
