import React from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { formatMoney } from '@/lib/utils';

export interface CourseCardProps {
  id: string;
  slug: string;
  title: string;
  subtitle?: string | null;
  thumbnailUrl?: string | null;
  instructorName: string;
  categoryName?: string | null;
  moduleCount?: number;
  durationMinutes?: number;
  ratingAvg?: any;
  ratingCount?: number;
  priceMinor: number;
  currency: string;
  level?: string;
}

export function CourseCard({
  slug,
  title,
  subtitle,
  thumbnailUrl,
  instructorName,
  categoryName,
  moduleCount = 0,
  durationMinutes = 0,
  ratingAvg = 0,
  ratingCount = 0,
  priceMinor,
  currency,
  level = 'Beginner',
}: CourseCardProps) {
  const hasRating = Number(ratingCount) > 0;
  const hours = Math.floor(durationMinutes / 60);
  const minutes = durationMinutes % 60;
  const durationLabel = hours > 0 ? `${hours}h ${minutes > 0 ? `${minutes}m` : ''}` : `${minutes}m`;

  return (
    <Link href={`/courses/${slug}`} className="group block h-full">
      <article className="h-full flex flex-col bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-hidden transition-colors duration-150 ease-out hover:border-[var(--accent-primary)]">
        {/* Thumbnail 16:9 */}
        <div className="aspect-video w-full bg-[var(--bg-muted)] relative overflow-hidden border-b border-[var(--border-default)]">
          {thumbnailUrl ? (
            <Image
              src={thumbnailUrl}
              alt={title}
              fill
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
              className="object-cover group-hover:scale-[1.02] transition-transform duration-150 ease-out"
              loading="lazy"
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[var(--text-secondary)] p-6 bg-gradient-to-b from-[#F2F0EB] to-[#EAE6DF]">
              <span className="font-serif italic text-lg tracking-tight text-[var(--text-primary)]">Curriculum Edition</span>
              <span className="text-xs uppercase tracking-wider font-mono mt-1 text-[var(--text-secondary)]">{level}</span>
            </div>
          )}
          {categoryName && (
            <span className="absolute top-3 left-3 bg-[var(--bg-surface)]/90 backdrop-blur-xs border border-[var(--border-default)] text-[var(--text-primary)] text-xs font-medium px-2 py-0.5 rounded-[4px]">
              {categoryName}
            </span>
          )}
        </div>

        {/* Content */}
        <div className="p-5 flex-1 flex flex-col justify-between">
          <div>
            <h3 className="font-serif font-semibold text-lg text-[var(--text-primary)] leading-snug line-clamp-2 mb-1.5 group-hover:text-[var(--accent-primary)] transition-colors duration-150">
              {title}
            </h3>
            {subtitle && (
              <p className="text-xs text-[var(--text-secondary)] line-clamp-1 mb-3">
                {subtitle}
              </p>
            )}
            <p className="text-xs text-[var(--text-secondary)] mb-4">
              Instructed by <span className="text-[var(--text-primary)] font-medium">{instructorName}</span>
            </p>
          </div>

          <div className="pt-3 border-t border-[var(--border-default)]">
            <div className="flex items-center justify-between text-xs font-mono tabular-nums text-[var(--text-secondary)] mb-2.5">
              <span>{moduleCount > 0 ? `${moduleCount} modules` : `${level}`}</span>
              {durationMinutes > 0 && <span>· {durationLabel}</span>}
              {hasRating && (
                <span className="text-[var(--text-primary)] font-medium">
                  ★ {Number(ratingAvg).toFixed(1)} ({ratingCount})
                </span>
              )}
            </div>

            <div className="flex items-center justify-between">
              <span className="text-xs uppercase font-mono tracking-wider text-[var(--text-secondary)]">Access</span>
              <span className="font-mono font-semibold text-sm tabular-nums text-[var(--text-primary)]">
                {priceMinor === 0 ? (
                  <span className="text-[#15803D] bg-[#DCFCE7] px-2 py-0.5 rounded-[4px] font-sans font-medium text-xs">
                    Free
                  </span>
                ) : (
                  formatMoney(priceMinor, currency)
                )}
              </span>
            </div>
          </div>
        </div>
      </article>
    </Link>
  );
}
