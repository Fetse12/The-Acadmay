import type { MetadataRoute } from 'next';

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: 'Timhirt Academy',
    short_name: 'Timhirt',
    description: 'Professional online academy for Ethiopia and East Africa with offline study capability.',
    start_url: '/dashboard',
    display: 'standalone',
    background_color: '#FCFBF7',
    theme_color: '#1D3557',
    icons: [
      {
        src: '/icon.png',
        sizes: '192x192',
        type: 'image/png',
      },
      {
        src: '/icon-512.png',
        sizes: '512x512',
        type: 'image/png',
      },
    ],
  };
}
