import React from 'react';
import { Button } from '@/components/ui/button';

export function PlayerControls({
  onPrevious,
  onNext,
  onComplete,
  hasPrevious,
  hasNext,
  isCompleted,
}: {
  onPrevious?: () => void;
  onNext?: () => void;
  onComplete?: () => void;
  hasPrevious?: boolean;
  hasNext?: boolean;
  isCompleted?: boolean;
}) {
  return (
    <div className="flex items-center justify-between border-t py-4 px-6 bg-background">
      <Button variant="outline" size="sm" onClick={onPrevious} disabled={!hasPrevious}>
        ← Previous
      </Button>
      <Button
        variant={isCompleted ? 'secondary' : 'default'}
        size="sm"
        onClick={onComplete}
      >
        {isCompleted ? '✓ Completed' : 'Mark as Complete'}
      </Button>
      <Button variant="outline" size="sm" onClick={onNext} disabled={!hasNext}>
        Next →
      </Button>
    </div>
  );
}
