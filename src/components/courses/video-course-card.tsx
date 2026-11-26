'use client';
import React from 'react';
import Link from 'next/link';
import { Play } from 'lucide-react';

export interface VideoCourseCardProps {
  id: string;
  slug: string;
  title: string;
  titleAmharic?: string;
  subtitle?: string;
  categoryName?: string;
  level?: string;
  instructorName: string;
  durationText?: string;
  priceMinor: number;
  currency?: string;
  progressPercent?: number;
  isEnrolled?: boolean;
  coverImage?: string;
  firstLessonId?: string;
  cardNumber?: string;
  coverTheme?: 'sand' | 'navy' | 'cream' | 'slate';
}

export function VideoCourseCard({
  id: _id,
  slug,
  title,
  titleAmharic,
  subtitle: _subtitle,
  categoryName,
  level: _level = 'beginner',
  instructorName,
  durationText,
  priceMinor,
  currency = 'ETB',
  progressPercent,
  isEnrolled = false,
  firstLessonId,
  cardNumber,
  coverTheme = 'sand',
}: VideoCourseCardProps) {
  const isFree = priceMinor === 0;
  const priceDisplay = isFree ? 'Free' : `${(priceMinor / 100).toLocaleString()} ${currency}`;
  const targetUrl = isEnrolled && firstLessonId ? `/learn/${slug}/${firstLessonId}` : `/courses/${slug}`;

  return (
    <Link
      href={targetUrl}
      className="group bg-[var(--bg)] border border-[var(--line)] rounded-[6px] overflow-hidden shadow-subtle hover:border-[var(--brand)] hover:shadow-featured transition-all duration-200 flex flex-col justify-between no-underline"
    >
      {/* Exact Figma Academy Card Cover */}
      <div className="relative aspect-[16/10] w-full overflow-hidden block border-b border-[var(--line)]">
        {coverTheme === 'navy' ? (
          <div className="absolute inset-0 bg-[#1D3557] flex items-center justify-between p-6 overflow-hidden">
            <span className="font-heading font-extrabold text-6xl text-[#E4DAC6] select-none">
              {cardNumber || '02'}
            </span>
            {/* Concentric circular lines from Figma artboard */}
            <div className="absolute right-[-24px] top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-white/20 pointer-events-none flex items-center justify-center">
              <div className="w-32 h-32 rounded-full border border-dashed border-white/25" />
            </div>
          </div>
        ) : coverTheme === 'cream' ? (
          <div className="absolute inset-0 bg-[#F7F4EC] flex items-center justify-between p-6 overflow-hidden">
            <span className="font-heading font-extrabold text-6xl text-[#E4DAC6] select-none">
              {cardNumber || '03'}
            </span>
            {/* Concentric circular line art */}
            <div className="absolute right-[-24px] top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-[#E2E6EC] pointer-events-none flex items-center justify-center">
              <div className="w-32 h-32 rounded-full border border-[#E2E6EC]" />
            </div>
          </div>
        ) : coverTheme === 'slate' ? (
          <div className="absolute inset-0 bg-[#3B5F8A] flex items-center justify-between p-6 overflow-hidden">
            <span className="font-heading font-extrabold text-6xl text-white/40 select-none">
              {cardNumber || '04'}
            </span>
            <div className="absolute right-[-24px] top-1/2 -translate-y-1/2 w-48 h-48 rounded-full border border-white/20 pointer-events-none" />
          </div>
        ) : (
          /* Warm Sand (default / card 01) */
          <div className="absolute inset-0 bg-[#E4DAC6] flex items-center justify-between p-6 overflow-hidden">
            {cardNumber && cardNumber !== '01' ? (
              <span className="font-heading font-extrabold text-6xl text-white/50 select-none">
                {cardNumber}
              </span>
            ) : null}
          </div>
        )}

        {/* Small White Square Play Button in bottom-right corner per Figma design */}
        <div className="absolute bottom-3 right-3 w-8 h-8 rounded-[4px] bg-white text-[var(--brand)] flex items-center justify-center shadow-sm group-hover:scale-105 transition-transform z-20">
          <Play className="w-3.5 h-3.5 ml-0.5 fill-current" />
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
      </div>

      {/* Card Content per Figma Design */}
      <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
        <div className="space-y-2">
          {/* Category & Lesson Count metadata row */}
          <div className="flex items-center justify-between text-xs font-mono">
            <span className="font-semibold text-[var(--slate)] lowercase">
              {categoryName || 'general'}
            </span>
            <span className="text-[var(--mut)]">
              {durationText || '0 lessons'}
            </span>
          </div>

          {/* Title & Amharic Title */}
          <div className="pt-1">
            <h3 className="font-heading text-xl font-bold text-[var(--brand)] leading-snug group-hover:text-[var(--brand-hover)] transition-colors">
              {title}
            </h3>
            {titleAmharic && (
              <div className="text-xs text-[var(--slate)] font-medium mt-1 font-body">
                {titleAmharic}
              </div>
            )}
          </div>
        </div>

        {/* Footer: Instructor & Tuition */}
        <div className="pt-4 border-t border-[var(--line)] flex items-center justify-between text-xs">
          <span className="text-[var(--mut)] font-medium">
            By {instructorName}
          </span>
          <span className="font-heading font-bold text-sm text-[var(--brand)]">
            {priceDisplay}
          </span>
        </div>
      </div>
    </Link>
  );
}
