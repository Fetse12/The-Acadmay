import React from 'react';
import Link from 'next/link';

export interface LessonSidebarModule {
  id: string;
  title: string;
  lessons: Array<{
    id: string;
    title: string;
    completed?: boolean;
    durationSeconds?: number | null;
  }>;
}

export function LessonSidebar({
  courseSlug,
  currentLessonId,
  modules,
}: {
  courseSlug: string;
  currentLessonId: string;
  modules: LessonSidebarModule[];
}) {
  return (
    <aside className="w-80 border-r h-full overflow-y-auto bg-muted/10 p-4">
      <h2 className="font-bold text-sm tracking-wide text-muted-foreground uppercase mb-4">
        Course Content
      </h2>
      <div className="space-y-4">
        {modules.map((m) => (
          <div key={m.id}>
            <h3 className="font-semibold text-sm mb-2">{m.title}</h3>
            <ul className="space-y-1">
              {m.lessons.map((l) => (
                <li key={l.id}>
                  <Link
                    href={`/learn/${courseSlug}/${l.id}`}
                    className={`block px-3 py-2 text-xs rounded-md transition-colors ${
                      l.id === currentLessonId
                        ? 'bg-primary text-primary-foreground font-medium'
                        : 'hover:bg-muted text-muted-foreground'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span>{l.title}</span>
                      {l.completed && <span className="text-emerald-500">✓</span>}
                    </div>
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </aside>
  );
}
