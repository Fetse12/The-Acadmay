'use client';
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { LessonEditor, type LessonData } from './lesson-editor';
import {
  Plus,
  Trash2,
  ChevronUp,
  ChevronDown,
  Edit2,
  Video,
  FileText,
  HelpCircle,
  File,
  Eye,
  CheckCircle2,
} from 'lucide-react';

export interface ModuleData {
  id?: string;
  title: string;
  position: number;
  lessons: LessonData[];
}

interface OutlineEditorProps {
  courseId: string;
  initialModules?: ModuleData[];
  onOutlineSaved?: () => void;
  /** Called immediately whenever local modules state changes (add/remove/reorder). */
  onModulesChange?: (modules: ModuleData[]) => void;
}

export function OutlineEditor({
  courseId,
  initialModules = [],
  onOutlineSaved,
  onModulesChange,
}: OutlineEditorProps) {
  const [modules, setModules] = useState<ModuleData[]>(initialModules);
  const [editingLesson, setEditingLesson] = useState<{
    moduleIdx: number;
    lessonIdx: number;
  } | null>(null);
  const [saving, setSaving] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Helper: update modules state and immediately notify parent
  const updateModules = (updated: ModuleData[]) => {
    setModules(updated);
    onModulesChange?.(updated);
  };

  // Add Module
  const handleAddModule = () => {
    const newMod: ModuleData = {
      title: `Module ${modules.length + 1}: `,
      position: modules.length,
      lessons: [],
    };
    setModules([...modules, newMod]);
    onModulesChange?.([...modules, newMod]);
  };

  // Remove Module
  const handleRemoveModule = (modIdx: number) => {
    if (!confirm('Are you sure you want to remove this module and all its lessons?')) return;
    const updated = modules.filter((_, i) => i !== modIdx).map((m, i) => ({ ...m, position: i }));
    updateModules(updated);
  };

  // Move Module
  const handleMoveModule = (modIdx: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? modIdx - 1 : modIdx + 1;
    if (targetIdx < 0 || targetIdx >= modules.length) return;
    const reordered = [...modules];
    const [moved] = reordered.splice(modIdx, 1);
    reordered.splice(targetIdx, 0, moved);
    updateModules(reordered.map((m, i) => ({ ...m, position: i })));
  };

  // Add Lesson to Module
  const handleAddLesson = (modIdx: number, type: LessonData['type'] = 'video') => {
    const updated = [...modules];
    const targetModule = updated[modIdx];
    const newLesson: LessonData = {
      title: `Lesson ${targetModule.lessons.length + 1}`,
      type,
      position: targetModule.lessons.length,
      isPreview: false,
    };
    targetModule.lessons.push(newLesson);
    updateModules(updated);
    setEditingLesson({ moduleIdx: modIdx, lessonIdx: targetModule.lessons.length - 1 });
  };

  // Remove Lesson
  const handleRemoveLesson = (modIdx: number, lessonIdx: number) => {
    const updated = [...modules];
    updated[modIdx].lessons = updated[modIdx].lessons
      .filter((_, i) => i !== lessonIdx)
      .map((l, i) => ({ ...l, position: i }));
    updateModules(updated);
    if (editingLesson?.moduleIdx === modIdx && editingLesson?.lessonIdx === lessonIdx) {
      setEditingLesson(null);
    }
  };

  // Move Lesson
  const handleMoveLesson = (modIdx: number, lessonIdx: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? lessonIdx - 1 : lessonIdx + 1;
    const lessons = modules[modIdx].lessons;
    if (targetIdx < 0 || targetIdx >= lessons.length) return;
    const updated = [...modules];
    const [moved] = updated[modIdx].lessons.splice(lessonIdx, 1);
    updated[modIdx].lessons.splice(targetIdx, 0, moved);
    updated[modIdx].lessons = updated[modIdx].lessons.map((l, i) => ({ ...l, position: i }));
    updateModules(updated);
  };

  // Save Lesson from LessonEditor
  const handleSaveLesson = (modIdx: number, lessonIdx: number, updatedLesson: LessonData) => {
    const updated = [...modules];
    updated[modIdx].lessons[lessonIdx] = updatedLesson;
    updateModules(updated);
    setEditingLesson(null);
  };

  // Save full outline to API — also syncs DB-assigned IDs back into local state
  const handleSaveOutline = async () => {
    setSaving(true);
    setSaveSuccess(false);
    setErrorMessage('');
    try {
      const res = await fetch(`/api/instructor/courses/${courseId}/outline`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ modules }),
      });
      if (!res.ok) {
        const errorData = await res.json();
        throw new Error(errorData?.error?.message || 'Failed to save curriculum outline');
      }
      const data = await res.json();
      // Sync DB-assigned IDs back so subsequent saves correctly update (not duplicate) records
      if (data?.modules) {
        updateModules(data.modules);
      }
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 3000);
      onOutlineSaved?.();
    } catch (err: unknown) {
      setErrorMessage((err as Error).message || 'Network error occurred while saving outline');
    } finally {
      setSaving(false);
    }
  };

  const getLessonIcon = (type: LessonData['type']) => {
    switch (type) {
      case 'video':
        return <Video className="w-3.5 h-3.5 text-blue-600" />;
      case 'text':
        return <FileText className="w-3.5 h-3.5 text-amber-600" />;
      case 'quiz':
        return <HelpCircle className="w-3.5 h-3.5 text-emerald-600" />;
      default:
        return <File className="w-3.5 h-3.5 text-zinc-600" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Action Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-[var(--border-default)]">
        <div>
          <h3 className="font-serif text-lg font-semibold text-[var(--text-primary)]">
            Curriculum Structure
          </h3>
          <p className="text-xs text-[var(--text-secondary)]">
            Organize modules, video lectures, articles, and quizzes in sequence.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={handleAddModule}
            className="text-xs border-[var(--border-default)] text-[var(--text-primary)]"
          >
            <Plus className="w-3.5 h-3.5 mr-1" /> Add Module
          </Button>

          <Button
            size="sm"
            onClick={handleSaveOutline}
            disabled={saving}
            className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs font-mono"
          >
            {saving ? 'Saving...' : 'Save Curriculum Outline'}
          </Button>
        </div>
      </div>

      {saveSuccess && (
        <div className="p-3 bg-[#DCFCE7] border border-[#BBF7D0] rounded-[6px] text-xs font-mono text-[#15803D] flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
          Curriculum outline synchronized successfully.
        </div>
      )}

      {errorMessage && (
        <div className="p-3 bg-[#FEE2E2] border border-[#FECACA] rounded-[6px] text-xs font-mono text-[#B91C1C]">
          {errorMessage}
        </div>
      )}

      {modules.length === 0 ? (
        <div className="p-10 border border-dashed border-[var(--border-default)] rounded-[8px] text-center bg-[var(--bg-surface)]">
          <p className="text-sm text-[var(--text-secondary)] mb-3">
            No modules added yet. Start by defining your first topic module.
          </p>
          <Button
            size="sm"
            onClick={handleAddModule}
            className="bg-[var(--accent-primary)] hover:bg-[var(--accent-hover)] text-white text-xs"
          >
            <Plus className="w-3.5 h-3.5 mr-1.5" /> Create First Module
          </Button>
        </div>
      ) : (
        <div className="space-y-6">
          {modules.map((mod, modIdx) => (
            <div
              key={mod.id || `mod-${modIdx}`}
              className="bg-[var(--bg-surface)] border border-[var(--border-default)] rounded-[8px] overflow-hidden shadow-sm"
            >
              {/* Module Header Bar */}
              <div className="bg-[var(--bg-muted)] px-4 py-3 border-b border-[var(--border-default)] flex items-center justify-between gap-3">
                <div className="flex items-center gap-2 flex-1">
                  <span className="text-xs font-mono font-bold text-[var(--accent-primary)] tabular-nums">
                    M{modIdx + 1}.
                  </span>
                  <Input
                    value={mod.title}
                    onChange={(e) => {
                      const updated = [...modules];
                      updated[modIdx].title = e.target.value;
                      setModules(updated);
                    }}
                    placeholder="Module Title (e.g. Foundations & Environment Setup)"
                    className="bg-[var(--bg-surface)] text-sm font-medium border-[var(--border-default)] h-8 max-w-md"
                  />
                </div>

                <div className="flex items-center gap-1">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleMoveModule(modIdx, 'up')}
                    disabled={modIdx === 0}
                    className="h-7 w-7 p-0 text-[var(--text-secondary)]"
                    title="Move Module Up"
                  >
                    <ChevronUp className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleMoveModule(modIdx, 'down')}
                    disabled={modIdx === modules.length - 1}
                    className="h-7 w-7 p-0 text-[var(--text-secondary)]"
                    title="Move Module Down"
                  >
                    <ChevronDown className="w-4 h-4" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRemoveModule(modIdx)}
                    className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                    title="Delete Module"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </Button>
                </div>
              </div>

              {/* Module Lessons Container */}
              <div className="p-4 space-y-3">
                {mod.lessons.length === 0 ? (
                  <p className="text-xs text-[var(--text-secondary)] italic py-2">
                    No lessons in this module. Add a lecture or quiz below.
                  </p>
                ) : (
                  <div className="space-y-2">
                    {mod.lessons.map((lesson, lessonIdx) => {
                      const isEditing =
                        editingLesson?.moduleIdx === modIdx &&
                        editingLesson?.lessonIdx === lessonIdx;

                      if (isEditing) {
                        return (
                          <LessonEditor
                            key={lesson.id || `lesson-${lessonIdx}`}
                            lesson={lesson}
                            courseId={courseId}
                            onSave={(updated) => handleSaveLesson(modIdx, lessonIdx, updated)}
                            onCancel={() => setEditingLesson(null)}
                          />
                        );
                      }

                      return (
                        <div
                          key={lesson.id || `lesson-${lessonIdx}`}
                          className="flex items-center justify-between p-3 rounded-[6px] border border-[var(--border-default)] bg-[var(--bg-canvas)] hover:border-[var(--text-secondary)] transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <span className="text-xs font-mono text-[var(--text-secondary)] tabular-nums">
                              {modIdx + 1}.{lessonIdx + 1}
                            </span>
                            <div className="p-1 rounded bg-[var(--bg-surface)] border border-[var(--border-default)]">
                              {getLessonIcon(lesson.type)}
                            </div>
                            <span className="text-sm font-medium text-[var(--text-primary)]">
                              {lesson.title}
                            </span>
                            {lesson.isPreview && (
                              <span className="text-[10px] font-mono px-1.5 py-0.5 rounded bg-blue-50 text-blue-700 border border-blue-200 flex items-center gap-1">
                                <Eye className="w-3 h-3" /> Preview
                              </span>
                            )}
                            {lesson.durationSeconds && (
                              <span className="text-[11px] font-mono text-[var(--text-secondary)]">
                                {Math.round(lesson.durationSeconds / 60)} min
                              </span>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMoveLesson(modIdx, lessonIdx, 'up')}
                              disabled={lessonIdx === 0}
                              className="h-7 w-7 p-0 text-[var(--text-secondary)]"
                            >
                              <ChevronUp className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleMoveLesson(modIdx, lessonIdx, 'down')}
                              disabled={lessonIdx === mod.lessons.length - 1}
                              className="h-7 w-7 p-0 text-[var(--text-secondary)]"
                            >
                              <ChevronDown className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() =>
                                setEditingLesson({ moduleIdx: modIdx, lessonIdx })
                              }
                              className="h-7 w-7 p-0 text-[var(--text-primary)]"
                              title="Edit Lesson"
                            >
                              <Edit2 className="w-3.5 h-3.5" />
                            </Button>
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => handleRemoveLesson(modIdx, lessonIdx)}
                              className="h-7 w-7 p-0 text-red-600 hover:text-red-700 hover:bg-red-50"
                              title="Delete Lesson"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </Button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* Add Lesson Actions */}
                <div className="flex items-center gap-2 pt-2 border-t border-[var(--border-default)]">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAddLesson(modIdx, 'video')}
                    className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add Video
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAddLesson(modIdx, 'text')}
                    className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add Text Lesson
                  </Button>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleAddLesson(modIdx, 'quiz')}
                    className="text-xs text-[var(--text-secondary)] hover:text-[var(--text-primary)]"
                  >
                    <Plus className="w-3 h-3 mr-1" /> Add Quiz
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
