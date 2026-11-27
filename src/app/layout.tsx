import type { Metadata } from 'next';
import './globals.css';
import { ServiceWorkerRegister } from '@/components/pwa/service-worker-register';
import { I18nProvider } from '@/lib/i18n';

const siteUrl = process.env.NEXT_PUBLIC_APP_URL || 'https://the-acadmay.vercel.app';
const brandName = 'Timhirt Academy';

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: `${brandName} | Distraction-Free Professional Learning`,
    template: `%s | ${brandName}`,
  },
  description: 'Distraction-free learning workspace with expert-crafted courses and verifiable certificates for Ethiopia and East Africa.',
  alternates: {
    canonical: './',
  },
  openGraph: {
    title: `${brandName} | Distraction-Free Professional Learning`,
    description: 'Practical curriculum in software engineering, accounting, design, and agriculture with cryptographically verifiable certificates.',
    url: siteUrl,
    siteName: brandName,
    locale: 'en_ET',
    type: 'website',
  },
  twitter: {
    card: 'summary_large_image',
    title: brandName,
    description: 'Distraction-free learning workspace with expert-crafted courses and verifiable certificates for Ethiopia and East Africa.',
  },
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased font-sans">
        <I18nProvider>
          <ServiceWorkerRegister />
          {children}
        </I18nProvider>
      </body>
    </html>
  );
}
