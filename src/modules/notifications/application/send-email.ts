import { sendEmail } from '../infra/resend-mailer';

export async function sendEmailNotification(to: string, subject: string, html: string) {
  return sendEmail(to, subject, html);
}
