'use client';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Trash2, CheckCircle2 } from 'lucide-react';

export interface EditableOption {
  id?: string;
  text: string;
  isCorrect: boolean;
  position?: number;
}

export interface QuestionFormData {
  type: 'single' | 'multiple' | 'true_false' | 'short_answer';
  text: string;
  points: number;
  explanation?: string;
  difficulty?: string;
  options: EditableOption[];
}

interface QuestionEditorProps {
  onSave: (question: QuestionFormData) => void;
  onCancel?: () => void;
  initialData?: QuestionFormData;
}

export function QuestionEditor({ onSave, onCancel, initialData }: QuestionEditorProps) {
  const [type, setType] = useState<QuestionFormData['type']>(initialData?.type || 'single');
  const [text, setText] = useState(initialData?.text || '');
  const [points, setPoints] = useState(initialData?.points ?? 1);
  const [explanation, setExplanation] = useState(initialData?.explanation || '');
  const [difficulty, setDifficulty] = useState(initialData?.difficulty || 'medium');
  const [options, setOptions] = useState<EditableOption[]>(
    initialData?.options || [
      { text: '', isCorrect: true },
      { text: '', isCorrect: false },
    ]
  );

  const addOption = () => {
    setOptions([...options, { text: '', isCorrect: false }]);
  };

  const removeOption = (idx: number) => {
    if (options.length <= 2) return;
    setOptions(options.filter((_, i) => i !== idx));
  };

  const handleToggleCorrect = (idx: number) => {
    if (type === 'single' || type === 'true_false') {
      setOptions(options.map((opt, i) => ({ ...opt, isCorrect: i === idx })));
    } else {
      setOptions(
        options.map((opt, i) => (i === idx ? { ...opt, isCorrect: !opt.isCorrect } : opt))
      );
    }
  };

  const handleSave = () => {
    if (!text.trim()) return alert('Question text cannot be blank');
    if ((type === 'single' || type === 'multiple') && options.some((o) => !o.text.trim())) {
      return alert('All options must contain answer text');
    }
    if (!options.some((o) => o.isCorrect)) {
      return alert('At least one option must be marked as correct');
    }

    onSave({
      type,
      text: text.trim(),
      points: Number(points) || 1,
      explanation: explanation.trim() || undefined,
      difficulty,
      options,
    });
  };

  return (
    <div className="bg-[var(--bg-canvas)] border border-[var(--border-default)] rounded-[8px] p-5 space-y-4 shadow-sm">
      <div className="flex items-center justify-between pb-3 border-b border-[var(--border-default)]">
        <span className="font-serif font-semibold text-sm text-[var(--text-primary)]">
          Question Specification
        </span>
        <div className="flex items-center gap-2">
          <select
            value={type}
            onChange={(e) => {
              const newType = e.target.value as QuestionFormData['type'];
              setType(newType);
              if (newType === 'true_false') {
                setOptions([
                  { text: 'True', isCorrect: true },
                  { text: 'False', isCorrect: false },
                ]);
              }
            }}
            className="text-xs font-mono bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[4px] px-2 py-1"
          >
            <option value="single">Single Choice (Radio)</option>
            <option value="multiple">Multiple Choice (Checkbox)</option>
            <option value="true_false">True / False</option>
          </select>
        </div>
      </div>

      <div>
        <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
          Question Stem *
        </label>
        <Input
          value={text}
          onChange={(e) => setText(e.target.value)}
          placeholder="e.g. What is the main difference between Client and Server Components in Next.js?"
          className="bg-[var(--bg-surface)] text-sm"
        />
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">Points</label>
          <Input
            type="number"
            min="1"
            value={points}
            onChange={(e) => setPoints(Number(e.target.value))}
            className="bg-[var(--bg-surface)] font-mono text-xs w-28"
          />
        </div>
        <div>
          <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">Difficulty</label>
          <select
            value={difficulty}
            onChange={(e) => setDifficulty(e.target.value)}
            className="w-full bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[6px] px-2.5 py-1.5 text-xs text-[var(--text-primary)] font-mono"
          >
            <option value="easy">Easy</option>
            <option value="medium">Medium</option>
            <option value="hard">Hard</option>
          </select>
        </div>
      </div>

      {/* Answer Options */}
      <div className="space-y-2 pt-2">
        <label className="block text-xs font-mono text-[var(--text-secondary)]">
          Answer Options (Select correct answer):
        </label>
        <div className="space-y-2">
          {options.map((opt, i) => (
            <div key={i} className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => handleToggleCorrect(i)}
                className={`w-6 h-6 rounded flex items-center justify-center border text-xs font-bold transition-colors ${
                  opt.isCorrect
                    ? 'bg-[#15803D] text-white border-[#15803D]'
                    : 'bg-[var(--bg-surface)] border-[var(--border-default)] text-[var(--text-secondary)] hover:border-[var(--text-primary)]'
                }`}
                title="Mark as correct answer"
              >
                {opt.isCorrect ? '✓' : ''}
              </button>
              <Input
                value={opt.text}
                onChange={(e) => {
                  const val = e.target.value;
                  setOptions(options.map((o, idx) => (idx === i ? { ...o, text: val } : o)));
                }}
                placeholder={`Option ${i + 1}`}
                className="bg-[var(--bg-surface)] text-sm flex-1"
                disabled={type === 'true_false'}
              />
              {type !== 'true_false' && options.length > 2 && (
                <button
                  type="button"
                  onClick={() => removeOption(i)}
                  className="p-1 text-red-500 hover:text-red-700"
                  title="Remove Option"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              )}
            </div>
          ))}
        </div>

        {type !== 'true_false' && (
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={addOption}
            className="text-xs text-[var(--accent-primary)] hover:underline mt-1"
          >
            <Plus className="w-3 h-3 mr-1" /> Add Choice
          </Button>
        )}
      </div>

      <div>
        <label className="block text-xs font-mono text-[var(--text-secondary)] mb-1">
          Rationale / Explanation (Revealed to student after submission)
        </label>
        <textarea
          value={explanation}
          onChange={(e) => setExplanation(e.target.value)}
          rows={2}
          placeholder="Explain why the selected option is correct..."
          className="w-full bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[6px] p-2 text-xs text-[var(--text-primary)] font-mono"
        />
      </div>

      <div className="flex items-center justify-end gap-2 pt-3 border-t border-[var(--border-default)]">
        {onCancel && (
          <Button variant="outline" size="sm" onClick={onCancel} className="text-xs">
            Cancel
          </Button>
        )}
        <Button
          size="sm"
          onClick={handleSave}
          className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono"
        >
          Save Question
        </Button>
      </div>
    </div>
  );
}
