export async function getBunnyPlayback(videoRef: string) {
  return {
    provider: 'bunny' as const,
    url: `https://iframe.mediadelivery.net/embed/${videoRef}`,
  };
}
