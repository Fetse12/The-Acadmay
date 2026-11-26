export function courseSubmissionGaps(course: {
  title: string;
  description: string;
  thumbnailUrl: string | null;
  priceMinor: number;
  modules: Array<{ lessons: Array<{ quiz?: { status: string } | null }> }>;
  quizIssues?: string[];
}): string[] {
  const gaps: string[] = [];
  const title = course.title.trim();
  if (title.length < 5 || title.length > 120) gaps.push('Title must be 5 to 120 characters');
  if (course.description.trim().length < 50) gaps.push('Description must be at least 50 characters');
  if (!course.thumbnailUrl) gaps.push('Thumbnail is required');
  if (!Number.isInteger(course.priceMinor) || course.priceMinor < 0) {
    gaps.push('Price must be a whole number of 0 or more');
  }
  const withLessons = course.modules.filter((module) => module.lessons.length > 0);
  if (withLessons.length === 0) gaps.push('Add at least one module with one lesson');
  for (const issue of course.quizIssues ?? []) gaps.push(issue);
  return gaps;
}
