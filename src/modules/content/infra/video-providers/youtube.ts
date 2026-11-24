export async function getYoutubePlayback(videoRef: string) {
  return {
    provider: 'youtube' as const,
    url: `https://www.youtube.com/embed/${videoRef}`,
  };
}
