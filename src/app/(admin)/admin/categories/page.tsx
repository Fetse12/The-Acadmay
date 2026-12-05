import { db } from '@/lib/db';
import type { Metadata } from 'next';
import { Tag } from 'lucide-react';
import { CategoryManager } from './_components/category-manager';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Category Taxonomy | Admin' };

export default async function AdminCategoriesPage() {
  const categories = await db.category.findMany({
    orderBy: { position: 'asc' },
    include: {
      _count: { select: { courses: true } },
    },
  });

  return (
    <div className="min-h-screen bg-[var(--bg-canvas)] py-10 px-6">
      <div className="max-w-5xl mx-auto space-y-8">
        <div className="border-b border-[var(--border-default)] pb-4">
          <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-[4px] bg-[var(--bg-muted)] border border-[var(--border-default)] text-xs font-mono text-[var(--text-secondary)] mb-2">
            <Tag className="w-3.5 h-3.5 text-[var(--accent-primary)]" />
            Catalog Taxonomy
          </div>
          <h1 className="font-serif text-3xl font-semibold tracking-tight text-[var(--text-primary)]">
            Course Categories ({categories.length})
          </h1>
          <p className="text-xs text-[var(--text-secondary)] mt-1">
            Organize discovery disciplines, catalog filters, and curriculum hierarchies.
          </p>
        </div>

        <CategoryManager initialCategories={categories} />
      </div>
    </div>
  );
}
