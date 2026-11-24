'use client';
import React from 'react';

export function VideoPlayer({ url, provider = 'youtube' }: { url: string; provider?: string }) {
  if (!url) {
    return (
      <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black flex items-center justify-center text-white/50 text-xs">
        No video media configured
      </div>
    );
  }

  // Direct video file (local uploads or MP4/WebM CDN)
  if (url.startsWith('/') || url.endsWith('.mp4') || url.endsWith('.webm') || url.endsWith('.mov') || provider === 'local') {
    return (
      <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black">
        <video src={url} controls className="w-full h-full object-contain" />
      </div>
    );
  }

  // BunnyCDN Stream
  if (provider === 'bunny' || url.includes('mediadelivery.net') || url.includes('bunny')) {
    const embedUrl = url.startsWith('http') ? url : `https://iframe.mediadelivery.net/embed/${url}`;
    return (
      <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black">
        <iframe
          src={embedUrl}
          className="w-full h-full border-0"
          allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
          allowFullScreen
        />
      </div>
    );
  }

  // YouTube Link or ID
  let videoId = url;
  if (url.includes('v=')) {
    videoId = url.split('v=')[1]?.split('&')[0] || videoId;
  } else if (url.includes('youtu.be/')) {
    videoId = url.split('youtu.be/')[1]?.split('?')[0] || videoId;
  }

  return (
    <div className="relative aspect-video w-full rounded-lg overflow-hidden bg-black">
      <iframe
        src={`https://www.youtube-nocookie.com/embed/${videoId}?rel=0&modestbranding=1`}
        className="w-full h-full border-0"
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
        allowFullScreen
      />
    </div>
  );
}
