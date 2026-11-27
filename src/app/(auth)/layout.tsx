import Link from 'next/link';

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center bg-[var(--bg-canvas)] px-4 py-12">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <Link href="/" className="inline-block">
            <span className="font-heading font-bold text-2xl text-[var(--brand)] tracking-tight">
              Timhirt Academy
            </span>
          </Link>
          <div className="text-xs font-mono text-[var(--text-secondary)] mt-1">
            Distraction-Free Learning
          </div>
        </div>
        {children}
      </div>
    </div>
  );
}
