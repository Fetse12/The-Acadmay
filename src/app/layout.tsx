import type { Metadata } from 'next';
import './globals.css';
import { ServiceWorkerRegister } from '@/components/pwa/service-worker-register';

export const metadata: Metadata = {
  title: {
    default: process.env.NEXT_PUBLIC_APP_NAME ?? 'Timhirt Academy',
    template: `%s | ${process.env.NEXT_PUBLIC_APP_NAME ?? 'Timhirt Academy'}`,
  },
  description: 'Distraction-free learning workspace with expert-crafted courses and verifiable certificates for Ethiopia and East Africa.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased font-sans">
        <ServiceWorkerRegister />
        {children}
      </body>
    </html>
  );
}
