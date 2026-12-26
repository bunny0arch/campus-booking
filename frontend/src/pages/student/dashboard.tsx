import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/auth-context';
import { BookOpen, Calendar, FlaskConical, Camera } from 'lucide-react';
import { formatDate, cn } from '../../lib/utils';
import { StatusMark } from '../../components/status-mark';
import { StudentNav } from '../../components/student-nav';
import { ApiError } from '../../components/api-error';
import { apiErrorMessage, fetchJson } from '../../lib/api-fetch';

const CATEGORIES = [
  { slug: 'classrooms', label: 'Classrooms', icon: BookOpen },
  { slug: 'sports-courts', label: 'Sports Courts', icon: Calendar },
  { slug: 'laboratories', label: 'Laboratories', icon: FlaskConical },
  { slug: 'equipment', label: 'Equipment', icon: Camera },
];

export function StudentDashboardPage() {
const { user } = useAuth();
const navigate = useNavigate();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let current = true;
    fetchJson<unknown>('/api/bookings/mine')
      .then((data) => {
        if (!current) return;
        if (!Array.isArray(data)) throw new Error('The server returned an unexpected reservation list.');
        setBookings(data);
      })
      .catch((err) => { if (current) setError(apiErrorMessage(err, 'Could not load reservations.')); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, []);

  const upcoming = bookings.filter((b) => b.status === 'confirmed' || b.status === 'pending').slice(0, 3);
  const active = bookings.filter((b) => b.status === 'active').slice(0, 3);

  return (
    <div className="min-h-screen bg-ivory">
      <StudentNav />
      <main className="student-content dashboard-content">
        <div className="mb-8">
          <h1 className="font-serif text-3xl font-semibold">Good {morning()}, {user?.fullName}</h1>
          <p className="mt-1 text-stone-600">Reserve classrooms, courts, laboratories and equipment across campus.</p>
        </div>

        <section className="mb-8">
          <h2 className="text-lg font-semibold mb-4">Explore resources</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                onClick={() => navigate(`/student/resources?category=${cat.slug}`)}
                className={cn(
                  'flex flex-col items-start gap-2 p-5 rounded-xl border border-border bg-white hover:border-terracotta hover:bg-terracotta/5 transition group',
                )}
              >
                <cat.icon className="h-5 w-5 text-stone-500 group-hover:text-terracotta transition" />
                <span className="font-semibold">{cat.label}</span>
              </button>
            ))}
          </div>
        </section>

        <section className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-serif text-xl font-semibold">Upcoming reservations</h2>
            <Link to="/student/bookings" className="text-sm text-terracotta font-medium hover:underline">View all</Link>
          </div>
          {error ? (
            <ApiError message={error} />
          ) : loading ? (
            <div className="h-32 flex items-center justify-center text-stone-400">Loading…</div>
          ) : upcoming.length === 0 ? (
            <div className="p-6 rounded-xl border border-dashed border-border bg-white text-center text-stone-500">
              No upcoming reservations. Browse resources to make your first booking.
            </div>
          ) : (
            <div className="space-y-3">
              {upcoming.map((b) => (
                <div key={b.id} className="flex items-center justify-between px-4 py-3 rounded-xl border border-border bg-white">
                  <div>
                    <div className="font-semibold">{b.resourceName || 'Resource'}</div>
                    <div className="text-sm text-stone-600">{b.resourceCode} &middot; {formatDate(b.startAt)}</div>
                  </div>
                  <StatusMark status={b.status} size="sm" />
                </div>
              ))}
            </div>
          )}
        </section>

        {active.length > 0 && (
          <section>
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-serif text-xl font-semibold">Currently in use</h2>
            </div>
            <div className="space-y-3">
              {active.map((b) => (
                <div key={b.id} className="flex items-center justify-between px-4 py-3 rounded-xl border border-terracotta/30 bg-terracotta/5">
                  <div>
                    <div className="font-semibold">{b.resourceName || 'Resource'}</div>
                    <div className="text-sm text-stone-600">Checked out &middot; {formatDate(b.startAt)}</div>
                  </div>
                  <StatusMark status="active" size="sm" />
                </div>
              ))}
            </div>
          </section>
        )}
      </main>
    </div>
  );
}

function morning() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
