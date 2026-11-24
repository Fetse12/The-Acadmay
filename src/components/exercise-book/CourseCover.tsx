import React from 'react';
import Link from 'next/link';

export type CoverColor = 'quink-blue' | 'pen-red' | 'chalk-green' | 'mustard' | 'plum' | 'slate-teal' | 'graphite';

const COVER_STYLES: Record<CoverColor, { bg: string; spine: string; text: string }> = {
  'quink-blue': { bg: '#1D2F6F', spine: '#16255A', text: '#FFFFFF' },
  'pen-red': { bg: '#B3282D', spine: '#961F23', text: '#FFFFFF' },
  'chalk-green': { bg: '#1E6B4A', spine: '#17543A', text: '#FFFFFF' },
  mustard: { bg: '#E0A92B', spine: '#C8931F', text: '#23262D' },
  plum: { bg: '#5B2A5E', spine: '#472049', text: '#FFFFFF' },
  'slate-teal': { bg: '#1F6670', spine: '#184F57', text: '#FFFFFF' },
  graphite: { bg: '#3A3F4A', spine: '#2E323B', text: '#FFFFFF' },
};

const COLOR_KEYS: CoverColor[] = [
  'quink-blue',
  'pen-red',
  'chalk-green',
  'mustard',
  'plum',
  'slate-teal',
  'graphite',
];

export interface CourseCoverProps {
  id: string;
  slug: string;
  title: string;
  instructorName: string;
  level: string;
  lessonCount: number;
  priceMinor: number;
  currency?: string;
  coverColor?: CoverColor;
  ratingAvg?: number;
  reviewCount?: number;
  compact?: boolean;
}

export function CourseCover({
  id,
  slug,
  title,
  instructorName,
  level,
  lessonCount,
  priceMinor,
  currency = 'ETB',
  coverColor,
  ratingAvg,
  reviewCount,
  compact = false,
}: CourseCoverProps) {
  // Auto-assign color deterministically from course id if not provided
  const assignedColor: CoverColor =
    coverColor ||
    COLOR_KEYS[Math.abs(id.split('').reduce((acc, c) => acc + c.charCodeAt(0), 0)) % COLOR_KEYS.length];

  const style = COVER_STYLES[assignedColor];
  const isFree = priceMinor === 0;
  const priceDisplay = isFree ? 'Free' : `${currency} ${(priceMinor / 100).toLocaleString()}`;

  return (
    <div className="group flex flex-col items-start w-full max-w-[260px]">
      <Link
        href={`/courses/${slug}`}
        className="w-full relative transition-transform duration-120 ease-out group-hover:-rotate-1 group-hover:[box-shadow:2px_2px_0_var(--rule-strong)] focus:-rotate-1 focus:[box-shadow:2px_2px_0_var(--rule-strong)] outline-none rounded-[4px_12px_12px_4px]"
        style={{
          aspectRatio: '3 / 4',
          backgroundColor: style.bg,
          border: '1px solid var(--rule-strong)',
        }}
      >
        {/* Spine strip (darker 8% of cover colour) */}
        <div
          className="absolute left-0 top-0 bottom-0 w-4 rounded-l-[3px] border-r border-black/10"
          style={{ backgroundColor: style.spine }}
        />

        {/* Book cover body */}
        <div className="pl-6 pr-4 pt-5 pb-4 h-full flex flex-col justify-between select-none">
          {/* Title in Young Serif */}
          <h3
            className="font-heading text-lg sm:text-xl font-normal leading-tight line-clamp-3"
            style={{ color: style.text }}
          >
            {title}
          </h3>

          {/* School Exercise Book Label Box */}
          <div className="bg-[#FFFFFF] text-[#23262D] border border-black/20 rounded-none p-3 shadow-none mt-auto">
            <div className="text-[11px] font-body space-y-1 text-left leading-snug">
              <div className="truncate">
                <span className="font-semibold">Instructor:</span> {instructorName}
              </div>
              <div>
                <span className="font-semibold">Level:</span> <span className="capitalize">{level}</span>
              </div>
              <div>
                <span className="font-semibold">Lessons:</span> {lessonCount}
              </div>
            </div>
          </div>
        </div>
      </Link>

      {/* Metadata below the cover (plain text, left aligned, no middle dots or pills) */}
      <div className="mt-3 text-left space-y-0.5 w-full">
        <div className="font-body font-semibold text-sm text-[var(--graphite)]">
          {priceDisplay}
        </div>
        {typeof ratingAvg === 'number' && typeof reviewCount === 'number' && reviewCount > 0 && (
          <div className="text-xs text-[var(--text-muted)] font-body">
            {ratingAvg.toFixed(1)} from {reviewCount} reviews
          </div>
        )}
      </div>
    </div>
  );
}
