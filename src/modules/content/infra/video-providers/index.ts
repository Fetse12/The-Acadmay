import { getYoutubePlayback } from './youtube';
import { getBunnyPlayback } from './bunny';

export async function getVideoPlaybackInfo(provider: 'youtube' | 'bunny' | 'mux' | string, videoRef: string) {
  switch (provider) {
    case 'bunny':
      return getBunnyPlayback(videoRef);
    case 'youtube':
    default:
      return getYoutubePlayback(videoRef);
  }
}
