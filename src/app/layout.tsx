import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: {
    default: process.env.NEXT_PUBLIC_APP_NAME ?? 'Online Academy',
    template: `%s | ${process.env.NEXT_PUBLIC_APP_NAME ?? 'Online Academy'}`,
  },
  description: 'Distraction-free learning workspace with expert-crafted courses and verifiable certificates.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[var(--bg-canvas)] text-[var(--text-primary)] antialiased font-sans">
        {children}
      </body>
    </html>
  );
}
