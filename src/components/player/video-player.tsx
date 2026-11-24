'use client';
import React from 'react';

export function VideoPlayer({ url, provider = 'youtube' }: { url: string; provider?: string }) {
  if (provider === 'youtube') {
    return (
      <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black">
        <iframe
          src={url}
          className="w-full h-full border-0"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      </div>
    );
  }

  return (
    <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black">
      <video src={url} controls className="w-full h-full" />
    </div>
  );
}
