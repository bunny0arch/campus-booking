import { useEffect, useState } from 'react';
import { StudentNav } from '../../components/student-nav';
import { ApiError } from '../../components/api-error';
import { apiErrorMessage, fetchJson } from '../../lib/api-fetch';

export function ProfilePage() {
  const [user, setUser] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJson<any>('/api/auth/me')
      .then((data) => {
        if (!data?.user || typeof data.user.fullName !== 'string') throw new Error('The server returned invalid profile data.');
        setUser(data.user);
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load your profile.')))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <div className="min-h-screen flex items-center justify-center text-stone-400">Loading profile…</div>;
  if (!user) return <div className="min-h-screen bg-ivory"><StudentNav /><main className="student-content profile-content"><ApiError message={error || 'Profile unavailable.'} /></main></div>;

  return (
    <div className="min-h-screen bg-ivory">
      <StudentNav />
      <main className="student-content profile-content">
        <h1 className="font-serif text-3xl font-semibold mb-2">Profile</h1>
        <div className="rounded-xl border border-border bg-white p-6">
          <div className="flex items-center gap-4 mb-6">
            <div className="h-14 w-14 rounded-full border border-border bg-paper flex items-center justify-center text-terracotta font-semibold">
              {user.fullName.charAt(0)}
            </div>
            <div>
              <h2 className="font-semibold text-charcoal">{user.fullName}</h2>
              <p className="text-sm text-stone-600">{user.role}</p>
            </div>
          </div>
          <dl className="space-y-4">
            <div className="flex items-start gap-4">
              <dt className="w-24 text-sm text-stone-500 font-medium">Email</dt>
              <dd className="text-sm text-charcoal">{user.email}</dd>
            </div>
            {user.studentId && (
              <div className="flex items-start gap-4">
                <dt className="w-24 text-sm text-stone-500 font-medium">Student ID</dt>
                <dd className="text-sm text-charcoal">{user.studentId}</dd>
              </div>
            )}
            {user.department && (
              <div className="flex items-start gap-4">
                <dt className="w-24 text-sm text-stone-500 font-medium">Department</dt>
                <dd className="text-sm text-charcoal">{user.department}</dd>
              </div>
            )}
            {user.academicYear !== undefined && (
              <div className="flex items-start gap-4">
                <dt className="w-24 text-sm text-stone-500 font-medium">Academic Year</dt>
                <dd className="text-sm text-charcoal">Year {user.academicYear}</dd>
              </div>
            )}
            <div className="flex items-start gap-4">
              <dt className="w-24 text-sm text-stone-500 font-medium">Booking privileges</dt>
              <dd className="text-sm font-medium">{user.bookingSuspended ? <span className="text-terracotta">Suspended</span> : <span className="text-sage-700">Active</span>}</dd>
            </div>
          </dl>
        </div>
        <p className="mt-6 text-xs text-stone-400">Account settings and preferences coming soon.</p>
      </main>
    </div>
  );
}
