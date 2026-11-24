import React from 'react';
import { RatingStars } from './rating-stars';
import { Button } from '@/components/ui/button';
import { formatMoney } from '@/lib/utils';

export function CourseDetail({
  title,
  subtitle,
  description,
  instructor,
  ratingAvg,
  ratingCount,
  priceMinor,
  currency,
  onEnroll,
}: {
  title: string;
  subtitle?: string | null;
  description: string;
  instructor: { name: string; bio?: string | null };
  ratingAvg: number;
  ratingCount: number;
  priceMinor: number;
  currency: string;
  onEnroll?: () => void;
}) {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">{title}</h1>
        {subtitle && <p className="text-lg text-muted-foreground mb-4">{subtitle}</p>}
        <div className="flex items-center gap-4">
          <RatingStars rating={ratingAvg} count={ratingCount} />
          <span className="text-sm text-muted-foreground">Taught by {instructor.name}</span>
        </div>
      </div>
      <div className="prose max-w-none">
        <h2>About this course</h2>
        <p>{description}</p>
      </div>
      <div className="border-t pt-4 flex items-center justify-between">
        <div>
          <span className="text-2xl font-bold">
            {priceMinor === 0 ? 'Free' : formatMoney(priceMinor, currency)}
          </span>
        </div>
        <Button onClick={onEnroll}>
          {priceMinor === 0 ? 'Enroll for Free' : 'Buy Now'}
        </Button>
      </div>
    </div>
  );
}
