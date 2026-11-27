import type { Metadata } from 'next';
import { Award, BookOpen, Globe2, ShieldCheck } from 'lucide-react';
import Link from 'next/link';

export const metadata: Metadata = {
  title: 'About Timhirt Academy | Professional Online Learning',
  description: 'Empowering software engineers, accountants, designers, and modern professionals across Ethiopia and East Africa.',
};

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-[var(--sand)] py-16 px-4 sm:px-6">
      <div className="max-w-3xl mx-auto space-y-12">
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[var(--bg)] border border-[var(--sand-2)] text-xs font-semibold text-[var(--brand)]">
            <Globe2 className="w-3.5 h-3.5" />
            Empowering East Africa
          </div>
          <h1 className="font-heading text-4xl font-bold tracking-tight text-[var(--brand)]">
            About Timhirt Academy
          </h1>
          <p className="text-sm text-[var(--mut)] max-w-xl mx-auto leading-relaxed">
            Timhirt Academy is Ethiopia&apos;s leading digital learning academy, purpose-built for practical career outcomes, rigorous industry skills, and native localized education.
          </p>
        </div>

        <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-8 sm:p-10 space-y-8 shadow-featured text-[var(--ink)]">
          <section className="space-y-3">
            <h2 className="font-heading text-xl font-semibold text-[var(--brand)] flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[var(--slate)]" />
              Our Mission
            </h2>
            <p className="text-xs text-[var(--mut)] leading-relaxed">
              We believe quality technical and professional education should be accessible to every aspiring builder, founder, and student across Ethiopia and the broader Horn of Africa. Our curriculum is designed in partnership with staff engineers and domain leaders, emphasizing hands-on labs, real Ethiopian regulatory frameworks, and modern technologies.
            </p>
          </section>

          <section className="space-y-3 pt-6 border-t border-[var(--line)]">
            <h2 className="font-heading text-xl font-semibold text-[var(--brand)] flex items-center gap-2">
              <ShieldCheck className="w-5 h-5 text-[var(--ok)]" />
              Rigorous Standards & Verified Credentials
            </h2>
            <p className="text-xs text-[var(--mut)] leading-relaxed">
              Every course is structured with clear prerequisites, modular syllabi, and interactive knowledge checks. When a learner fulfills all graduation requirements, our registry issues a cryptographically authenticated completion certificate backed by an HMAC-SHA256 digital signature that employers can independently verify at any time.
            </p>
          </section>

          <section className="space-y-3 pt-6 border-t border-[var(--line)]">
            <h2 className="font-heading text-xl font-semibold text-[var(--brand)] flex items-center gap-2">
              <Award className="w-5 h-5 text-[var(--slate)]" />
              Localized Payment & Accessibility
            </h2>
            <p className="text-xs text-[var(--mut)] leading-relaxed">
              To eliminate financial friction, Timhirt Academy natively integrates with local Ethiopian payment options including Melapays, Telebirr, and direct CBE transfers. Courses are optimized for high-performance and low-bandwidth connections, featuring adaptive video streaming and offline study capability.
            </p>
          </section>

          <div className="pt-6 border-t border-[var(--line)] text-center">
            <Link
              href="/courses"
              className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-6 py-3 rounded-[4px] inline-block transition-colors no-underline"
            >
              Explore Our Course Catalog
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
