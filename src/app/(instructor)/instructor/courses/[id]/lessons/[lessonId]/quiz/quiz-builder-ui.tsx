'use client';
import React, { useState } from 'react';
import { QuizBuilder } from '@/components/quiz/quiz-builder';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Settings, HelpCircle, CheckCircle2 } from 'lucide-react';

interface QuizBuilderUIProps {
  courseId: string;
  lessonId: string;
  quiz: {
    id: string;
    title: string;
    instructions: string | null;
    passPercent: number;
    gatingMode?: string;
    timeLimitSeconds: number | null;
    maxAttempts: number | null;
    shuffleQuestions: boolean;
    shuffleOptions: boolean;
    questions: Array<{
      id: string;
      text: string;
      points: number;
      difficulty: string | null;
      explanation?: string | null;
      type: string;
      options: Array<{ id: string; text: string; isCorrect: boolean }>;
    }>;
  };
}

export function QuizBuilderUI({ courseId: _courseId, lessonId, quiz }: QuizBuilderUIProps) {
  const [activeTab, setActiveTab] = useState<'questions' | 'settings'>('questions');

  // Settings State
  const [title, setTitle] = useState(quiz.title);
  const [instructions, setInstructions] = useState(quiz.instructions || '');
  const [passPercent, setPassPercent] = useState(quiz.passPercent);
  const [gatingMode, setGatingMode] = useState(quiz.gatingMode || 'none');
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(
    quiz.timeLimitSeconds ? Math.round(quiz.timeLimitSeconds / 60) : 0
  );
  const [maxAttempts, setMaxAttempts] = useState(quiz.maxAttempts || 0);
  const [shuffleQuestions, setShuffleQuestions] = useState(quiz.shuffleQuestions);
  const [shuffleOptions, setShuffleOptions] = useState(quiz.shuffleOptions);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState(false);

  const handleSaveSettings = async () => {
    setSaving(true);
    setSuccess(false);
    try {
      const res = await fetch(`/api/instructor/lessons/${lessonId}/quiz`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title,
          instructions,
          passPercent: Number(passPercent),
          gatingMode,
          timeLimitSeconds: timeLimitMinutes > 0 ? timeLimitMinutes * 60 : null,
          maxAttempts: maxAttempts > 0 ? Number(maxAttempts) : null,
          shuffleQuestions,
          shuffleOptions,
        }),
      });
      if (!res.ok) throw new Error('Failed to update quiz settings');
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || 'Error updating settings');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Tab Nav */}
      <div className="border-b border-[var(--border-default)] flex gap-4">
        <button
          onClick={() => setActiveTab('questions')}
          className={`flex items-center gap-2 pb-3 text-xs font-mono border-b-2 transition-colors ${
            activeTab === 'questions'
              ? 'border-[var(--accent-primary)] text-[var(--accent-primary)] font-semibold'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <HelpCircle className="w-3.5 h-3.5" />
          Questions ({quiz.questions.length})
        </button>
        <button
          onClick={() => setActiveTab('settings')}
          className={`flex items-center gap-2 pb-3 text-xs font-mono border-b-2 transition-colors ${
            activeTab === 'settings'
              ? 'border-[var(--accent-primary)] text-[var(--accent-primary)] font-semibold'
              : 'border-transparent text-[var(--text-secondary)] hover:text-[var(--text-primary)]'
          }`}
        >
          <Settings className="w-3.5 h-3.5" />
          Assessment Settings
        </button>
      </div>

      {activeTab === 'questions' && (
        <QuizBuilder quizId={quiz.id} initialQuestions={quiz.questions} />
      )}

      {activeTab === 'settings' && (
        <div className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] p-6 space-y-5 max-w-xl shadow-sm">
          <div>
            <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
              Assessment Configuration
            </h3>
            <p className="text-xs text-[var(--text-secondary)] mt-0.5">
              Set passing thresholds, attempt limits, and test timers.
            </p>
          </div>

          {success && (
            <div className="p-3 bg-[#DCFCE7] border border-[#BBF7D0] rounded-[6px] text-xs font-mono text-[#15803D] flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
              Settings saved successfully.
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                Quiz Title
              </label>
              <Input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                className="bg-[var(--bg-canvas)] text-sm"
              />
            </div>

            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                Instructions for Students
              </label>
              <textarea
                value={instructions}
                onChange={(e) => setInstructions(e.target.value)}
                rows={3}
                placeholder="Read each prompt carefully. You will be graded immediately after submission."
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] p-2.5 text-xs text-[var(--text-primary)]"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div>
                <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                  Passing Threshold (%)
                </label>
                <Input
                  type="number"
                  min="1"
                  max="100"
                  value={passPercent}
                  onChange={(e) => setPassPercent(Number(e.target.value))}
                  className="bg-[var(--bg-canvas)] font-mono text-xs w-28"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                  Time Limit (min, 0 = none)
                </label>
                <Input
                  type="number"
                  min="0"
                  value={timeLimitMinutes}
                  onChange={(e) => setTimeLimitMinutes(Number(e.target.value))}
                  className="bg-[var(--bg-canvas)] font-mono text-xs w-28"
                />
              </div>

              <div>
                <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                  Max Attempts (0 = unlimited)
                </label>
                <Input
                  type="number"
                  min="0"
                  value={maxAttempts}
                  onChange={(e) => setMaxAttempts(Number(e.target.value))}
                  className="bg-[var(--bg-canvas)] font-mono text-xs w-28"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
                Progression Gating Mode
              </label>
              <select
                value={gatingMode}
                onChange={(e) => setGatingMode(e.target.value)}
                className="w-full bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[6px] px-3 py-2 text-xs text-[var(--text-primary)] font-mono"
              >
                <option value="none">None (Optional self-check)</option>
                <option value="complete_lesson">Require Pass to Complete Lesson</option>
                <option value="unlock_next">Require Pass to Unlock Next Lesson</option>
              </select>
            </div>

            <div className="space-y-2 pt-2">
              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="shuffleQ"
                  checked={shuffleQuestions}
                  onChange={(e) => setShuffleQuestions(e.target.checked)}
                  className="rounded border-[var(--border-default)] text-[var(--accent-primary)]"
                />
                <label htmlFor="shuffleQ" className="text-xs text-[var(--text-primary)] cursor-pointer">
                  Randomize question sequence for each attempt
                </label>
              </div>

              <div className="flex items-center gap-2">
                <input
                  type="checkbox"
                  id="shuffleO"
                  checked={shuffleOptions}
                  onChange={(e) => setShuffleOptions(e.target.checked)}
                  className="rounded border-[var(--border-default)] text-[var(--accent-primary)]"
                />
                <label htmlFor="shuffleO" className="text-xs text-[var(--text-primary)] cursor-pointer">
                  Randomize answer options within each question
                </label>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--border-default)] flex justify-end">
              <Button
                onClick={handleSaveSettings}
                disabled={saving}
                className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono"
              >
                {saving ? 'Saving...' : 'Save Assessment Settings'}
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
