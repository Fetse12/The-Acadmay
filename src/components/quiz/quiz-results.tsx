import React from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export function QuizResults({
  scorePercent,
  passed,
  onRetry,
}: {
  scorePercent: number;
  passed: boolean;
  onRetry?: () => void;
}) {
  return (
    <Card className="max-w-md mx-auto text-center my-8">
      <CardHeader>
        <div className="text-4xl mb-2">{passed ? '🎉' : '❌'}</div>
        <CardTitle className="text-2xl">{passed ? 'Quiz Passed!' : 'Quiz Failed'}</CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="text-4xl font-extrabold text-primary">{Math.round(scorePercent)}%</div>
        <p className="text-sm text-muted-foreground">
          {passed
            ? 'Great job! You met the passing requirements for this quiz.'
            : 'You did not achieve the required score. Review the material and try again.'}
        </p>
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            Try Again
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
