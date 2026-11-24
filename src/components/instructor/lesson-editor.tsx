'use client';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Video, FileText, HelpCircle, File, Eye } from 'lucide-react';

export interface LessonData {
  id?: string;
  title: string;
  type: 'video' | 'text' | 'quiz' | 'file';
  position: number;
  isPreview?: boolean;
  videoRef?: string;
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
  const [content, setContent] = useState(lesson.content || '');
  const [isPreview, setIsPreview] = useState(!!lesson.isPreview);
  const [durationMinutes, setDurationMinutes] = useState(
    lesson.durationSeconds ? Math.round(lesson.durationSeconds / 60) : 0
  );

  const handleSave = () => {
    onSave({
      ...lesson,
      title: title.trim() || 'Untitled Lesson',
      type,
      videoRef: type === 'video' ? videoRef.trim() : undefined,
      content: type === 'text' ? content : undefined,
      isPreview,
      durationSeconds: durationMinutes > 0 ? durationMinutes * 60 : undefined,
    });
  };

  return (
    <div className="bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[8px] p-5 space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-default)]">
        <h4 className="font-serif font-semibold text-sm text-[var(--text-primary)]">
          Configure Lesson Unit
        </h4>
        <span className="text-[10px] font-mono uppercase px-2 py-0.5 rounded bg-[var(--bg-surface)] border border-[var(--border-default)] text-[var(--text-secondary)]">
          {type}
        </span>
      </div>

      <div>
        <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">Lesson Title</label>
        <Input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="e.g. Introduction to Asynchronous Programming"
          className="bg-[var(--bg-surface)] text-sm"
        />
      </div>

      {/* Lesson Type Selector */}
      <div>
        <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1.5">Lesson Type</label>
        <div className="grid grid-cols-4 gap-2">
          {[
            { id: 'video', label: 'Video', icon: Video },
            { id: 'text', label: 'Article / Text', icon: FileText },
            { id: 'quiz', label: 'Quiz', icon: HelpCircle },
            { id: 'file', label: 'Resource', icon: File },
          ].map((t) => {
            const Icon = t.icon;
            const isSelected = type === t.id;
            return (
              <button
                key={t.id}
                type="button"
                onClick={() => setType(t.id as LessonData['type'])}
                className={`flex flex-col items-center justify-center p-2.5 rounded-[6px] border text-xs transition-colors ${
                  isSelected
                    ? 'border-[var(--accent-primary)] bg-[var(--bg-surface)] text-[var(--accent-primary)] font-medium shadow-sm'
                    : 'border-[var(--border-default)] bg-[var(--bg-surface)] text-[var(--text-secondary)] hover:border-[var(--text-secondary)]'
                }`}
              >
                <Icon className="w-4 h-4 mb-1" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Conditional Fields based on Type */}
      {type === 'video' && (
        <div className="space-y-3 pt-2">
          <div>
            <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
              YouTube Embed URL or Video ID
            </label>
            <Input
              value={videoRef}
              onChange={(e) => setVideoRef(e.target.value)}
              placeholder="e.g. dQw4w9WgXcQ or https://www.youtube.com/watch?v=..."
              className="bg-[var(--bg-surface)] font-mono text-xs"
            />
          </div>
          <div>
            <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
              Estimated Duration (minutes)
            </label>
            <Input
              type="number"
              min="0"
              value={durationMinutes || ''}
              onChange={(e) => setDurationMinutes(Number(e.target.value))}
              placeholder="15"
              className="bg-[var(--bg-surface)] font-mono text-xs w-32"
            />
          </div>
        </div>
      )}

      {type === 'text' && (
        <div className="space-y-2 pt-2">
          <label className="block text-xs font-mono text-[var(--text-secondary)]">
            Lesson Markdown / Notes Content
          </label>
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            rows={8}
            placeholder="# Lesson Overview&#10;&#10;Explain core concepts here..."
            className="w-full bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[6px] p-3 text-sm text-[var(--text-primary)] font-mono focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
          />
        </div>
      )}

      {type === 'quiz' && (
        <div className="p-3 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[6px] text-xs text-[var(--text-secondary)] space-y-2">
          <p>
            This unit is marked as an assessment quiz. After saving the outline, you can configure questions, passing scores, and answer options via the Quiz Builder tab.
          </p>
          {lesson.id && (
            <a
              href={`/instructor/courses/${courseId}/lessons/${lesson.id}/quiz`}
              className="inline-block text-[var(--accent-primary)] font-mono font-medium hover:underline"
            >
              Open Companion Quiz Studio →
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
          className="rounded border-[var(--border-default)] text-[var(--accent-primary)] focus:ring-[var(--accent-primary)]"
        />
        <label
          htmlFor={`preview-${lesson.position}`}
          className="text-xs text-[var(--text-primary)] font-medium flex items-center gap-1.5 cursor-pointer"
        >
          <Eye className="w-3.5 h-3.5 text-[var(--text-secondary)]" />
          Allow free visitor preview (no enrollment required)
        </label>
      </div>

      {/* Action Buttons */}
      <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-default)]">
        <Button variant="outline" size="sm" onClick={onCancel} className="text-xs">
          Cancel
        </Button>
        <Button size="sm" onClick={handleSave} className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs">
          Apply Changes
        </Button>
      </div>
    </div>
  );
}
