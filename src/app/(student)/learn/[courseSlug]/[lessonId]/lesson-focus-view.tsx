'use client';

import React, { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  CheckCircle,
  FileText,
  HelpCircle,
  Download,
  AlertCircle,
  RotateCcw,
  Award,
  CheckCircle2,
  WifiOff,
  Volume2,
} from 'lucide-react';

interface LessonItem {
  id: string;
  title: string;
  type: string;
  position: number;
  durationSeconds?: number | null;
  isPreview: boolean;
  content?: string | null;
  videoRef?: string | null;
  videoProvider?: string | null;
  attachments?: Array<{
    id: string;
    fileName: string;
    fileKey: string;
    sizeBytes: number;
  }>;
  quiz?: {
    id: string;
    title: string;
    instructions?: string | null;
    passPercent: number;
    gatingMode: string;
    maxAttempts?: number | null;
    timeLimitSeconds?: number | null;
    questions: Array<{
      id: string;
      type: string;
      text: string;
      points: number;
      explanation?: string | null;
      options: Array<{ id: string; text: string }>;
    }>;
  } | null;
}

interface ModuleItem {
  id: string;
  title: string;
  position: number;
  lessons: LessonItem[];
}

interface LessonFocusViewProps {
  course: {
    id: string;
    title: string;
    slug: string;
  };
  currentLesson: LessonItem;
  modules: ModuleItem[];
  progressPercent: number;
  initialCompleted: boolean;
  initialLastPosition: number;
  initialCompletedLessonIds?: string[];
  initialQuizAttempt?: {
    scorePercent: number;
    pointsEarned: number;
    pointsPossible: number;
    passed: boolean;
  } | null;
  initialAttemptsUsed?: number;
  initialCertificateCode?: string | null;
}

export function LessonFocusView({
  course,
  currentLesson,
  modules,
  progressPercent: initialProgressPercent,
  initialCompleted,
  initialLastPosition,
  initialCompletedLessonIds = [],
  initialQuizAttempt = null,
  initialAttemptsUsed = 0,
  initialCertificateCode = null,
}: LessonFocusViewProps) {
  const router = useRouter();
  const [isCompleted, setIsCompleted] = useState(initialCompleted);
  const [completedIds, setCompletedIds] = useState<string[]>(initialCompletedLessonIds);
  const [savingProgress, setSavingProgress] = useState(false);
  const [progressPercent, setProgressPercent] = useState(initialProgressPercent);
  const [certificateCode, setCertificateCode] = useState<string | null>(initialCertificateCode);
  const [activeTab, setActiveTab] = useState<'about' | 'quiz' | 'resources' | 'outline'>(
    currentLesson.type === 'quiz' && currentLesson.quiz ? 'quiz' : 'about',
  );

  // Low-Data Mode & Resume state
  const [dataSaver, setDataSaver] = useState(false);
  const [resumePosition, setResumePosition] = useState(initialLastPosition || 0);
  const lastSavedPosRef = useRef<number>(initialLastPosition || 0);
  const videoRefEl = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    try {
      const storedPos = localStorage.getItem(`lesson_pos_${currentLesson.id}`);
      if (storedPos) {
        const parsed = parseInt(storedPos, 10);
        if (parsed > (initialLastPosition || 0)) setResumePosition(parsed);
      }
    } catch {
      // Ignore localStorage errors
    }
  }, [currentLesson.id, initialLastPosition]);

  // Flattened lesson list for prev/next
  const allLessons = modules.flatMap((m) =>
    m.lessons.map((l) => ({ ...l, moduleTitle: m.title }))
  );
  const currentIndex = allLessons.findIndex((l) => l.id === currentLesson.id);
  const prevLesson = currentIndex > 0 ? allLessons[currentIndex - 1] : null;
  const nextLesson =
    currentIndex < allLessons.length - 1 ? allLessons[currentIndex + 1] : null;

  // Quiz interactive runner state (server-graded)
  const quiz = currentLesson.quiz;
  const [quizAnswers, setQuizAnswers] = useState<Record<string, string | string[]>>({});
  const [quizSubmitted, setQuizSubmitted] = useState(Boolean(initialQuizAttempt));
  const [quizSubmitting, setQuizSubmitting] = useState(false);
  const [quizError, setQuizError] = useState<string | null>(null);
  const [attemptsUsed, setAttemptsUsed] = useState(initialAttemptsUsed);
  const [quizScore, setQuizScore] = useState<{
    earned: number;
    total: number;
    scorePercent: number;
    passed: boolean;
    perQuestion?: Array<{ questionId: string; correct: boolean; points: number }>;
  } | null>(
    initialQuizAttempt
      ? {
          earned: initialQuizAttempt.pointsEarned,
          total: initialQuizAttempt.pointsPossible,
          scorePercent: initialQuizAttempt.scorePercent,
          passed: initialQuizAttempt.passed,
        }
      : null,
  );

  const handleOptionSelect = (questionId: string, optionId: string, type: string) => {
    if (quizSubmitted) return;
    setQuizAnswers((prev) => {
      if (type === 'multiple') {
        const current = Array.isArray(prev[questionId]) ? (prev[questionId] as string[]) : [];
        const exists = current.includes(optionId);
        return {
          ...prev,
          [questionId]: exists ? current.filter((id) => id !== optionId) : [...current, optionId],
        };
      }
      return { ...prev, [questionId]: optionId };
    });
  };

  const handleQuizSubmit = async () => {
    if (!quiz) return;
    setQuizSubmitting(true);
    setQuizError(null);

    try {
      const startRes = await fetch(`/api/quizzes/${quiz.id}/attempts`, { method: 'POST' });
      const startData = await startRes.json().catch(() => null);
      if (!startRes.ok || !startData?.attempt?.id) {
        throw new Error(startData?.error?.message || 'Could not start quiz attempt');
      }

      const answersPayload = Object.entries(quizAnswers).map(([questionId, response]) => ({
        questionId,
        response,
      }));

      const submitRes = await fetch(`/api/attempts/${startData.attempt.id}/submit`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers: answersPayload }),
      });
      const submitData = await submitRes.json().catch(() => null);
      if (!submitRes.ok) {
        throw new Error(submitData?.error?.message || 'Failed to grade quiz submission');
      }

      setQuizScore({
        earned: Number(submitData.pointsEarned ?? 0),
        total: Number(submitData.pointsPossible ?? 0),
        scorePercent: Number(submitData.scorePercent ?? 0),
        passed: Boolean(submitData.passed),
        perQuestion: submitData.perQuestion,
      });
      setQuizSubmitted(true);
      setAttemptsUsed((n) => n + 1);

      if (typeof submitData.progressPercent === 'number') {
        setProgressPercent(submitData.progressPercent);
      }
      if (submitData.passed) {
        setIsCompleted(true);
        setCompletedIds((prev) => (prev.includes(currentLesson.id) ? prev : [...prev, currentLesson.id]));
      }
      if (submitData.certificateCode) {
        setCertificateCode(submitData.certificateCode);
      }
      router.refresh();
    } catch (err: any) {
      setQuizError(err?.message || 'Unable to submit quiz right now.');
    } finally {
      setQuizSubmitting(false);
    }
  };

  const handleResetQuiz = () => {
    setQuizAnswers({});
    setQuizSubmitted(false);
    setQuizScore(null);
    setQuizError(null);
  };

  const syncVideoProgress = async (currentSec: number, durationSec: number) => {
    if (!durationSec || durationSec <= 0) return;
    const pos = Math.floor(currentSec);
    try {
      localStorage.setItem(`lesson_pos_${currentLesson.id}`, String(pos));
    } catch {
      // ignore
    }
    if (Math.abs(pos - lastSavedPosRef.current) < 15 && pos < durationSec - 5) return;
    lastSavedPosRef.current = pos;
    const watchedPercent = Math.min(100, Math.round((currentSec / durationSec) * 100));
    try {
      await fetch(`/api/lessons/${currentLesson.id}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ lastPositionSeconds: pos, watchedPercent }),
      });
    } catch {
      // ignore background save errors
    }
  };

  // Toggle lesson completion (persisted & recomputed on server)
  const handleToggleComplete = async () => {
    const nextState = !isCompleted;
    setIsCompleted(nextState);
    setSavingProgress(true);

    try {
      const res = await fetch(`/api/lessons/${currentLesson.id}/progress`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ completed: nextState }),
      });
      const data = await res.json().catch(() => null);
      if (res.ok && data) {
        if (typeof data.progressPercent === 'number') {
          setProgressPercent(data.progressPercent);
        }
        setCompletedIds((prev) =>
          nextState
            ? prev.includes(currentLesson.id)
              ? prev
              : [...prev, currentLesson.id]
            : prev.filter((id) => id !== currentLesson.id),
        );
        if (data.certificateCode) {
          setCertificateCode(data.certificateCode);
        }
        router.refresh();
      } else {
        setIsCompleted(!nextState);
      }
    } catch {
      setIsCompleted(!nextState);
    } finally {
      setSavingProgress(false);
    }
  };

  const totalLessonsCount = allLessons.length;
  const totalDurationSeconds = allLessons.reduce((acc, l) => acc + (l.durationSeconds || 600), 0);
  const totalDurationMins = Math.round(totalDurationSeconds / 60);

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body flex flex-col">
      {/* 1. Skillshare-Inspired Dark Theater Top Area */}
      <section className="bg-[#0B132B] text-white border-b border-white/10">
        {/* Navigation Bar inside Theater */}
        <div className="max-w-7xl mx-auto px-6 h-14 flex items-center justify-between border-b border-white/10 text-xs">
          <div className="flex items-center gap-3">
            <Link
              href="/dashboard"
              className="text-white/70 hover:text-white flex items-center gap-1.5 transition-colors no-underline font-semibold"
            >
              <ChevronLeft className="w-4 h-4" /> My Student Dashboard
            </Link>
            <span className="text-white/30">/</span>
            <span className="text-white/90 truncate max-w-sm hidden sm:inline">
              {course.title}
            </span>
          </div>

          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setDataSaver(!dataSaver)}
              className={`px-3 py-1 rounded-[4px] font-mono text-[11px] font-semibold flex items-center gap-1.5 transition-all ${
                dataSaver
                  ? 'bg-[var(--warn)] text-white'
                  : 'bg-white/10 text-white/80 hover:bg-white/20 border border-white/20'
              }`}
              title="Toggle low-data / audio mode to save mobile data"
            >
              <WifiOff className="w-3.5 h-3.5" />
              <span>{dataSaver ? 'Low-Data Mode ON' : 'Data Saver'}</span>
            </button>

            <span className="text-white/60 hidden md:inline">
              Lesson {currentIndex + 1} of {totalLessonsCount}
            </span>
            <button
              onClick={handleToggleComplete}
              disabled={savingProgress}
              className={`px-3.5 py-1.5 rounded-[4px] font-semibold flex items-center gap-2 transition-all ${
                isCompleted
                  ? 'bg-[var(--ok)] text-white hover:opacity-90'
                  : 'bg-white/10 text-white hover:bg-white/20 border border-white/20'
              }`}
            >
              <CheckCircle className="w-3.5 h-3.5" />
              <span>{isCompleted ? 'Marked Complete' : 'Mark as Complete'}</span>
            </button>
          </div>
        </div>

        {/* 2-Column Theater Layout (Video Left 65%, Playlist Right 35%) */}
        <div className="max-w-7xl mx-auto px-6 py-6 lg:py-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            {/* Left Column: 16:9 Video Player and Class Metadata */}
            <div className="lg:col-span-8 space-y-5">
              {/* Responsive Video Container */}
              <div className="aspect-video w-full rounded-[8px] overflow-hidden bg-black border border-white/10 shadow-2xl relative">
                {dataSaver && currentLesson.type === 'video' ? (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-4 bg-[#0F172A]">
                    <div className="w-12 h-12 rounded-full bg-[var(--warn-50)] text-[var(--warn)] flex items-center justify-center">
                      <Volume2 className="w-6 h-6" />
                    </div>
                    <div className="space-y-1">
                      <h3 className="font-heading text-lg font-semibold text-white">
                        Low-Data / Audio Mode Active
                      </h3>
                      <p className="text-xs text-white/70 max-w-sm">
                        Optimized for East African 3G/4G mobile networks. Streaming audio only to minimize bandwidth usage.
                      </p>
                    </div>
                    {currentLesson.videoRef && (currentLesson.videoRef.startsWith('/') || currentLesson.videoRef.includes('/uploads/')) ? (
                      <audio controls src={currentLesson.videoRef} className="w-full max-w-md pt-2" />
                    ) : (
                      <button
                        type="button"
                        onClick={() => setDataSaver(false)}
                        className="bg-white/10 hover:bg-white/20 text-white text-xs px-4 py-2 rounded font-semibold transition-colors"
                      >
                        Switch to Full Video Stream
                      </button>
                    )}
                  </div>
                ) : currentLesson.type === 'video' ? (() => {
                  const ref = currentLesson.videoRef || '';
                  const isDirectVideo =
                    ref.startsWith('/') ||
                    ref.endsWith('.mp4') ||
                    ref.endsWith('.webm') ||
                    ref.endsWith('.mov') ||
                    ref.includes('/uploads/');
                  const isBunny =
                    currentLesson.videoProvider === 'bunny' ||
                    ref.includes('mediadelivery.net') ||
                    ref.includes('bunny');

                  if (isDirectVideo) {
                    return (
                      <video
                        ref={videoRefEl}
                        src={ref}
                        controls
                        autoPlay={false}
                        onLoadedMetadata={(e) => {
                          const v = e.currentTarget;
                          if (resumePosition > 5 && resumePosition < (v.duration || Infinity)) {
                            v.currentTime = resumePosition;
                          }
                        }}
                        onTimeUpdate={(e) =>
                          syncVideoProgress(e.currentTarget.currentTime, e.currentTarget.duration)
                        }
                        onEnded={() => {
                          if (!isCompleted) handleToggleComplete();
                        }}
                        className="w-full h-full object-contain bg-black"
                      />
                    );
                  }

                  if (isBunny) {
                    const embedUrl = ref.startsWith('http')
                      ? ref
                      : `https://iframe.mediadelivery.net/embed/${ref}`;
                    return (
                      <iframe
                        src={embedUrl}
                        className="w-full h-full border-0"
                        allow="accelerometer; gyroscope; autoplay; encrypted-media; picture-in-picture;"
                        allowFullScreen
                      />
                    );
                  }

                  // YouTube (accepts full URL or 11-char ID)
                  let yId = ref || 'dQw4w9WgXcQ';
                  if (ref.includes('v=')) {
                    yId = ref.split('v=')[1]?.split('&')[0] || yId;
                  } else if (ref.includes('youtu.be/')) {
                    yId = ref.split('youtu.be/')[1]?.split('?')[0] || yId;
                  }

                  return (
                    <iframe
                      src={`https://www.youtube-nocookie.com/embed/${yId}?rel=0&modestbranding=1`}
                      className="w-full h-full border-0"
                      allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                      allowFullScreen
                    />
                  );
                })() : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center space-y-3 bg-[#111C35]">
                    {currentLesson.type === 'quiz' ? (
                      <HelpCircle className="w-12 h-12 text-[var(--sand)] opacity-80" />
                    ) : (
                      <FileText className="w-12 h-12 text-[var(--sand)] opacity-80" />
                    )}
                    <h3 className="font-heading text-xl text-white">
                      {currentLesson.type === 'quiz' ? 'Interactive Knowledge Self-Test' : 'Reading Dossier & Notes'}
                    </h3>
                    <p className="text-xs text-white/70 max-w-md">
                      {currentLesson.type === 'quiz'
                        ? 'Complete the companion self-test below to assess and confirm your mastery.'
                        : 'Review the technical curriculum notes and code architecture guidelines below.'}
                    </p>
                  </div>
                )}
              </div>

              {/* Video Title and Bylines (Matching Skillshare Screenshot) */}
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-semibold uppercase tracking-wider bg-[var(--brand-alt)] text-white/90 px-2 py-0.5 rounded-[4px]">
                    Core Academic Unit
                  </span>
                  <span className="text-xs text-white/60">·</span>
                  <span className="text-xs text-white/60 capitalize">{currentLesson.type} lesson</span>
                </div>

                <h1 className="font-heading text-2xl sm:text-3xl font-semibold text-white tracking-tight leading-snug">
                  {currentLesson.title}
                </h1>

                <div className="flex items-center gap-3 text-xs text-white/75 pt-1">
                  <span>Part of track: <strong className="text-white font-medium">{course.title}</strong></span>
                  <span>·</span>
                  <span>Duration: {Math.round((currentLesson.durationSeconds || 600) / 60)} minutes</span>
                </div>
              </div>
            </div>

            {/* Right Column: Skillshare-Style Playlist Drawer & Milestone Box */}
            <div className="lg:col-span-4 space-y-4">
              {/* Playlist Box */}
              <div className="bg-[#111C35] border border-white/10 rounded-[8px] overflow-hidden flex flex-col h-[420px]">
                {/* Playlist Header */}
                <div className="p-4 border-b border-white/10 flex items-center justify-between">
                  <div>
                    <h3 className="font-heading text-base font-semibold text-white">
                      {totalLessonsCount} Lessons ({totalDurationMins}m)
                    </h3>
                    <span className="text-[11px] text-white/60 block mt-0.5">
                      Curriculum Track Units
                    </span>
                  </div>
                  <span className="text-xs text-white/75 bg-white/10 px-2 py-0.5 rounded font-mono">
                    {progressPercent}% Done
                  </span>
                </div>

                {/* Playlist Lesson Items */}
                <div className="divide-y divide-white/5 overflow-y-auto flex-1">
                  {allLessons.map((lesson, idx) => {
                    const isCurrent = lesson.id === currentLesson.id;
                    const lessonDone = completedIds.includes(lesson.id);
                    const durationMins = Math.round((lesson.durationSeconds || 600) / 60);

                    return (
                      <Link
                        key={lesson.id}
                        href={`/learn/${course.slug}/${lesson.id}`}
                        className={`w-full p-3.5 flex items-center justify-between gap-3 text-xs transition-colors no-underline ${
                          isCurrent
                            ? 'bg-white/15 text-white font-semibold border-l-4 border-[var(--sand)]'
                            : 'text-white/80 hover:bg-white/5 hover:text-white'
                        }`}
                      >
                        <div className="flex items-center gap-3 truncate">
                          <span
                            className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 text-[11px] font-mono ${
                              lessonDone ? 'bg-[var(--ok)] text-white' : 'bg-white/10 text-white/75'
                            }`}
                          >
                            {lessonDone ? '✓' : idx + 1}
                          </span>
                          <span className="truncate">{lesson.title}</span>
                        </div>
                        <span className="text-[11px] font-mono text-white/50 flex-shrink-0">
                          {durationMins}:00
                        </span>
                      </Link>
                    );
                  })}
                </div>
              </div>

              {/* Milestone Box (Skillshare Badge Progress Card) */}
              <div className="bg-white text-[var(--ink)] border border-[var(--line)] rounded-[8px] p-4 shadow-subtle space-y-3">
                <div className="flex items-center gap-2 text-[var(--brand)]">
                  <Award className="w-4 h-4 text-[var(--brand)]" />
                  <span className="text-xs font-semibold uppercase tracking-wider">
                    Official Completion Milestone
                  </span>
                </div>
                <p className="text-xs text-[var(--mut)] leading-relaxed">
                  Finish all {totalLessonsCount} lesson units to earn your verifiable honors certificate.
                </p>
                <div className="flex items-center justify-between text-[11px] font-medium pt-1 border-t border-[var(--line)]">
                  <span className="text-[var(--ok)] inline-flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Study Units
                  </span>
                  <span className="text-[var(--slate)] font-semibold">→ Self-Test</span>
                  <span className="text-[var(--mut)]">→ Certificate</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 2. Crisp White Bottom Workspace with Tab Navigation */}
      <section className="bg-[var(--bg)] flex-1 max-w-7xl mx-auto w-full px-6 py-8 space-y-6">
        {/* Tab Navigation Bar (Underlined) */}
        <div className="flex items-center gap-8 border-b border-[var(--line)] text-sm font-semibold">
          <button
            onClick={() => setActiveTab('about')}
            className={`pb-3.5 transition-colors relative ${
              activeTab === 'about'
                ? 'text-[var(--brand)] border-b-2 border-[var(--brand)] font-bold'
                : 'text-[var(--mut)] hover:text-[var(--ink)]'
            }`}
          >
            Overview & Notes
          </button>

          {quiz && (
            <button
              onClick={() => setActiveTab('quiz')}
              className={`pb-3.5 transition-colors relative flex items-center gap-1.5 ${
                activeTab === 'quiz'
                  ? 'text-[var(--brand)] border-b-2 border-[var(--brand)] font-bold'
                  : 'text-[var(--mut)] hover:text-[var(--ink)]'
              }`}
            >
              <span>Companion Self-Test</span>
              {quizSubmitted && quizScore?.passed && (
                <span className="w-2 h-2 rounded-full bg-[var(--ok)]" />
              )}
            </button>
          )}

          <button
            onClick={() => setActiveTab('resources')}
            className={`pb-3.5 transition-colors relative ${
              activeTab === 'resources'
                ? 'text-[var(--brand)] border-b-2 border-[var(--brand)] font-bold'
                : 'text-[var(--mut)] hover:text-[var(--ink)]'
            }`}
          >
            Resources & Attachments ({currentLesson.attachments?.length || 0})
          </button>

          <button
            onClick={() => setActiveTab('outline')}
            className={`pb-3.5 transition-colors relative ${
              activeTab === 'outline'
                ? 'text-[var(--brand)] border-b-2 border-[var(--brand)] font-bold'
                : 'text-[var(--mut)] hover:text-[var(--ink)]'
            }`}
          >
            Syllabus Outline
          </button>
        </div>

        {/* Tab Content Display */}
        <div className="pt-2">
          {/* TAB 1: Overview & Notes */}
          {activeTab === 'about' && (
            <div className="space-y-6 max-w-4xl">
              <div className="space-y-2">
                <h2 className="font-heading text-2xl font-semibold text-[var(--brand)]">
                  About this unit
                </h2>
                <div className="reading-measure text-sm sm:text-base leading-relaxed text-[var(--ink)] space-y-4">
                  {currentLesson.content ? (
                    <div className="whitespace-pre-line font-sans">
                      {currentLesson.content}
                    </div>
                  ) : (
                    <p>
                      In this unit, we explore key architectural principles, production-grade implementations,
                      and real-world engineering practices. Follow along with the instructor demonstration, test
                      your understanding with the companion assessment, and review the source code attachments.
                    </p>
                  )}
                </div>
              </div>

              {/* Prev / Next Lesson Navigation Buttons */}
              <div className="pt-6 border-t border-[var(--line)] flex items-center justify-between">
                {prevLesson ? (
                  <Link
                    href={`/learn/${course.slug}/${prevLesson.id}`}
                    className="border border-[var(--line)] hover:bg-[var(--soft)] text-xs font-semibold px-4 py-2.5 rounded-[4px] inline-flex items-center gap-1.5 text-[var(--brand)] no-underline"
                  >
                    <ChevronLeft className="w-4 h-4" /> Previous: {prevLesson.title}
                  </Link>
                ) : (
                  <div />
                )}

                {nextLesson ? (
                  <Link
                    href={`/learn/${course.slug}/${nextLesson.id}`}
                    className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-5 py-2.5 rounded-[4px] inline-flex items-center gap-1.5 no-underline"
                  >
                    Next Unit: {nextLesson.title} <ChevronRight className="w-4 h-4" />
                  </Link>
                ) : certificateCode ? (
                  <Link
                    href={`/verify/${certificateCode}`}
                    className="bg-[var(--ok)] text-white text-xs font-semibold px-5 py-2.5 rounded-[4px] inline-flex items-center gap-1.5 no-underline"
                  >
                    <Award className="w-4 h-4" /> View Verified Certificate
                  </Link>
                ) : (
                  <Link
                    href="/certificates"
                    className="bg-[var(--ok)] text-white text-xs font-semibold px-5 py-2.5 rounded-[4px] inline-flex items-center gap-1.5 no-underline"
                  >
                    Complete Track &amp; View Certificates
                  </Link>
                )}
              </div>
            </div>
          )}

          {/* TAB 2: Quiz Runner (DESIGN.md Section 5: Sand panel with sand-2 border) */}
          {activeTab === 'quiz' && quiz && (
            <div className="bg-[var(--sand)] border border-[var(--sand-2)] rounded-[8px] p-6 lg:p-8 max-w-3xl space-y-6">
              <div className="border-b border-[var(--sand-2)] pb-4 flex items-center justify-between">
                <div>
                  <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
                    Companion Assessment
                  </span>
                  <h3 className="font-heading text-xl font-semibold text-[var(--brand)] mt-1">
                    {quiz.title}
                  </h3>
                  <p className="text-xs text-[var(--mut)] mt-1">
                    {quiz.instructions || `Pass requirement: ${quiz.passPercent}% minimum score.`}
                  </p>
                </div>

                {quizSubmitted && quizScore && (
                  <div className="text-right">
                    <span
                      className={`text-xs px-3 py-1 rounded-full font-semibold uppercase inline-flex items-center gap-1 ${
                        quizScore.passed
                          ? 'bg-[var(--ok-50)] text-[var(--ok)]'
                          : 'bg-[var(--bad-50)] text-[var(--bad)]'
                      }`}
                    >
                      {quizScore.passed ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" /> Passed ({quizScore.scorePercent}% · {quizScore.earned}/{quizScore.total})
                        </>
                      ) : (
                        <>
                          <AlertCircle className="w-3.5 h-3.5" /> Needs Review ({quizScore.scorePercent}% · {quizScore.earned}/{quizScore.total})
                        </>
                      )}
                    </span>
                  </div>
                )}
              </div>

              {quizError && (
                <div className="p-3 bg-[var(--bad-50)] border border-[var(--bad)]/30 text-[var(--bad)] text-xs rounded-[4px] flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{quizError}</span>
                </div>
              )}

              {certificateCode && (
                <div className="p-4 bg-[#DCFCE7] border border-[#BBF7D0] text-[#15803D] rounded-[6px] flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
                  <div className="flex items-center gap-2 font-semibold">
                    <Award className="w-4 h-4 shrink-0" />
                    <span>Course complete! Your verified certificate ({certificateCode}) has been issued.</span>
                  </div>
                  <Link href={`/verify/${certificateCode}`} className="font-mono font-bold underline">
                    View Certificate →
                  </Link>
                </div>
              )}

              {/* Quiz Questions */}
              <div className="space-y-6">
                {quiz.questions.map((q, qIdx) => {
                  const qFeedback = quizScore?.perQuestion?.find((item) => item.questionId === q.id);
                  return (
                  <div key={q.id} className="space-y-3">
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="text-sm font-semibold text-[var(--ink)]">
                        {qIdx + 1}. {q.text}
                      </h4>
                      {qFeedback && (
                        <span
                          className={`text-[11px] font-mono font-semibold ${
                            qFeedback.correct ? 'text-[var(--ok)]' : 'text-[var(--bad)]'
                          }`}
                        >
                          {qFeedback.correct ? `+${qFeedback.points} pts` : '0 pts'}
                        </span>
                      )}
                    </div>

                    {q.type === 'short_answer' || q.type === 'fill_blank' ? (
                      <input
                        type="text"
                        disabled={quizSubmitted}
                        value={typeof quizAnswers[q.id] === 'string' ? (quizAnswers[q.id] as string) : ''}
                        onChange={(e) =>
                          setQuizAnswers((prev) => ({ ...prev, [q.id]: e.target.value }))
                        }
                        placeholder="Type your answer..."
                        className="w-full p-3 rounded-[4px] text-xs border border-[var(--line)] bg-[var(--bg)] text-[var(--ink)]"
                      />
                    ) : (
                      <div className="space-y-2">
                        {q.options.map((opt) => {
                          const selectedVal = quizAnswers[q.id];
                          const isSelected = Array.isArray(selectedVal)
                            ? selectedVal.includes(opt.id)
                            : selectedVal === opt.id;

                          return (
                            <button
                              key={opt.id}
                              type="button"
                              disabled={quizSubmitted}
                              onClick={() => handleOptionSelect(q.id, opt.id, q.type)}
                              className={`w-full p-3.5 rounded-[4px] text-xs text-left transition-all flex items-center justify-between border ${
                                isSelected
                                  ? 'border-[var(--brand)] bg-[var(--soft)] text-[var(--brand)] font-semibold shadow-xs'
                                  : 'border-[var(--line)] bg-[var(--bg)] text-[var(--ink)] hover:border-[var(--brand)]'
                              }`}
                            >
                              <span>{opt.text}</span>
                              <div
                                className={`w-4 h-4 ${q.type === 'multiple' ? 'rounded-[3px]' : 'rounded-full'} border flex items-center justify-center flex-shrink-0 ${
                                  isSelected
                                    ? 'border-[var(--brand)] bg-[var(--brand)] text-white'
                                    : 'border-[#9AA3B5]'
                                }`}
                              >
                                {isSelected && <span className="w-1.5 h-1.5 rounded-full bg-white" />}
                              </div>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </div>
                  );
                })}
              </div>

              {/* Submit / Reset Actions */}
              <div className="pt-4 border-t border-[var(--sand-2)] flex items-center justify-between">
                {!quizSubmitted ? (
                  <button
                    type="button"
                    onClick={handleQuizSubmit}
                    disabled={quizSubmitting || Object.keys(quizAnswers).length === 0}
                    className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-5 py-2.5 rounded-[4px] transition-colors disabled:opacity-50"
                  >
                    {quizSubmitting ? 'Grading...' : 'Submit Self-Test'}
                  </button>
                ) : (
                  <div className="flex items-center gap-3">
                    {(!quiz.maxAttempts || attemptsUsed < quiz.maxAttempts) && (
                      <button
                        type="button"
                        onClick={handleResetQuiz}
                        className="border border-[var(--brand)] text-[var(--brand)] hover:bg-[var(--brand-50)] text-xs font-semibold px-4 py-2 rounded-[4px] inline-flex items-center gap-1.5 transition-colors"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Retake Assessment
                      </button>
                    )}
                    {quiz.maxAttempts && (
                      <span className="text-[11px] font-mono text-[var(--mut)]">
                        Attempts used: {attemptsUsed}/{quiz.maxAttempts}
                      </span>
                    )}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB 3: Resources & Attachments */}
          {activeTab === 'resources' && (
            <div className="space-y-4 max-w-3xl">
              <h2 className="font-heading text-xl font-semibold text-[var(--brand)]">
                Downloadable Attachments
              </h2>
              {currentLesson.attachments && currentLesson.attachments.length > 0 ? (
                <div className="divide-y divide-[var(--line)] border border-[var(--line)] rounded-[8px] bg-[var(--bg)] overflow-hidden">
                  {currentLesson.attachments.map((file) => (
                    <div key={file.id} className="p-4 flex items-center justify-between hover:bg-[var(--soft)] transition-colors">
                      <div className="flex items-center gap-3">
                        <FileText className="w-5 h-5 text-[var(--slate)]" />
                        <div>
                          <span className="text-xs font-semibold text-[var(--brand)] block">
                            {file.fileName}
                          </span>
                          <span className="text-[11px] text-[var(--mut)]">
                            {(file.sizeBytes / 1024).toFixed(0)} KB · Verified Asset
                          </span>
                        </div>
                      </div>
                      <a
                        href={`/api/attachments/${file.id}/download`}
                        className="border border-[var(--brand)] text-[var(--brand)] hover:bg-[var(--brand-50)] text-xs font-semibold px-3 py-1.5 rounded-[4px] inline-flex items-center gap-1.5 no-underline"
                      >
                        <Download className="w-3.5 h-3.5" /> Download
                      </a>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="bg-[var(--soft)] border border-[var(--line)] rounded-[8px] p-8 text-center text-xs text-[var(--mut)]">
                  No downloadable files attached to this unit.
                </div>
              )}
            </div>
          )}

          {/* TAB 4: Syllabus Outline */}
          {activeTab === 'outline' && (
            <div className="space-y-4 max-w-3xl">
              <h2 className="font-heading text-xl font-semibold text-[var(--brand)]">
                Full Curriculum Breakdown
              </h2>
              <div className="space-y-3">
                {modules.map((mod, mIdx) => (
                  <div key={mod.id} className="border border-[var(--line)] rounded-[8px] bg-[var(--bg)] p-4 space-y-2">
                    <h3 className="font-heading text-base font-semibold text-[var(--brand)]">
                      Module {mIdx + 1}: {mod.title}
                    </h3>
                    <div className="divide-y divide-[var(--line)] pt-1 text-xs">
                      {mod.lessons.map((les) => (
                        <div key={les.id} className="py-2 flex items-center justify-between">
                          <span className={les.id === currentLesson.id ? 'font-bold text-[var(--brand)]' : 'text-[var(--ink)]'}>
                            {les.title}
                          </span>
                          <span className="text-[var(--mut)] font-mono">
                            {Math.round((les.durationSeconds || 600) / 60)} min
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
