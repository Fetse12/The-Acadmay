import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { Users, Shield, ArrowLeft } from 'lucide-react';
import { UserControlCenter } from '@/components/admin/user-control-center';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'User Management & Access Control | Timhirt Admin' };

const DEMO_COURSES = [
  { id: 'demo-course-1', title: 'Full-Stack Web Development with Next.js & PostgreSQL', slug: 'nextjs-fullstack' },
  { id: 'demo-course-2', title: 'Fintech & Payment Integration with Chapa & Telebirr', slug: 'fintech-payments' },
  { id: 'demo-course-3', title: 'Cloud-Native Distributed Systems with Go & Kubernetes', slug: 'cloud-native-go' },
];

const DEMO_ADMIN_USERS: any[] = [
  {
    id: 'demo-student-id',
    name: 'Abebe Bekele',
    email: 'student@academy.com',
    role: 'student',
    status: 'active',
    createdAt: new Date('2026-09-01'),
    enrollmentsCount: 2,
    enrolledCourseTitles: [
      'Full-Stack Web Development with Next.js & PostgreSQL',
      'Fintech & Payment Integration with Chapa & Telebirr',
    ],
  },
  {
    id: 'demo-instructor-id',
    name: 'Sara Tadesse',
    email: 'instructor@academy.com',
    role: 'instructor',
    status: 'active',
    createdAt: new Date('2026-08-15'),
    enrollmentsCount: 0,
    coursesCount: 2,
    enrolledCourseTitles: [],
  },
  {
    id: 'demo-admin-id',
    name: 'System Admin',
    email: 'admin@academy.com',
    role: 'admin',
    status: 'active',
    createdAt: new Date('2026-01-01'),
    enrollmentsCount: 0,
    coursesCount: 0,
    enrolledCourseTitles: [],
  },
  {
    id: 'demo-user-4',
    name: 'Dawit Haile',
    email: 'dawit@academy.com',
    role: 'instructor',
    status: 'active',
    createdAt: new Date('2026-10-05'),
    enrollmentsCount: 0,
    coursesCount: 1,
    enrolledCourseTitles: [],
  },
  {
    id: 'demo-user-5',
    name: 'Marta Kebede (Flagged Account)',
    email: 'marta.flagged@gmail.com',
    role: 'student',
    status: 'suspended',
    createdAt: new Date('2026-11-01'),
    enrollmentsCount: 1,
    enrolledCourseTitles: ['Full-Stack Web Development with Next.js & PostgreSQL'],
  },
];

export default async function AdminUsersPage() {
  const admin = await getCurrentUser();
  if (!admin?.id || admin.role !== 'admin') {
    redirect('/dashboard');
  }

  let users: any[] = [];
  let courses: any[] = [];
  let dbConnected = false;

  try {
    const [dbUsers, dbCourses] = await Promise.all([
      db.user.findMany({
        orderBy: { createdAt: 'desc' },
        take: 100,
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          status: true,
          createdAt: true,
          enrollments: {
            where: { status: { in: ['active', 'completed'] } },
            include: { course: { select: { title: true } } },
          },
        },
      }),
      db.course.findMany({
        where: { deletedAt: null },
        select: { id: true, title: true, slug: true },
        orderBy: { title: 'asc' },
      }),
    ]);

    dbConnected = true;
    users = dbUsers.map((u: any) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      role: u.role,
      status: u.status,
      createdAt: u.createdAt,
      enrollmentsCount: u.enrollments?.length || 0,
      enrolledCourseTitles: (u.enrollments || []).map((e: any) => e.course.title),
    }));
    courses = dbCourses;
  } catch {
    // Database offline fallback
  }

  if (!dbConnected) {
    if (users.length === 0) users = DEMO_ADMIN_USERS;
    if (courses.length === 0) courses = DEMO_COURSES;
  }

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-8">
        {/* Header per DESIGN.md Section 4 */}
        <div className="border-b border-[var(--line)] pb-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-xs text-[var(--slate)] mb-1">
              <Link href="/admin" className="hover:underline flex items-center gap-1">
                <ArrowLeft className="w-3.5 h-3.5" /> Operations Console
              </Link>
              <span>/</span>
              <span>Identity & Access Control</span>
            </div>
            <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[var(--brand)] tracking-tight">
              User Accounts & Security Governance
            </h1>
            <p className="text-sm text-[var(--mut)] mt-1">
              Manually activate paying students for immediate course access, suspend or terminate accounts displaying suspicious activity, and manage instructor privileges.
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              href="/admin/courses"
              className="text-xs font-semibold border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2 rounded-[4px] hover:bg-[var(--brand-50)] text-[var(--brand)] no-underline"
            >
              Curriculum Moderation
            </Link>
          </div>
        </div>

        {/* User Control Center Interactive Dashboard */}
        <UserControlCenter
          initialUsers={users}
          availableCourses={courses}
        />
      </div>
    </div>
  );
}
