'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Plus, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

interface CategoryItem {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  position: number;
  _count: { courses: number };
}

export function CategoryManager({ initialCategories }: { initialCategories: CategoryItem[] }) {
  const router = useRouter();
  const [categories, setCategories] = useState<CategoryItem[]>(initialCategories);
  const [name, setName] = useState('');
  const [description, setDescription] = useState('');
  const [position, setPosition] = useState(initialCategories.length + 1);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setSaving(true);
    setError(null);
    try {
      const res = await fetch('/api/admin/categories', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), description: description.trim() || undefined, position }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data?.error?.message || 'Failed to create category');
      setCategories([...categories, data.category]);
      setName('');
      setDescription('');
      setPosition((p) => p + 1);
      router.refresh();
    } catch (err: any) {
      setError(err?.message || 'Failed to add category');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (cat: CategoryItem) => {
    if (cat._count.courses > 0) {
      setError(`Cannot delete "${cat.name}" while ${cat._count.courses} course(s) are assigned.`);
      return;
    }
    if (!confirm(`Delete category "${cat.name}"?`)) return;
    setError(null);
    try {
      const res = await fetch(`/api/admin/categories/${cat.id}`, { method: 'DELETE' });
      const data = await res.json().catch(() => null);
      if (!res.ok) throw new Error(data?.error?.message || 'Failed to delete category');
      setCategories((prev) => prev.filter((c) => c.id !== cat.id));
      router.refresh();
    } catch (err: any) {
      setError(err?.message || 'Delete failed');
    }
  };

  return (
    <div className="space-y-6">
      <form
        onSubmit={handleCreate}
        className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-5 space-y-4 shadow-sm"
      >
        <h2 className="font-serif text-base font-semibold text-[var(--text-primary)]">
          Add Curriculum Category
        </h2>
        {error && (
          <div className="p-2.5 rounded bg-red-50 border border-red-200 text-red-700 text-xs font-mono">
            {error}
          </div>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 items-end">
          <div className="sm:col-span-1">
            <label className="block text-[11px] font-mono text-[var(--text-secondary)] mb-1">Name *</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g. Data Science"
              required
              className="bg-[var(--bg-canvas)] text-xs"
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-[11px] font-mono text-[var(--text-secondary)] mb-1">Description</label>
            <Input
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Short summary for catalog discovery"
              className="bg-[var(--bg-canvas)] text-xs"
            />
          </div>
          <div className="flex items-end gap-2">
            <div className="w-20">
              <label className="block text-[11px] font-mono text-[var(--text-secondary)] mb-1">Order</label>
              <Input
                type="number"
                value={position}
                onChange={(e) => setPosition(Number(e.target.value))}
                className="bg-[var(--bg-canvas)] text-xs font-mono"
              />
            </div>
            <Button
              type="submit"
              disabled={saving}
              className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono"
            >
              <Plus className="w-3.5 h-3.5 mr-1" />
              {saving ? 'Adding...' : 'Add'}
            </Button>
          </div>
        </div>
      </form>

      <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-x-auto shadow-sm">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="bg-[var(--bg-muted)] border-b border-[var(--border-default)] text-[10px] font-mono uppercase text-[var(--text-secondary)]">
              <th className="py-3 px-4">Category Name</th>
              <th className="py-3 px-4">URL Slug</th>
              <th className="py-3 px-4">Description</th>
              <th className="py-3 px-4">Associated Courses</th>
              <th className="py-3 px-4">Sort Order</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--border-default)] text-xs">
            {categories.map((cat) => (
              <tr key={cat.id} className="hover:bg-[var(--bg-canvas)] transition-colors">
                <td className="py-3 px-4 font-medium text-[var(--text-primary)]">{cat.name}</td>
                <td className="py-3 px-4 font-mono text-[var(--text-secondary)]">{cat.slug}</td>
                <td className="py-3 px-4 text-[var(--text-secondary)] max-w-xs truncate">
                  {cat.description || '—'}
                </td>
                <td className="py-3 px-4 font-mono tabular-nums text-[var(--text-secondary)]">
                  {cat._count.courses} tracks
                </td>
                <td className="py-3 px-4 font-mono tabular-nums text-[var(--text-secondary)]">
                  {cat.position}
                </td>
                <td className="py-3 px-4 text-right">
                  <button
                    type="button"
                    onClick={() => handleDelete(cat)}
                    disabled={cat._count.courses > 0}
                    title={cat._count.courses > 0 ? 'Remove courses first' : 'Delete category'}
                    className="text-red-600 hover:text-red-700 disabled:opacity-30 p-1"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
