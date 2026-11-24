'use client';
import React from 'react';
import Link from 'next/link';
import { Play, Clock, CheckCircle2, Award } from 'lucide-react';

export interface VideoCourseCardProps {
  id: string;
  slug: string;
  title: string;
  subtitle?: string;
  categoryName?: string;
  level: string;
  instructorName: string;
  durationText?: string;
  priceMinor: number;
  currency?: string;
  progressPercent?: number;
  isEnrolled?: boolean;
  coverImage?: string;
  firstLessonId?: string;
}

export function VideoCourseCard({
  id,
  slug,
  title,
  subtitle,
  categoryName,
  level,
  instructorName,
  durationText = '2h 15m',
  priceMinor,
  currency = 'ETB',
  progressPercent,
  isEnrolled = false,
  firstLessonId = 'lesson-1',
}: VideoCourseCardProps) {
  const isFree = priceMinor === 0;
  const priceDisplay = isFree ? 'Free' : `ETB ${(priceMinor / 100).toLocaleString()}`;
  const targetUrl = isEnrolled ? `/learn/${slug}/${firstLessonId}` : `/courses/${slug}`;

  return (
    <div className="group bg-[var(--bg)] border border-[var(--line)] rounded-[8px] overflow-hidden shadow-subtle hover:shadow-featured transition-all duration-200 flex flex-col justify-between">
      {/* 16:9 Video Thumbnail Header (Inspired by Searchable / Mobbin) */}
      <Link href={targetUrl} className="relative aspect-video w-full bg-[#111827] overflow-hidden block">
        {/* Subtle dark gradient overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-transparent z-10" />

        {/* Course Title Preview inside Thumbnail */}
        <div className="absolute top-4 left-4 right-4 z-20">
          <span className="text-[10px] font-semibold uppercase tracking-wider text-white/70 block">
            {categoryName || `${level} Level`}
          </span>
          <span className="font-heading text-lg font-semibold text-white line-clamp-1 mt-0.5">
            {title}
          </span>
        </div>

        {/* Centered Play Button (Hover scale effect) */}
        <div className="absolute inset-0 flex items-center justify-center z-20">
          <div className="w-12 h-12 rounded-full bg-white/20 backdrop-blur-sm border border-white/40 flex items-center justify-center text-white group-hover:scale-110 group-hover:bg-[var(--brand)] transition-all duration-200 shadow-md">
            <Play className="w-5 h-5 ml-0.5 fill-current" />
          </div>
        </div>

        {/* Duration badge on bottom-right corner */}
        <div className="absolute bottom-3 right-3 z-20 bg-black/75 backdrop-blur-sm text-white/90 text-[11px] font-medium px-2 py-0.5 rounded-[4px] inline-flex items-center gap-1">
          <Clock className="w-3 h-3" />
          <span>{durationText}</span>
        </div>

        {/* Active progress bar if enrolled */}
        {typeof progressPercent === 'number' && (
          <div className="absolute bottom-0 left-0 right-0 h-1 bg-white/20 z-20">
            <div
              className={`h-full ${progressPercent === 100 ? 'bg-[var(--ok)]' : 'bg-[var(--brand)]'}`}
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        )}
      </Link>

      {/* Card Body Details */}
      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-1.5">
          <div className="flex items-center justify-between text-[11px]">
            <span className="text-[var(--slate)] font-semibold uppercase tracking-wider">
              {level} Track
            </span>
            {progressPercent === 100 ? (
              <span className="text-[var(--ok)] font-semibold inline-flex items-center gap-1">
                <CheckCircle2 className="w-3 h-3" /> Completed
              </span>
            ) : typeof progressPercent === 'number' ? (
              <span className="text-[var(--mut)] font-medium">
                {progressPercent}% Complete
              </span>
            ) : null}
          </div>

          <Link href={targetUrl} className="block no-underline">
            <h3 className="font-heading text-base font-semibold text-[var(--brand)] group-hover:text-[var(--slate)] transition-colors line-clamp-2 leading-snug">
              {title}
            </h3>
          </Link>

          {subtitle && (
            <p className="text-xs text-[var(--mut)] line-clamp-2 leading-relaxed">
              {subtitle}
            </p>
          )}

          <div className="text-xs text-[var(--slate)] pt-1">
            Instructor: <span className="font-medium text-[var(--ink)]">{instructorName}</span>
          </div>
        </div>

        {/* Bottom Action / Tuition */}
        <div className="pt-3 border-t border-[var(--line)] flex items-center justify-between">
          <div>
            <span className="text-[11px] text-[var(--mut)] block">Tuition</span>
            <span className="font-heading text-base font-semibold text-[var(--brand)]">
              {priceDisplay}
            </span>
          </div>

          <Link
            href={targetUrl}
            className={`text-xs font-semibold px-4 py-2 rounded-[4px] transition-colors no-underline ${
              isEnrolled
                ? 'bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white'
                : 'border border-[var(--brand)] text-[var(--brand)] hover:bg-[var(--brand-50)]'
            }`}
          >
            {isEnrolled ? (progressPercent === 100 ? 'Review track' : 'Resume lesson') : 'Explore track'}
          </Link>
        </div>
      </div>
    </div>
  );
}
