import { inngest } from './inngest-client';
import { issueCertificate } from '@/modules/certification';

export const generateCertificateJob = inngest.createFunction(
  { id: 'generate-certificate', name: 'Generate Certificate' },
  { event: 'certificate/generate' },
  async ({ event }) => {
    const { userId, courseId } = event.data as { userId: string; courseId: string };
    const result = await issueCertificate(userId, courseId);
    return result;
  },
);
