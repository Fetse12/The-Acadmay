'use client';
import React, { useState } from 'react';
import {
  Users,
  Shield,
  UserX,
  UserCheck,
  BookOpen,
  PlusCircle,
  AlertTriangle,
  CheckCircle2,
  Search,
  Filter,
  Trash2,
  GraduationCap,
  ShieldAlert,
} from 'lucide-react';

export interface UserItem {
  id: string;
  name: string;
  email: string;
  role: 'student' | 'instructor' | 'admin';
  status: 'active' | 'suspended';
  createdAt: string | Date;
  enrollmentsCount?: number;
  coursesCount?: number;
  enrolledCourseTitles?: string[];
}

export interface CourseOption {
  id: string;
  title: string;
  slug: string;
}

interface UserControlCenterProps {
  initialUsers: UserItem[];
  availableCourses: CourseOption[];
}

export function UserControlCenter({ initialUsers, availableCourses }: UserControlCenterProps) {
  const [users, setUsers] = useState<UserItem[]>(initialUsers);
  const [filterRole, setFilterRole] = useState<'all' | 'student' | 'instructor' | 'suspended'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMessage, setToastMessage] = useState<{ text: string; type: 'success' | 'danger' } | null>(null);

  // Modal for granting course access
  const [selectedUserForCourse, setSelectedUserForCourse] = useState<UserItem | null>(null);
  const [selectedCourseId, setSelectedCourseId] = useState(availableCourses[0]?.id || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const showToast = (text: string, type: 'success' | 'danger' = 'success') => {
    setToastMessage({ text, type });
    setTimeout(() => setToastMessage(null), 4500);
  };

  // 1. Terminate or Suspend User Account
  const handleToggleSuspension = async (userId: string, currentStatus: string, userEmail: string) => {
    const isSuspending = currentStatus === 'active';
    const newStatus = isSuspending ? 'suspended' : 'active';

    if (isSuspending) {
      const confirmed = window.confirm(
        `Are you sure you want to terminate/suspend access for ${userEmail}? This will immediately revoke active access.`
      );
      if (!confirmed) return;
    }

    try {
      // Optimistic update
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, status: newStatus as any } : u))
      );

      await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          status: newStatus,
          reason: isSuspending ? 'Suspicious activity or policy violation' : 'Administrative reactivation',
        }),
      });

      showToast(
        isSuspending
          ? `Account for ${userEmail} terminated due to suspicious activity.`
          : `Account for ${userEmail} reactivated successfully.`,
        isSuspending ? 'danger' : 'success'
      );
    } catch {
      showToast('Status update failed', 'danger');
    }
  };

  // 2. Change Role (Promote to Instructor / Demote to Student)
  const handleChangeRole = async (userId: string, newRole: 'student' | 'instructor' | 'admin', userEmail: string) => {
    try {
      setUsers((prev) =>
        prev.map((u) => (u.id === userId ? { ...u, role: newRole } : u))
      );

      await fetch(`/api/admin/users/${userId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ role: newRole }),
      });

      showToast(`Privileges for ${userEmail} updated to ${newRole.toUpperCase()}.`);
    } catch {
      showToast('Role update failed', 'danger');
    }
  };

  // 3. Manually Grant Course Access to Paying Student
  const handleGrantAccess = async () => {
    if (!selectedUserForCourse || !selectedCourseId) return;
    setIsSubmitting(true);

    const courseObj = availableCourses.find((c) => c.id === selectedCourseId);
    const courseTitle = courseObj?.title || 'Selected Course';

    try {
      const res = await fetch('/api/admin/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId: selectedUserForCourse.id,
          courseId: selectedCourseId,
          action: 'enroll',
          reason: 'Manual activation for paying student',
        }),
      });
      const data = await res.json().catch(() => null);
      if (!res.ok) {
        throw new Error(data?.error || 'Course activation failed');
      }

      // Update local state
      setUsers((prev) =>
        prev.map((u) => {
          if (u.id === selectedUserForCourse.id) {
            const currentTitles = u.enrolledCourseTitles || [];
            return {
              ...u,
              enrollmentsCount: (u.enrollmentsCount || 0) + 1,
              enrolledCourseTitles: currentTitles.includes(courseTitle)
                ? currentTitles
                : [...currentTitles, courseTitle],
            };
          }
          return u;
        })
      );

      showToast(`Activated full access to "${courseTitle}" for ${selectedUserForCourse.name}.`);
      setSelectedUserForCourse(null);
    } catch (err: any) {
      showToast(err?.message || 'Course activation failed', 'danger');
    } finally {
      setIsSubmitting(false);
    }
  };

  // 4. Revoke Course Access
  const handleRevokeCourseAccess = async (userId: string, courseId: string, courseTitle: string, userName: string) => {
    const confirmed = window.confirm(`Revoke access to "${courseTitle}" for ${userName}?`);
    if (!confirmed) return;

    try {
      await fetch('/api/admin/enrollments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          userId,
          courseId,
          action: 'revoke',
          reason: 'Administrative revocation',
        }),
      });

      setUsers((prev) =>
        prev.map((u) => {
          if (u.id === userId) {
            return {
              ...u,
              enrollmentsCount: Math.max(0, (u.enrollmentsCount || 1) - 1),
              enrolledCourseTitles: (u.enrolledCourseTitles || []).filter((t) => t !== courseTitle),
            };
          }
          return u;
        })
      );

      showToast(`Revoked access to "${courseTitle}" for ${userName}.`, 'danger');
    } catch {
      showToast('Revocation failed', 'danger');
    }
  };

  // Filtering
  const filteredUsers = users.filter((u) => {
    const matchesSearch =
      u.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      u.email.toLowerCase().includes(searchQuery.toLowerCase());

    if (!matchesSearch) return false;

    if (filterRole === 'student') return u.role === 'student' && u.status === 'active';
    if (filterRole === 'instructor') return u.role === 'instructor' && u.status === 'active';
    if (filterRole === 'suspended') return u.status === 'suspended';
    return true;
  });

  const studentCount = users.filter((u) => u.role === 'student' && u.status === 'active').length;
  const instructorCount = users.filter((u) => u.role === 'instructor' && u.status === 'active').length;
  const suspendedCount = users.filter((u) => u.status === 'suspended').length;

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toastMessage && (
        <div
          className={`p-4 rounded-[4px] border text-xs font-semibold flex items-center justify-between shadow-subtle ${
            toastMessage.type === 'danger'
              ? 'bg-[var(--bad-50)] text-[var(--bad)] border-[var(--bad)]'
              : 'bg-[var(--ok-50)] text-[var(--ok)] border-[var(--ok)]'
          }`}
        >
          <div className="flex items-center gap-2">
            {toastMessage.type === 'danger' ? (
              <ShieldAlert className="w-4 h-4 flex-shrink-0" />
            ) : (
              <CheckCircle2 className="w-4 h-4 flex-shrink-0" />
            )}
            <span>{toastMessage.text}</span>
          </div>
          <button
            onClick={() => setToastMessage(null)}
            className="text-xs hover:opacity-75 font-bold px-2 py-0.5"
          >
            ✕
          </button>
        </div>
      )}

      {/* Control Toolbar */}
      <div className="bg-[var(--sand)] border border-[var(--sand-2)] rounded-[8px] p-4 flex flex-col md:flex-row md:items-center justify-between gap-4">
        {/* Filter Pills */}
        <div className="flex items-center gap-2 overflow-x-auto text-xs font-semibold">
          <button
            onClick={() => setFilterRole('all')}
            className={`px-3 py-1.5 rounded-[4px] border transition-colors ${
              filterRole === 'all'
                ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--brand)]'
            }`}
          >
            All Accounts ({users.length})
          </button>
          <button
            onClick={() => setFilterRole('student')}
            className={`px-3 py-1.5 rounded-[4px] border transition-colors ${
              filterRole === 'student'
                ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--brand)]'
            }`}
          >
            Paying Students ({studentCount})
          </button>
          <button
            onClick={() => setFilterRole('instructor')}
            className={`px-3 py-1.5 rounded-[4px] border transition-colors ${
              filterRole === 'instructor'
                ? 'bg-[var(--brand)] text-white border-[var(--brand)]'
                : 'bg-[var(--bg)] text-[var(--ink)] border-[var(--line)] hover:border-[var(--brand)]'
            }`}
          >
            Instructors ({instructorCount})
          </button>
          <button
            onClick={() => setFilterRole('suspended')}
            className={`px-3 py-1.5 rounded-[4px] border transition-colors ${
              filterRole === 'suspended'
                ? 'bg-[var(--bad)] text-white border-[var(--bad)]'
                : 'bg-[var(--bg)] text-[var(--bad)] border-[var(--line)] hover:border-[var(--bad)]'
            }`}
          >
            Terminated / Suspicious ({suspendedCount})
          </button>
        </div>

        {/* Search Input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-[var(--mut)] absolute left-3 top-3" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by student name or email..."
            className="w-full h-10 pl-9 pr-3 text-xs bg-[var(--bg)] border border-[#9AA3B5] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] text-[var(--ink)]"
          />
        </div>
      </div>

      {/* User Management Table */}
      <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] overflow-hidden shadow-subtle">
        <table className="w-full text-left border-collapse text-xs">
          <thead>
            <tr className="bg-[var(--brand)] text-white font-semibold">
              <th className="py-3 px-4">User Name</th>
              <th className="py-3 px-4">Email Address</th>
              <th className="py-3 px-4">Role & Privileges</th>
              <th className="py-3 px-4">Account Status</th>
              <th className="py-3 px-4">Enrolled Courses (Manual Activation)</th>
              <th className="py-3 px-4 text-right">Administrative Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[var(--line)] text-[var(--ink)]">
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan={6} className="py-8 text-center text-[var(--mut)]">
                  No accounts found matching your filter criteria.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => {
                const isSuspended = user.status === 'suspended';

                return (
                  <tr
                    key={user.id}
                    className={`hover:bg-[var(--slate-50)] transition-colors ${
                      isSuspended ? 'bg-[var(--bad-50)]/30' : ''
                    }`}
                  >
                    {/* Name */}
                    <td className="py-3.5 px-4 font-medium">
                      <span className="font-semibold text-sm text-[var(--brand)] block">
                        {user.name}
                      </span>
                      <span className="text-[10px] text-[var(--mut)]">
                        Joined {new Date(user.createdAt).toLocaleDateString()}
                      </span>
                    </td>

                    {/* Email */}
                    <td className="py-3.5 px-4 font-mono text-[var(--slate)]">
                      {user.email}
                    </td>

                    {/* Role dropdown */}
                    <td className="py-3.5 px-4">
                      <select
                        value={user.role}
                        disabled={user.role === 'admin'}
                        onChange={(e) =>
                          handleChangeRole(user.id, e.target.value as any, user.email)
                        }
                        className="text-xs bg-[var(--bg)] border border-[var(--line)] rounded-[4px] px-2 py-1 font-semibold text-[var(--ink)] focus:outline-none focus:ring-1 focus:ring-[var(--brand)]"
                      >
                        <option value="student">Student (Learner)</option>
                        <option value="instructor">Instructor (Creator)</option>
                        <option value="admin">Administrator</option>
                      </select>
                    </td>

                    {/* Status badge */}
                    <td className="py-3.5 px-4">
                      {isSuspended ? (
                        <span className="text-[11px] px-2.5 py-1 rounded-full font-semibold bg-[var(--bad-50)] text-[var(--bad)] inline-flex items-center gap-1 border border-[var(--bad)]">
                          <AlertTriangle className="w-3 h-3" /> Terminated / Suspended
                        </span>
                      ) : (
                        <span className="text-[11px] px-2.5 py-1 rounded-full font-semibold bg-[var(--ok-50)] text-[var(--ok)] inline-flex items-center gap-1">
                          <CheckCircle2 className="w-3 h-3" /> Active & Verified
                        </span>
                      )}
                    </td>

                    {/* Courses & Activation */}
                    <td className="py-3.5 px-4">
                      <div className="space-y-1.5">
                        <div className="flex flex-wrap gap-1.5">
                          {(user.enrolledCourseTitles && user.enrolledCourseTitles.length > 0) ? (
                            user.enrolledCourseTitles.map((title, idx) => (
                              <span
                                key={idx}
                                className="inline-flex items-center gap-1 bg-[var(--slate-50)] text-[var(--slate)] border border-[var(--line)] px-2 py-0.5 rounded-[4px] text-[10px]"
                              >
                                {title}
                              </span>
                            ))
                          ) : (
                            <span className="text-[11px] text-[var(--mut)]">
                              {user.enrollmentsCount || 0} tracks active
                            </span>
                          )}
                        </div>

                        {/* Grant Course Access Button for Paying Students */}
                        {user.role === 'student' && !isSuspended && (
                          <button
                            type="button"
                            onClick={() => setSelectedUserForCourse(user)}
                            className="inline-flex items-center gap-1 text-[11px] font-semibold text-[var(--brand)] hover:underline"
                          >
                            <PlusCircle className="w-3.5 h-3.5" />
                            Activate Course Access
                          </button>
                        )}
                      </div>
                    </td>

                    {/* Action Buttons */}
                    <td className="py-3.5 px-4 text-right space-x-2">
                      {/* Terminate / Suspend suspicious account */}
                      {user.role !== 'admin' && (
                        <button
                          type="button"
                          onClick={() => handleToggleSuspension(user.id, user.status, user.email)}
                          className={`text-xs font-semibold px-3 py-1.5 rounded-[4px] inline-flex items-center gap-1 transition-colors ${
                            isSuspended
                              ? 'bg-[var(--ok-50)] text-[var(--ok)] hover:bg-[var(--ok)] hover:text-white border border-[var(--ok)]'
                              : 'bg-[var(--bad-50)] text-[var(--bad)] hover:bg-[var(--bad)] hover:text-white border border-[var(--bad)]'
                          }`}
                        >
                          {isSuspended ? (
                            <>
                              <UserCheck className="w-3.5 h-3.5" /> Reactivate Account
                            </>
                          ) : (
                            <>
                              <UserX className="w-3.5 h-3.5" /> Terminate Account
                            </>
                          )}
                        </button>
                      )}
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Modal: Grant Course Access for Paying Student */}
      {selectedUserForCourse && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-[var(--bg)] border border-[var(--line)] rounded-[8px] max-w-md w-full p-6 shadow-featured space-y-5">
            <div>
              <span className="text-xs font-semibold uppercase tracking-wider text-[var(--brand)]">
                Manual Enrollment Activation
              </span>
              <h3 className="font-heading text-xl font-semibold text-[var(--brand)] mt-1">
                Grant Access for {selectedUserForCourse.name}
              </h3>
              <p className="text-xs text-[var(--mut)] mt-1">
                Activate immediate access to a curriculum track for a paying student (e.g. offline settlement, bank transfer, or corporate sponsor).
              </p>
            </div>

            <div className="space-y-1.5 text-left">
              <label className="text-xs font-semibold text-[var(--ink)] block">
                Select Course Track
              </label>
              <select
                value={selectedCourseId}
                onChange={(e) => setSelectedCourseId(e.target.value)}
                className="w-full h-11 px-3 text-xs bg-[var(--bg)] border border-[#9AA3B5] rounded-[4px] focus:outline-none focus:ring-2 focus:ring-[var(--brand)] text-[var(--ink)] font-medium"
              >
                {availableCourses.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center justify-end gap-3 pt-3 border-t border-[var(--line)]">
              <button
                type="button"
                disabled={isSubmitting}
                onClick={() => setSelectedUserForCourse(null)}
                className="text-xs font-semibold px-4 py-2 border border-[var(--line)] rounded-[4px] hover:bg-[var(--soft)] text-[var(--ink)]"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={isSubmitting}
                onClick={handleGrantAccess}
                className="text-xs font-semibold px-4 py-2 bg-[var(--brand)] hover:bg-[var(--brand-hover)] text-white rounded-[4px] transition-colors"
              >
                {isSubmitting ? 'Activating Access...' : 'Activate Course Access'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
