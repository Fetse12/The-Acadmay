import { MetadataRoute } from 'next';

export default function robots(): MetadataRoute.Robots {
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://the-acadmay.vercel.app';

  return {
    rules: [
      {
        userAgent: '*',
        allow: [
          '/',
          '/courses',
          '/courses/*',
          '/about',
          '/contact',
          '/terms',
          '/privacy',
          '/refunds',
          '/verify',
        ],
        disallow: [
          '/admin/',
          '/instructor/',
          '/dashboard/',
          '/learn/',
          '/api/',
          '/verify/*', // Individual certificates marked noindex for privacy protection
        ],
      },
    ],
    sitemap: `${baseUrl}/sitemap.xml`,
  };
}
