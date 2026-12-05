'use client';
import React, { useState } from 'react';
import { QuestionEditor, type QuestionFormData } from './question-editor';
import { Button } from '@/components/ui/button';
import { Plus, Trash2, Edit2, HelpCircle, CheckCircle2 } from 'lucide-react';

interface QuizQuestionItem {
  id: string;
  text: string;
  points: number;
  difficulty: string | null;
  explanation?: string | null;
  type: string;
  options: Array<{ id: string; text: string; isCorrect: boolean }>;
}

interface QuizBuilderProps {
  quizId: string;
  initialQuestions?: QuizQuestionItem[];
}

export function QuizBuilder({ quizId, initialQuestions = [] }: QuizBuilderProps) {
  const [questions, setQuestions] = useState<QuizQuestionItem[]>(initialQuestions);
  const [adding, setAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [statusMessage, setStatusMessage] = useState('');

  const handleSaveQuestion = async (formData: QuestionFormData) => {
    setBusy(true);
    setStatusMessage('');
    try {
      const res = await fetch(`/api/instructor/quizzes/${quizId}/questions`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });

      if (!res.ok) throw new Error('Failed to save question');
      const data = await res.json();
      setQuestions([...questions, data.question]);
      setAdding(false);
      setStatusMessage('Question added successfully.');
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || 'Error saving question');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdateQuestion = async (questionId: string, formData: QuestionFormData) => {
    setBusy(true);
    setStatusMessage('');
    try {
      const res = await fetch(`/api/instructor/questions/${questionId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      if (!res.ok) throw new Error('Failed to update question');
      const data = await res.json();
      setQuestions((prev) => prev.map((q) => (q.id === questionId ? data.question : q)));
      setEditingId(null);
      setStatusMessage('Question updated successfully.');
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || 'Error updating question');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteQuestion = async (questionId: string) => {
    if (!confirm('Delete this question from the quiz?')) return;
    setBusy(true);
    setStatusMessage('');
    try {
      const res = await fetch(`/api/instructor/questions/${questionId}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete question');
      setQuestions((prev) => prev.filter((q) => q.id !== questionId));
      setStatusMessage('Question deleted.');
      setTimeout(() => setStatusMessage(''), 3000);
    } catch (err: unknown) {
      alert((err as Error).message || 'Error deleting question');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between pb-4 border-b border-[var(--border-default)]">
        <div>
          <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
            Questions Pool ({questions.length})
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Compose multiple-choice, true/false, and conceptual checks.
          </p>
        </div>

        {!adding && (
          <Button
            size="sm"
            onClick={() => setAdding(true)}
            className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Question
          </Button>
        )}
      </div>

      {statusMessage && (
        <div className="p-3 bg-[#DCFCE7] border border-[#BBF7D0] rounded-[6px] text-xs font-mono text-[#15803D] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          {statusMessage}
        </div>
      )}

      {adding && (
        <QuestionEditor
          onSave={handleSaveQuestion}
          onCancel={() => setAdding(false)}
        />
      )}

      {questions.length === 0 && !adding ? (
        <div className="p-10 border border-dashed border-[var(--border-default)] rounded-[8px] text-center bg-[var(--bg-surface)]">
          <HelpCircle className="w-8 h-8 text-[var(--text-secondary)] mx-auto mb-2" />
          <p className="text-xs text-[var(--text-secondary)] mb-3">
            No questions created yet for this quiz.
          </p>
          <Button
            size="sm"
            onClick={() => setAdding(true)}
            className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs"
          >
            Create First Question
          </Button>
        </div>
      ) : (
        <div className="space-y-3">
          {questions.map((q, idx) =>
            editingId === q.id ? (
              <QuestionEditor
                key={q.id}
                initialData={{
                  type: (q.type as QuestionFormData['type']) || 'single',
                  text: q.text,
                  points: Number(q.points),
                  difficulty: q.difficulty || 'medium',
                  explanation: q.explanation || '',
                  options: q.options.map((o) => ({
                    id: o.id,
                    text: o.text,
                    isCorrect: o.isCorrect,
                  })),
                }}
                onSave={(updated) => handleUpdateQuestion(q.id, updated)}
                onCancel={() => setEditingId(null)}
              />
            ) : (
              <div
                key={q.id || idx}
                className="p-4 bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] space-y-2 hover:border-[var(--text-secondary)] transition-colors"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-[var(--accent-primary)] tabular-nums">
                        Q{idx + 1}.
                      </span>
                      <span className="text-[10px] font-mono uppercase px-1.5 py-0.5 rounded bg-[var(--bg-muted)] text-[var(--text-secondary)]">
                        {q.type}
                      </span>
                      <span className="text-[10px] font-mono text-[var(--text-secondary)]">
                        {q.points} point{q.points > 1 ? 's' : ''}
                      </span>
                    </div>
                    <h4 className="text-sm font-medium text-[var(--text-primary)]">
                      {q.text}
                    </h4>
                  </div>

                  <div className="flex items-center gap-1 shrink-0">
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => setEditingId(q.id)}
                      className="h-7 w-7 p-0 text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                      title="Edit Question"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      disabled={busy}
                      onClick={() => handleDeleteQuestion(q.id)}
                      className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                      title="Delete Question"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </Button>
                  </div>
                </div>

                {/* Options Preview */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-1.5 pt-2">
                  {q.options?.map((opt) => (
                    <div
                      key={opt.id}
                      className={`text-xs px-2.5 py-1.5 rounded-[4px] border font-mono flex items-center justify-between ${
                        opt.isCorrect
                          ? 'bg-[#DCFCE7] text-[#15803D] border-[#BBF7D0] font-medium'
                          : 'bg-[var(--bg-canvas)] text-[var(--text-secondary)] border-[var(--border-default)]'
                      }`}
                    >
                      <span>{opt.text}</span>
                      {opt.isCorrect && <span>✓</span>}
                    </div>
                  ))}
                </div>
              </div>
            ),
          )}
        </div>
      )}
    </div>
  );
}
