import React from 'react';
import Link from 'next/link';
import { TeacherTick } from './TeacherTick';
import { Lock } from 'lucide-react';

export interface LessonItem {
  id: string;
  title: string;
  type: string;
  durationMinutes?: number;
  completed?: boolean;
  locked?: boolean;
}

export interface ModuleItem {
  id: string;
  title: string;
  lessons: LessonItem[];
}

interface MarginRailProps {
  courseTitle: string;
  courseSlug: string;
  currentLessonId: string;
  modules: ModuleItem[];
  completedCount: number;
  totalCount: number;
}

export function MarginRail({
  courseTitle,
  courseSlug,
  currentLessonId,
  modules,
  completedCount,
  totalCount,
}: MarginRailProps) {
  const progressPercent = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

  return (
    <nav className="relative pl-5 py-4 font-body text-left">
      {/* Notebook margin line: thin vertical --pen red line down the left edge */}
      <div
        className="absolute left-1 top-0 bottom-0 w-[1.5px] bg-[var(--pen)] opacity-75"
        aria-hidden="true"
      />

      {/* Course Title & Progress Bar (ruled line filling with ink) */}
      <div className="mb-6 space-y-2 pr-4">
        <Link
          href={`/courses/${courseSlug}`}
          className="font-heading text-base font-normal text-[var(--ink)] hover:underline block leading-snug"
        >
          {courseTitle}
        </Link>

        <div className="space-y-1">
          <div className="text-xs text-[var(--text-muted)]">
            {progressPercent}% done: {completedCount} of {totalCount} lessons
          </div>
          {/* Ruled line progress (flat line, no rounded pill) */}
          <div className="w-full h-[2px] bg-[var(--rule)]">
            <div
              className="h-full bg-[var(--ink)] transition-all duration-300"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>

      {/* Modules and Outline list */}
      <div className="space-y-6">
        {modules.map((m, mIndex) => (
          <div key={m.id} className="space-y-2">
            <div className="text-xs font-semibold uppercase tracking-wider text-[var(--text-muted)]">
              Module {mIndex + 1}: {m.title}
            </div>

            <div className="space-y-1">
              {m.lessons.map((lesson) => {
                const isCurrent = lesson.id === currentLessonId;

                return (
                  <div key={lesson.id}>
                    {lesson.locked ? (
                      <div className="flex items-center justify-between py-1.5 px-2 text-xs text-[var(--text-muted)] opacity-60 cursor-not-allowed">
                        <div className="flex items-center gap-2 truncate">
                          <Lock className="w-3.5 h-3.5 flex-shrink-0" />
                          <span className="truncate">{lesson.title}</span>
                        </div>
                        {lesson.durationMinutes && <span>{lesson.durationMinutes} min</span>}
                      </div>
                    ) : (
                      <Link
                        href={`/learn/${courseSlug}/${lesson.id}`}
                        className={`flex items-center justify-between py-1.5 px-2 text-xs transition-colors rounded-[2px] ${
                          isCurrent
                            ? 'bg-[var(--marker)] text-[var(--graphite)] font-semibold'
                            : 'hover:bg-[var(--tint-ink)] text-[var(--graphite)]'
                        }`}
                      >
                        <div className="flex items-center gap-2 truncate">
                          {lesson.completed ? (
                            <TeacherTick size={15} />
                          ) : (
                            <span className="w-3.5 h-3.5 rounded-[2px] border border-[var(--rule-strong)] inline-block flex-shrink-0" />
                          )}
                          <span className="truncate">{lesson.title}</span>
                        </div>
                        {lesson.durationMinutes && (
                          <span className="text-[11px] text-[var(--text-muted)] flex-shrink-0 pl-2">
                            {lesson.durationMinutes} min
                          </span>
                        )}
                      </Link>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        ))}
      </div>
    </nav>
  );
}
