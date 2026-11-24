import { db } from '@/lib/db';
import type { Metadata } from 'next';
import { Tag } from 'lucide-react';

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

        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-hidden shadow-sm">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-[var(--bg-muted)] border-b border-[var(--border-default)] text-[10px] font-mono uppercase text-[var(--text-secondary)]">
                <th className="py-3 px-4">Category Name</th>
                <th className="py-3 px-4">URL Slug</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4">Associated Courses</th>
                <th className="py-3 px-4">Sort Order</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--border-default)] text-xs">
              {categories.map((cat) => (
                <tr key={cat.id} className="hover:bg-[var(--bg-canvas)] transition-colors">
                  <td className="py-3 px-4 font-medium text-[var(--text-primary)]">
                    {cat.name}
                  </td>
                  <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">
                    {cat.slug}
                  </td>
                  <td className="py-3 px-4 text-[var(--text-secondary)] max-w-xs truncate">
                    {cat.description || '—'}
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[var(--text-secondary)]">
                    {cat._count.courses} tracks
                  </td>
                  <td className="py-3 px-4 font-mono tabular-nums text-[var(--text-secondary)]">
                    {cat.position}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
