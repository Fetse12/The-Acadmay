'use client';
import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Video,
  FileText,
  HelpCircle,
  File,
  Eye,
  UploadCloud,
  CheckCircle2,
  AlertCircle,
  Film,
  Link2,
} from 'lucide-react';

export interface LessonData {
  id?: string;
  title: string;
  type: 'video' | 'text' | 'quiz' | 'file';
  position: number;
  isPreview?: boolean;
  videoRef?: string;
  videoProvider?: string;
  content?: string;
  durationSeconds?: number;
}

interface LessonEditorProps {
  lesson: LessonData;
  courseId: string;
  onSave: (updated: LessonData) => void;
  onCancel: () => void;
}

export function LessonEditor({ lesson, courseId, onSave, onCancel }: LessonEditorProps) {
  const [title, setTitle] = useState(lesson.title);
  const [type, setType] = useState<LessonData['type']>(lesson.type);
  const [videoRef, setVideoRef] = useState(lesson.videoRef || '');
  const [videoProvider, setVideoProvider] = useState(lesson.videoProvider || 'youtube');
  const [content, setContent] = useState(lesson.content || '');
  const [isPreview, setIsPreview] = useState(!!lesson.isPreview);
  const [durationMinutes, setDurationMinutes] = useState(
    lesson.durationSeconds ? Math.round(lesson.durationSeconds / 60) : 0
  );

  // Video Upload State
  const [videoMode, setVideoMode] = useState<'upload' | 'link'>(
    lesson.videoRef && (lesson.videoRef.startsWith('/uploads') || lesson.videoRef.endsWith('.mp4'))
      ? 'upload'
      : 'link'
  );
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState<number | null>(null);
  const [uploadSuccess, setUploadSuccess] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle direct file upload
  const handleFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadProgress(20);
    setUploadError(null);
    setUploadSuccess(null);

    try {
      const formData = new FormData();
      formData.append('file', file);

      // Simulate step progress for user feedback
      const progressInterval = setInterval(() => {
        setUploadProgress((prev) => (prev && prev < 90 ? prev + 15 : prev));
      }, 300);

      const res = await fetch('/api/uploads/video', {
        method: 'POST',
        body: formData,
      });

      clearInterval(progressInterval);

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to upload video file');
      }

      const data = await res.json();
      setUploadProgress(100);
      setVideoRef(data.url);
      setVideoProvider('local');
      setUploadSuccess(`Uploaded ${file.name} successfully!`);

      // Attempt to calculate duration using an offscreen video element
      const tempVideo = document.createElement('video');
      tempVideo.src = data.url;
      tempVideo.onloadedmetadata = () => {
        if (tempVideo.duration && !durationMinutes) {
          setDurationMinutes(Math.max(1, Math.round(tempVideo.duration / 60)));
        }
      };
    } catch (err: any) {
      setUploadError(err.message || 'Error uploading video');
    } finally {
      setIsUploading(false);
    }
  };

  const handleSave = () => {
    onSave({
      ...lesson,
      title: title.trim() || 'Untitled Lesson',
      type,
      videoRef: type === 'video' ? videoRef.trim() : undefined,
      videoProvider: type === 'video' ? videoProvider : undefined,
      content: type === 'text' ? content : undefined,
      isPreview,
      durationSeconds: durationMinutes > 0 ? durationMinutes * 60 : undefined,
    });
  };

  // Determine preview embed / video player source
  const isDirectVideo =
    videoRef && (videoRef.startsWith('/') || videoRef.endsWith('.mp4') || videoRef.endsWith('.webm'));
  const isYouTube =
    videoRef && (videoRef.includes('youtube.com') || videoRef.includes('youtu.be') || (!videoRef.includes('/') && videoRef.length === 11));

  let youtubeId = videoRef;
  if (videoRef.includes('v=')) {
    youtubeId = videoRef.split('v=')[1]?.split('&')[0] || videoRef;
  } else if (videoRef.includes('youtu.be/')) {
    youtubeId = videoRef.split('youtu.be/')[1]?.split('?')[0] || videoRef;
  }

  return (
    <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-6 space-y-5 shadow-sm font-body">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--line)]">
        <h4 className="font-heading font-bold text-base text-[var(--brand)]">
          Configure Lesson Unit
        </h4>
        <span className="text-[11px] font-mono font-bold uppercase px-2.5 py-1 rounded bg-[var(--sand)] text-[var(--brand)] border border-[var(--sand-2)]">
          {type}
        </span>
      </div>

      <div>
        <label className="block text-xs font-semibold text-[var(--brand)] mb-1.5">Lesson Title</label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. 01: Architecture Overview & App Router"
          className="bg-[var(--bg)] text-sm border-[var(--line)] focus:ring-[var(--brand)]"
        />
      </div>

      {/* Lesson Type Selector */}
      <div>
        <label className="block text-xs font-semibold text-[var(--brand)] mb-2">Lesson Format</label>
        <div className="grid grid-cols-4 gap-2.5">
          {[
            { id: 'video', label: 'Video Lesson', icon: Video },
            { id: 'text', label: 'Article / Notes', icon: FileText },
            { id: 'quiz', label: 'Self-Test Quiz', icon: HelpCircle },
            { id: 'file', label: 'Resource File', icon: File },
          ].map((t) => {
            const Icon = t.icon;
            const isSelected = type === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id as LessonData['type'])}
                className={`flex flex-col items-center justify-center p-3 rounded-[6px] border text-xs transition-all ${
                  isSelected
                    ? 'border-[var(--brand)] bg-[var(--sand)] text-[var(--brand)] font-bold shadow-sm'
                    : 'border-[var(--line)] bg-[var(--bg)] text-[var(--mut)] hover:border-[var(--slate)]'
                }`}
              >
                <Icon className="w-4 h-4 mb-1.5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Video Upload & Connection Studio */}
      {type === 'video' && (
        <div className="space-y-4 pt-1">
          <div className="bg-[var(--sand)] border border-[var(--sand-2)] rounded-[8px] p-4 space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[var(--brand)] uppercase tracking-wider">
                Video Media Source
              </span>
              <div className="inline-flex rounded-[4px] border border-[var(--sand-2)] bg-[var(--bg)] p-0.5 text-xs">
                <button
                  type="button"
                  onClick={() => setVideoMode('upload')}
                  className={`px-3 py-1 rounded-[3px] font-semibold transition-colors flex items-center gap-1.5 ${
                    videoMode === 'upload'
                      ? 'bg-[var(--brand)] text-white shadow-xs'
                      : 'text-[var(--mut)] hover:text-[var(--brand)]'
                  }`}
                >
                  <UploadCloud className="w-3.5 h-3.5" /> Upload File
                </button>
                <button
                  type="button"
                  onClick={() => setVideoMode('link')}
                  className={`px-3 py-1 rounded-[3px] font-semibold transition-colors flex items-center gap-1.5 ${
                    videoMode === 'link'
                      ? 'bg-[var(--brand)] text-white shadow-xs'
                      : 'text-[var(--mut)] hover:text-[var(--brand)]'
                  }`}
                >
                  <Link2 className="w-3.5 h-3.5" /> External URL / Embed
                </button>
              </div>
            </div>

            {/* Mode 1: Direct Video Upload */}
            {videoMode === 'upload' && (
              <div className="space-y-3">
                <input
                  type="file"
                  ref={fileInputRef}
                  onChange={handleFileSelect}
                  accept="video/mp4,video/webm,video/quicktime,video/m4v"
                  className="hidden"
                />

                <div
                  onClick={() => fileInputRef.current?.click()}
                  className="border-2 border-dashed border-[var(--brand)]/30 hover:border-[var(--brand)] bg-[var(--bg)] rounded-[8px] p-6 text-center cursor-pointer transition-colors space-y-2 group"
                >
                  <div className="w-10 h-10 rounded-full bg-[var(--sand)] text-[var(--brand)] flex items-center justify-center mx-auto group-hover:scale-110 transition-transform">
                    <UploadCloud className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="text-xs font-bold text-[var(--brand)] block">
                      Click to choose video file (MP4, WebM, MOV)
                    </span>
                    <span className="text-[11px] text-[var(--mut)] block mt-0.5">
                      For local dev up to 4.5 MB. On Vercel production, use External URL / Embed (YouTube Unlisted or Bunny Stream).
                    </span>
                  </div>
                </div>

                {isUploading && (
                  <div className="space-y-1.5 pt-1">
                    <div className="flex justify-between text-xs font-semibold text-[var(--brand)]">
                      <span>Uploading video...</span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-1.5 w-full bg-[var(--sand-2)] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-[var(--brand)] transition-all duration-300"
                        style={{ width: `${uploadProgress}%` }}
                      />
                    </div>
                  </div>
                )}

                {uploadSuccess && (
                  <div className="flex items-center gap-2 p-2.5 rounded bg-[var(--ok-50)] text-[var(--ok)] text-xs font-medium border border-[var(--ok)]/20">
                    <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
                    <span>{uploadSuccess}</span>
                  </div>
                )}

                {uploadError && (
                  <div className="flex items-center gap-2 p-2.5 rounded bg-[var(--bad-50)] text-[var(--bad)] text-xs font-medium border border-[var(--bad)]/20">
                    <AlertCircle className="w-4 h-4 flex-shrink-0" />
                    <span>{uploadError}</span>
                  </div>
                )}
              </div>
            )}

            {/* Mode 2: External Video Link / Embed */}
            {videoMode === 'link' && (
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-[var(--brand)]">
                  Video URL, YouTube Link, or BunnyCDN Stream
                </label>
                <Input
                  value={videoRef}
                  onChange={(e) => {
                    setVideoRef(e.target.value);
                    if (e.target.value.includes('bunny') || e.target.value.includes('mediadelivery')) {
                      setVideoProvider('bunny');
                    } else if (e.target.value.includes('youtube') || e.target.value.includes('youtu.be')) {
                      setVideoProvider('youtube');
                    } else if (e.target.value.startsWith('http') || e.target.value.startsWith('/')) {
                      setVideoProvider('local');
                    }
                  }}
                  placeholder="https://www.youtube.com/watch?v=... or direct MP4 URL"
                  className="bg-[var(--bg)] font-mono text-xs border-[var(--line)]"
                />
                <span className="text-[11px] text-[var(--mut)] block">
                  Accepts YouTube links, Bunny.net embed URLs, Cloudflare Stream, or direct video file links.
                </span>
              </div>
            )}

            {/* Duration Input */}
            <div className="pt-2 border-t border-[var(--sand-2)] flex items-center justify-between">
              <div>
                <label className="block text-xs font-semibold text-[var(--brand)]">
                  Lesson Duration (minutes)
                </label>
                <span className="text-[11px] text-[var(--mut)]">
                  Displayed on the course syllabus and student player playlist.
                </span>
              </div>
              <Input
                type="number"
                min="1"
                value={durationMinutes || ''}
                onChange={(e) => setDurationMinutes(Number(e.target.value))}
                placeholder="15"
                className="bg-[var(--bg)] font-mono text-xs w-28 text-center"
              />
            </div>
          </div>

          {/* Live Video Preview in Editor */}
          {videoRef && (
            <div className="space-y-2 pt-2">
              <span className="text-xs font-bold text-[var(--brand)] flex items-center gap-1.5">
                <Film className="w-3.5 h-3.5" /> Live In-Editor Player Preview
              </span>
              <div className="aspect-video w-full rounded-[6px] overflow-hidden bg-black border border-[var(--line)] shadow-inner">
                {isDirectVideo ? (
                  <video src={videoRef} controls className="w-full h-full object-contain" />
                ) : isYouTube ? (
                  <iframe
                    src={`https://www.youtube-nocookie.com/embed/${youtubeId}?rel=0&modestbranding=1`}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                ) : (
                  <iframe src={videoRef} className="w-full h-full" allowFullScreen />
                )}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Markdown / Text Content */}
      {type === 'text' && (
        <div className="space-y-2 pt-1">
          <label className="block text-xs font-semibold text-[var(--brand)]">
            Lesson Technical Guide & Markdown Notes
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
            placeholder="# Lesson Overview&#10;&#10;Explain technical concepts, architectural diagrams, and code snippets here..."
            className="w-full bg-[var(--bg)] border border-[var(--line)] rounded-[6px] p-3 text-sm text-[var(--ink)] font-mono focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
          />
        </div>
      )}

      {/* Quiz Notification */}
      {type === 'quiz' && (
        <div className="p-4 bg-[var(--sand)] border border-[var(--sand-2)] rounded-[6px] text-xs text-[var(--ink)] space-y-2">
          <p className="font-semibold text-[var(--brand)]">
            Interactive Assessment Quiz
          </p>
          <p className="text-[var(--mut)] leading-relaxed">
            Configure passing scores, active-recall multiple choice questions, and grading criteria via the Companion Quiz Studio.
          </p>
          {lesson.id && (
            <a
              href={`/instructor/courses/${courseId}/lessons/${lesson.id}/quiz`}
              className="inline-block text-[var(--brand)] font-bold hover:underline pt-1"
            >
              Open Companion Quiz Studio &rarr;
            </a>
          )}
        </div>
      )}

      {/* Free Preview Toggle */}
      <div className="flex items-center gap-2 pt-2">
        <input
          type="checkbox"
          id={`preview-${lesson.position}`}
          checked={isPreview}
          onChange={(e) => setIsPreview(e.target.checked)}
          className="rounded border-[var(--line)] text-[var(--brand)] focus:ring-[var(--brand)]"
        />
        <label
          htmlFor={`preview-${lesson.position}`}
          className="text-xs text-[var(--ink)] font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-[var(--slate)]" />
          Allow free visitor preview (sample lesson accessible without enrollment)
        </label>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-2.5 pt-4 border-t border-[var(--line)]">
        <Button variant="outline" size="sm" onClick={onCancel} className="text-xs border-[var(--line)]">
          Cancel
        </Button>
        <Button size="sm" onClick={handleSave} className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-4">
          Save Lesson Unit
        </Button>
      </div>
    </div>
  );
}
