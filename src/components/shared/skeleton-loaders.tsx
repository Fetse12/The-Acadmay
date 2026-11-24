import React from 'react';

export function SkeletonCard() {
  return (
    <div className="border rounded-xl p-4 animate-pulse space-y-3">
      <div className="aspect-video bg-muted rounded-lg" />
      <div className="h-4 bg-muted rounded w-3/4" />
      <div className="h-3 bg-muted rounded w-1/2" />
      <div className="h-4 bg-muted rounded w-1/4" />
    </div>
  );
}

export function SkeletonTable() {
  return (
    <div className="space-y-2 animate-pulse">
      <div className="h-8 bg-muted rounded w-full" />
      <div className="h-8 bg-muted rounded w-full" />
      <div className="h-8 bg-muted rounded w-full" />
    </div>
  );
}
