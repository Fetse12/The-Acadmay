import { inngest } from './inngest-client';
import { sendEmail } from '@/modules/notifications/infra/resend-mailer';

export const sendEmailJob = inngest.createFunction(
  { id: 'send-email', name: 'Send Email' },
  { event: 'email/send' },
  async ({ event }) => {
    const { to, subject, html } = event.data as { to: string; subject: string; html: string };
    await sendEmail(to, subject, html);
    return { sent: true };
  },
);
