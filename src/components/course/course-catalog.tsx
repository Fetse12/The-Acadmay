import React from 'react';
import { CourseCard, type CourseCardProps } from './course-card';

export function CourseCatalog({ courses }: { courses: CourseCardProps[] }) {
  if (courses.length === 0) {
    return <div className="text-center py-12 text-muted-foreground">No courses found matching your criteria.</div>;
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
      {courses.map((course) => (
        <CourseCard key={course.id} {...course} />
      ))}
    </div>
  );
}
