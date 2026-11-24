'use client';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

export interface QuizQuestion {
  id: string;
  text: string;
  type: string;
  options: Array<{ id: string; text: string }>;
}

export function QuizRunner({
  title,
  questions,
  onSubmit,
}: {
  title: string;
  questions: QuizQuestion[];
  onSubmit: (answers: Record<string, string>) => void;
}) {
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [currentIdx, setCurrentIdx] = useState(0);

  const q = questions[currentIdx];
  if (!q) return <div>No questions available.</div>;

  const handleSelect = (optionId: string) => {
    setAnswers((prev) => ({ ...prev, [q.id]: optionId }));
  };

  const isLast = currentIdx === questions.length - 1;

  return (
    <Card className="max-w-2xl mx-auto my-8">
      <CardHeader>
        <CardTitle className="text-xl">
          {title} ({currentIdx + 1}/{questions.length})
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-6">
        <p className="font-medium text-base">{q.text}</p>
        <div className="space-y-2">
          {q.options.map((opt) => (
            <button
              key={opt.id}
              onClick={() => handleSelect(opt.id)}
              className={`w-full text-left px-4 py-3 rounded-lg border text-sm transition-colors ${
                answers[q.id] === opt.id
                  ? 'border-primary bg-primary/10 font-semibold'
                  : 'hover:bg-muted'
              }`}
            >
              {opt.text}
            </button>
          ))}
        </div>
        <div className="flex justify-between pt-4">
          <Button
            variant="outline"
            disabled={currentIdx === 0}
            onClick={() => setCurrentIdx((i) => i - 1)}
          >
            Previous
          </Button>
          {isLast ? (
            <Button onClick={() => onSubmit(answers)}>Submit Quiz</Button>
          ) : (
            <Button onClick={() => setCurrentIdx((i) => i + 1)}>Next</Button>
          )}
        </div>
      </CardContent>
    </Card>
  );
}
