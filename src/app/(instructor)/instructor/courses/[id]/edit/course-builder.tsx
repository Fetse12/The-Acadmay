'use client';
import React, { useState } from 'react';
import { OutlineEditor, type ModuleData } from '@/components/instructor/outline-editor';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { BookOpen, Layers, DollarSign, Send, CheckCircle2, ExternalLink, AlertCircle, ArrowRight } from 'lucide-react';
import Link from 'next/link';

interface CourseBuilderProps {
  course: {
    id: string;
    slug: string;
    title: string;
    subtitle: string | null;
    description: string;
    level: string;
    priceMinor: number;
    currency: string;
    status: string;
    thumbnailUrl: string | null;
    modules: ModuleData[];
  };
}

export function CourseBuilderClient({ course }: CourseBuilderProps) {
  const [activeTab, setActiveTab] = useState<'details' | 'curriculum' | 'pricing' | 'publish'>('details');

  // Details State
  const [title, setTitle] = useState(course.title);
  const [subtitle, setSubtitle] = useState(course.subtitle || '');
  const [description, setDescription] = useState(course.description);
  const [level, setLevel] = useState(course.level);
  const [thumbnailUrl, setThumbnailUrl] = useState(course.thumbnailUrl || '');

  // Pricing State
  const [priceMinor, setPriceMinor] = useState(course.priceMinor);
  const [isFree, setIsFree] = useState(course.priceMinor === 0);

  // Curriculum State
  const [modules, setModules] = useState<ModuleData[]>(course.modules || []);

  // Status & Notifications
  const [status, setStatus] = useState(course.status);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<{ text: string; type: 'success' | 'error' } | null>(null);

  const handleSaveDetails = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/instructor/courses/${course.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          subtitle,
          description,
          level,
          thumbnailUrl: thumbnailUrl || null,
        }),
      });
      if (!res.ok) throw new Error('Failed to update course details');
      setMessage({ text: 'Course metadata saved successfully.', type: 'success' });
    } catch (err: unknown) {
      setMessage({ text: (err as Error).message || 'Error saving details', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleSavePricing = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const finalPrice = isFree ? 0 : Number(priceMinor);
      const res = await fetch(`/api/instructor/courses/${course.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          priceMinor: finalPrice,
        }),
      });
      if (!res.ok) throw new Error('Failed to update pricing');
      setPriceMinor(finalPrice);
      setMessage({ text: 'Pricing model updated.', type: 'success' });
    } catch (err: unknown) {
      setMessage({ text: (err as Error).message || 'Error saving pricing', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  const handleSubmitForReview = async () => {
    if (modules.length === 0 || modules.every((m) => !m.lessons || m.lessons.length === 0)) {
      setMessage({
        text: 'Course must have at least one module and at least one lesson before submitting for review. Please add lessons in the Curriculum Outline tab.',
        type: 'error',
      });
      return;
    }

    if (!confirm('Are you ready to submit this course for administrator review and publication?')) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch(`/api/instructor/courses/${course.id}/submit`, {
        method: 'POST',
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || data?.message || 'Failed to submit course for review');
      }
      setStatus('in_review');
      setMessage({ text: 'Course submitted for review. An administrator will review your curriculum.', type: 'success' });
    } catch (err: unknown) {
      setMessage({ text: (err as Error).message || 'Error submitting for review', type: 'error' });
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-8">
      {/* Subheader Bar with Tab Navigation */}
      <div className="border-b border-[var(--border-default)] flex items-center justify-between overflow-x-auto">
        <div className="flex gap-1">
          {[
            { id: 'details', label: '1. Course Details', icon: BookOpen },
            { id: 'curriculum', label: '2. Curriculum Outline', icon: Layers },
            { id: 'pricing', label: '3. Pricing & Access', icon: DollarSign },
            { id: 'publish', label: '4. Publish & Review', icon: Send },
          ].map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id as typeof activeTab)}
                className={`flex items-center gap-2 px-4 py-3 text-xs font-mono border-b-2 transition-colors whitespace-nowrap ${
                  isActive
                    ? 'border-[var(--accent-primary)] text-[var(--accent-primary)] font-semibold'
                    : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
                }`}
              >
                <Icon className="w-3.5 h-3.5" />
                {tab.label}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 pl-4 py-2">
          <Link
            href={`/courses/${course.slug}`}
            target="_blank"
            className="text-xs font-mono text-[var(--text-secondary)] hover:text-[var(--text-primary)] flex items-center gap-1 border border-[var(--border-default)] px-2.5 py-1 rounded-[6px]"
          >
            Public Preview <ExternalLink className="w-3 h-3" />
          </Link>
        </div>
      </div>

      {message && (
        <div
          className={`p-3 rounded-[6px] text-xs font-mono flex items-center gap-2 ${
            message.type === 'success'
              ? 'bg-[#DCFCE7] text-[#15803D] border border-[#BBF7D0]'
              : 'bg-[#FEE2E2] text-[#B91C1C] border border-[#FECACA]'
          }`}
        >
          {message.type === 'success' && <CheckCircle2 className="w-4 h-4 flex-shrink-0" />}
          {message.text}
        </div>
      )}

      {/* Tab 1: Details */}
      {activeTab === 'details' && (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 space-y-6 max-w-3xl">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
              Course Information & Metadata
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              These details determine how your course appears on the public catalog.
            </p>
          </div>

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                Course Title *
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="e.g. Modern Full-Stack Development with Next.js & PostgreSQL"
                className="bg-[var(--bg-canvas)]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                Subtitle
              </label>
              <Input
                value={subtitle}
                onChange={(e) => setSubtitle(e.target.value)}
                placeholder="A concise one-line summary of what learners will accomplish."
                className="bg-[var(--bg-canvas)]"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                Course Description (Markdown Supported) *
              </label>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                rows={8}
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] p-3 text-sm text-[var(--text-primary)] focus:outline-none focus:ring-1 focus:ring-[var(--accent-primary)]"
                placeholder="Detailed syllabus overview, prerequisites, target audience..."
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                  Target Proficiency Level
                </label>
                <select
                  value={level}
                  onChange={(e) => setLevel(e.target.value)}
                  className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] px-3 py-2 text-sm text-[var(--text-primary)]"
                >
                  <option value="beginner">Beginner</option>
                  <option value="intermediate">Intermediate</option>
                  <option value="advanced">Advanced</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                  Thumbnail Image URL
                </label>
                <Input
                  value={thumbnailUrl}
                  onChange={(e) => setThumbnailUrl(e.target.value)}
                  placeholder="https://images.unsplash.com/..."
                  className="bg-[var(--bg-canvas)] font-mono text-xs"
                />
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-default)] flex justify-end">
              <Button
                onClick={handleSaveDetails}
                disabled={saving}
                className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono"
              >
                {saving ? 'Saving...' : 'Save Course Details'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 2: Curriculum Outline */}
      {activeTab === 'curriculum' && (
        <OutlineEditor
          courseId={course.id}
          initialModules={modules}
          onModulesChange={(updated) => setModules(updated)}
          onOutlineSaved={async () => {
            // Re-fetch the outline from the correct endpoint to get DB-assigned IDs
            try {
              const res = await fetch(`/api/instructor/courses/${course.id}/outline`);
              if (res.ok) {
                const data = await res.json();
                if (data?.modules) setModules(data.modules);
              }
            } catch {}
          }}
        />
      )}

      {/* Tab 3: Pricing */}
      {activeTab === 'pricing' && (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 space-y-6 max-w-xl">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
              Tuition & Access Tier
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Specify whether this track is offered freely or requires tuition payment.
            </p>
          </div>

          <div className="space-y-4">
            <div className="flex items-center gap-3 p-4 bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px]">
              <input
                type="checkbox"
                id="isFree"
                checked={isFree}
                onChange={(e) => setIsFree(e.target.checked)}
                className="rounded border-[var(--border-default)] text-[var(--accent-primary)]"
              />
              <label htmlFor="isFree" className="text-sm font-medium text-[var(--text-primary)] cursor-pointer">
                Offer course for free (No payment required for enrollment)
              </label>
            </div>

            {!isFree && (
              <div className="space-y-2">
                <label className="block text-xs font-mono text-[var(--text-secondary)]">
                  Tuition Price (ETB Minor Units, e.g. 50000 = 500.00 ETB)
                </label>
                <div className="flex items-center gap-2">
                  <span className="font-mono text-sm font-bold text-[var(--text-primary)]">ETB</span>
                  <Input
                    type="number"
                    min="0"
                    step="100"
                    value={priceMinor}
                    onChange={(e) => setPriceMinor(Number(e.target.value))}
                    className="bg-[var(--bg-canvas)] font-mono text-sm max-w-xs"
                  />
                  <span className="text-xs font-mono text-[var(--text-secondary)]">
                    = {(priceMinor / 100).toFixed(2)} ETB
                  </span>
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-[var(--border-default)] flex justify-end">
              <Button
                onClick={handleSavePricing}
                disabled={saving}
                className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono"
              >
                {saving ? 'Saving...' : 'Save Pricing'}
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Tab 4: Publish & Review */}
      {activeTab === 'publish' && (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 space-y-6 max-w-2xl">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
              Publication Readiness
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Review your course status and request administrator publication.
            </p>
          </div>

          <div className="p-4 border border-[var(--border-default)] rounded-[6px] bg-[var(--bg-canvas)] flex items-center justify-between">
            <div>
              <span className="text-xs font-mono text-[var(--text-secondary)] block">Current Lifecycle Status</span>
              <span className="font-serif font-semibold text-lg text-[var(--text-primary)] capitalize">
                {status.replace('_', ' ')}
              </span>
            </div>

            <span
              className={`text-xs font-mono uppercase px-2.5 py-1 rounded-[4px] font-medium ${
                status === 'published'
                  ? 'bg-[#DCFCE7] text-[#15803D]'
                  : status === 'in_review'
                  ? 'bg-[#FEF3C7] text-[#B45309]'
                  : 'bg-[var(--bg-muted)] text-[var(--text-secondary)]'
              }`}
            >
              {status}
            </span>
          </div>

          {/* Pre-flight Checklist */}
          {(() => {
            const totalLessons = modules.reduce((acc, m) => acc + (m.lessons?.length || 0), 0);
            const hasModules = modules.length > 0;
            const hasLessons = totalLessons > 0;
            const isReadyForSubmission = hasModules && hasLessons;

            return (
              <>
                {!isReadyForSubmission && status === 'draft' && (
                  <div className="p-4 rounded-[6px] bg-amber-50 border border-amber-200 text-amber-900 text-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-amber-600 flex-shrink-0" />
                      <span>
                        <strong>Curriculum incomplete:</strong> You must create at least one module and at least one lesson before submitting for review.
                      </span>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setActiveTab('curriculum')}
                      className="text-xs border-amber-300 text-amber-800 hover:bg-amber-100 flex items-center gap-1.5 whitespace-nowrap self-end sm:self-auto"
                    >
                      <span>Go to Curriculum Outline</span>
                      <ArrowRight className="w-3 h-3" />
                    </Button>
                  </div>
                )}

                <div className="space-y-3 text-xs text-[var(--text-secondary)]">
                  <p className="font-semibold text-[var(--text-primary)]">Pre-flight Checklist:</p>
                  <ul className="space-y-2">
                    <li className="flex items-center gap-2">
                      {hasModules ? (
                        <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                      )}
                      <span>
                        Curriculum Modules: <strong>{modules.length} created</strong> {modules.length === 0 && '(at least 1 required)'}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      {hasLessons ? (
                        <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-600" />
                      )}
                      <span>
                        Total Lessons: <strong>{totalLessons} created</strong> {totalLessons === 0 && '(at least 1 required)'}
                      </span>
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="w-4 h-4 text-[#15803D]" />
                      <span>
                        Tuition Model: <strong>{isFree ? 'Free Enrollment' : `${(priceMinor / 100).toFixed(2)} ETB`}</strong>
                      </span>
                    </li>
                  </ul>
                </div>

                <div className="pt-4 border-t border-[var(--border-default)] flex items-center justify-between">
                  <Link
                    href={`/courses/${course.slug}`}
                    target="_blank"
                    className="text-xs font-mono text-[var(--accent-primary)] hover:underline inline-flex items-center gap-1"
                  >
                    Preview Live Syllabus <ExternalLink className="w-3 h-3" />
                  </Link>

                  {status === 'draft' && (
                    <Button
                      onClick={handleSubmitForReview}
                      disabled={saving || !isReadyForSubmission}
                      title={!isReadyForSubmission ? 'Add at least one module and lesson before submitting' : undefined}
                      className={`text-xs font-mono flex items-center gap-2 ${
                        isReadyForSubmission
                          ? 'bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white'
                          : 'bg-[var(--bg-muted)] text-[var(--text-secondary)] opacity-60 cursor-not-allowed'
                      }`}
                    >
                      <Send className="w-3.5 h-3.5" /> Submit for Review
                    </Button>
                  )}

                  {status === 'in_review' && (
                    <span className="text-xs font-mono text-[#B45309] bg-[#FEF3C7] px-3 py-1.5 rounded-[6px]">
                      Under administrative review
                    </span>
                  )}

                  {status === 'published' && (
                    <span className="text-xs font-mono text-[#15803D] bg-[#DCFCE7] px-3 py-1.5 rounded-[6px]">
                      Live on Public Catalog
                    </span>
                  )}
                </div>
              </>
            );
          })()}
        </div>
      )}
    </div>
  );
}
