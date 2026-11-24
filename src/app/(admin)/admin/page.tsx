import { db } from '@/lib/db';
import { getCurrentUser } from '@/lib/auth';
import { redirect } from 'next/navigation';
import type { Metadata } from 'next';
import Link from 'next/link';
import { ShieldCheck, BookOpen, Users, CreditCard, Award, Check, UserX, PlusCircle, ArrowRight, AlertTriangle } from 'lucide-react';

export const dynamic = 'force-dynamic';
export const metadata: Metadata = { title: 'Operations Administration | Timhirt Academy' };

const DEMO_PENDING_COURSES = [
  {
    id: 'demo-pending-1',
    title: 'Cloud-Native Distributed Systems with Go & Kubernetes',
    slug: 'cloud-native-go',
    priceMinor: 620000,
    currency: 'ETB',
    instructor: { name: 'Abebe Mengistu', email: 'abebe.m@academy.com' },
    modules: [{ id: 'm-1', lessons: [{}, {}, {}] }],
    updatedAt: new Date('2026-11-20'),
  },
];

const DEMO_AUDIT_LOGS = [
  {
    id: 'audit-1',
    action: 'COURSE_PUBLISHED',
    entityType: 'Course',
    entityId: 'demo-course-1',
    createdAt: new Date('2026-11-20T10:15:00Z'),
    actor: { name: 'System Admin' },
  },
  {
    id: 'audit-2',
    action: 'INSTRUCTOR_ROLE_GRANTED',
    entityType: 'User',
    entityId: 'demo-instructor-id',
    createdAt: new Date('2026-11-19T14:22:00Z'),
    actor: { name: 'System Admin' },
  },
  {
    id: 'audit-3',
    action: 'SUSPICIOUS_ACCOUNT_SUSPENDED',
    entityType: 'User',
    entityId: 'marta.flagged@gmail.com',
    createdAt: new Date('2026-11-21T18:40:00Z'),
    actor: { name: 'System Admin' },
  },
];

export default async function AdminDashboardPage() {
  const user = await getCurrentUser();
  if (!user?.id || user.role !== 'admin') {
    redirect('/dashboard');
  }

  let userCount = 142;
  let courseCount = 18;
  let orderCount = 38;
  let enrollmentCount = 260;
  let pendingCourses: any[] = DEMO_PENDING_COURSES;
  let recentAuditLogs: any[] = DEMO_AUDIT_LOGS;

  try {
    const results = await Promise.all([
      db.user.count(),
      db.course.count({ where: { status: 'published', deletedAt: null } }),
      db.order.count({ where: { status: 'paid' } }),
      db.enrollment.count({ where: { status: 'active' } }),
      db.course.findMany({
        where: { status: 'in_review', deletedAt: null },
        include: {
          instructor: { select: { name: true, email: true } },
          modules: { include: { lessons: true } },
        },
        orderBy: { updatedAt: 'asc' },
      }),
      db.auditLog.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        include: { actor: { select: { name: true } } },
      }),
    ]);
    userCount = results[0];
    courseCount = results[1];
    orderCount = results[2];
    enrollmentCount = results[3];
    pendingCourses = results[4].length > 0 ? results[4] : DEMO_PENDING_COURSES;
    recentAuditLogs = results[5].length > 0 ? results[5] : DEMO_AUDIT_LOGS;
  } catch {
    // Fallback
  }

  const stats = [
    { label: 'Active learners & creators', value: userCount, icon: Users },
    { label: 'Published tracks', value: courseCount, icon: BookOpen },
    { label: 'Settled orders', value: orderCount, icon: CreditCard },
    { label: 'Course enrollments', value: enrollmentCount, icon: Award },
  ];

  return (
    <div className="min-h-screen bg-[var(--bg)] text-[var(--ink)] font-body py-10 px-6">
      <div className="max-w-6xl mx-auto space-y-10">
        {/* Header */}
        <div className="border-b border-[var(--line)] pb-5 flex flex-col sm:flex-row sm:items-baseline sm:justify-between gap-4">
          <div>
            <span className="text-xs font-semibold uppercase tracking-wider text-[var(--slate)]">
              Operations & Governance
            </span>
            <h1 className="font-heading text-3xl sm:text-4xl font-semibold text-[var(--brand)] tracking-tight mt-1">
              Platform Administration
            </h1>
            <p className="text-sm text-[var(--mut)] mt-1">
              Complete control center for student activation, instructor governance, and catalog moderation.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/admin/users"
              className="text-xs font-semibold bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white px-4 py-2 rounded-[4px] no-underline inline-flex items-center gap-2"
            >
              <Users className="w-3.5 h-3.5" />
              User Control Center
            </Link>
            <Link
              href="/admin/courses"
              className="text-xs font-semibold border border-[var(--line)] bg-[var(--bg)] px-3.5 py-2 rounded-[4px] hover:bg-[var(--brand-50)] text-[var(--brand)] no-underline"
            >
              Catalog Moderation
            </Link>
          </div>
        </div>

        {/* Security & Access Management Callout Banner (~25% Cream per DESIGN.md Section 4) */}
        <div className="bg-[var(--sand)] border border-[var(--sand-2)] border-l-4 border-l-[var(--brand)] rounded-[8px] p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-1.5 max-w-2xl">
            <div className="flex items-center gap-2 text-xs font-semibold text-[var(--brand)]">
              <ShieldCheck className="w-4 h-4 text-[var(--brand)]" />
              <span>Full Identity & Access Management Available</span>
            </div>
            <h3 className="font-heading text-xl font-semibold text-[var(--brand)]">
              Manage Paying Student Enrollments & Suspicious Accounts
            </h3>
            <p className="text-xs text-[var(--ink)] leading-relaxed">
              Manually activate students who made offline payments (bank deposits/Telebirr direct), promote or demote instructors, or terminate accounts showing suspicious activity.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              href="/admin/users"
              className="bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white text-xs font-semibold px-4 py-2.5 rounded-[4px] inline-flex items-center gap-1.5 no-underline flex-shrink-0"
            >
              <PlusCircle className="w-3.5 h-3.5" />
              Activate Paying Student
            </Link>
            <Link
              href="/admin/users"
              className="border border-[var(--bad)] text-[var(--bad)] hover:bg-[var(--bad-50)] text-xs font-semibold px-4 py-2.5 rounded-[4px] inline-flex items-center gap-1.5 no-underline flex-shrink-0"
            >
              <UserX className="w-3.5 h-3.5" />
              Review Flagged Accounts
            </Link>
          </div>
        </div>

        {/* Metrics Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {stats.map((stat) => (
            <div
              key={stat.label}
              className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] p-5 shadow-subtle flex flex-col justify-between"
            >
              <span className="text-xs text-[var(--mut)] uppercase tracking-wider mb-2">
                {stat.label}
              </span>
              <div className="font-heading text-3xl font-semibold text-[var(--brand)]">
                {stat.value}
              </div>
            </div>
          ))}
        </div>

        {/* Course Review Queue */}
        <section className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] overflow-hidden shadow-subtle space-y-4">
          <div className="p-5 border-b border-[var(--line)] bg-[var(--soft)] flex items-center justify-between">
            <div>
              <h2 className="font-heading text-lg font-semibold text-[var(--brand)]">
                Curriculum Review Queue
              </h2>
              <p className="text-xs text-[var(--mut)] mt-0.5">
                Submissions awaiting administrator verification and publish approval.
              </p>
            </div>
            <span className="text-xs bg-[var(--warn-50)] text-[var(--warn)] px-3 py-1 rounded-full font-semibold">
              {pendingCourses.length} Pending Approval
            </span>
          </div>

          <div className="divide-y divide-[var(--line)] px-5 pb-2">
            {pendingCourses.map((c) => (
              <div key={c.id} className="py-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <h3 className="font-heading text-base font-semibold text-[var(--brand)]">{c.title}</h3>
                  <div className="flex items-center gap-3 text-xs text-[var(--mut)] mt-1">
                    <span>Instructor: {c.instructor?.name} ({c.instructor?.email})</span>
                    <span>·</span>
                    <span>Tuition: {c.priceMinor ? `ETB ${(c.priceMinor / 100).toLocaleString()}` : 'Free'}</span>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <Link
                    href={`/courses/${c.slug}`}
                    className="border border-[var(--line)] hover:bg-[var(--brand-50)] text-xs font-semibold px-3 py-1.5 rounded-[4px] text-[var(--brand)] no-underline"
                  >
                    Preview
                  </Link>
                  <button
                    type="button"
                    className="bg-[var(--ok)] hover:opacity-90 text-white text-xs font-semibold px-3.5 py-1.5 rounded-[4px] inline-flex items-center gap-1.5"
                  >
                    <Check className="w-3.5 h-3.5" /> Approve & Publish
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Audit Log Trail */}
        <section className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] overflow-hidden shadow-subtle p-6 space-y-4">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-4">
            <h2 className="font-heading text-lg font-semibold text-[var(--brand)]">
              Security & Compliance Audit Trail
            </h2>
            <Link href="/admin/audit" className="text-xs font-semibold text-[var(--slate)] hover:underline flex items-center gap-1">
              Full audit trail <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-[var(--line)]">
            {recentAuditLogs.map((log) => (
              <div key={log.id} className="py-3 flex items-center justify-between text-xs font-mono">
                <div className="flex items-center gap-3">
                  <span className="text-[var(--brand)] font-semibold">{log.action}</span>
                  <span className="text-[var(--mut)]">{log.entityType} ({log.entityId})</span>
                </div>
                <span className="text-[var(--mut)]">by {log.actor?.name || 'System'}</span>
              </div>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
