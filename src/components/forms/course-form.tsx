'use client';
import React from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

export function CourseForm({ onSubmit }: { onSubmit?: (data: FormData) => void }) {
  return (
    <form action={onSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="title">Course Title</Label>
        <Input id="title" name="title" required placeholder="Introduction to React" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="subtitle">Subtitle</Label>
        <Input id="subtitle" name="subtitle" placeholder="Master React from scratch" />
      </div>
      <div className="space-y-2">
        <Label htmlFor="description">Description</Label>
        <textarea
          id="description"
          name="description"
          required
          rows={5}
          className="w-full border rounded-md p-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary"
          placeholder="Comprehensive description of the course..."
        />
      </div>
      <Button type="submit">Save Course</Button>
    </form>
  );
}
