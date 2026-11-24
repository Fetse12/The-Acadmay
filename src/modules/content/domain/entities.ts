import type { Module, Lesson, Attachment } from '@prisma/client';

export type ModuleEntity = Module;
export type LessonEntity = Lesson;
export type AttachmentEntity = Attachment;

export interface PlaybackInfo {
  provider: 'youtube' | 'bunny' | 'mux';
  url: string;
  durationSeconds?: number | null;
  thumbnailUrl?: string | null;
}
