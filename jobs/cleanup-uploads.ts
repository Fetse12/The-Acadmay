import { inngest } from './inngest-client';

export const cleanupUploadsJob = inngest.createFunction(
  { id: 'cleanup-uploads', name: 'Cleanup Orphaned Uploads' },
  { cron: '0 3 * * *' }, // 3am daily
  async () => {
    // In production, compare S3/R2 storage against db attachments and delete unreferenced files
    return { cleaned: 0 };
  },
);
