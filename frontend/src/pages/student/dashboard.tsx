import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/auth-context';
import { BookOpen, Calendar, FlaskConical, Camera } from 'lucide-react';
import { formatDate, cn } from '../../lib/utils';
import { StatusMark } from '../../components/status-mark';

const CATEGORIES = [
  { slug: 'classrooms', label: 'Classrooms', icon: BookOpen },
  { slug: 'sports-courts', label: 'Sports Courts', icon: Calendar },
  { slug: 'laboratories', label: 'Laboratories', icon: FlaskConical },
  { slug: 'equipment', label: 'Equipment', icon: Camera },
];

export function StudentDashboardPage() {
const { user, logout } = useAuth();
const navigate = useNavigate();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/bookings/mine', { credentials: 'include' })
      .then((r) => (r.ok ? r.json() : []))
      .then((data) => { setBookings(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  const upcoming = bookings.filter((b) => b.status === 'confirmed' || b.status === 'pending').slice(0, 3);
  const active = bookings.filter((b) => b.status === 'active').slice(0, 3);

  return (
    <div className="min-h-screen bg-ivory">
      <nav className="sticky top-0 z-40 border-b border-border bg-paper/80 backdrop-blur">
        <div className="flex items-center justify-between px-6 py-3">
          <Link to="/student" className="flex items-center gap-2">
            <span className="font-serif font-bold text-xl text-charcoal tracking-tight">Campus<span className="text-terracotta">Connect</span></span>
          </Link>
          <button
            onClick={() => { logout(); navigate('/login'); }}
            className="px-3 py-1.5 rounded-full border border-border bg-white text-charcoal text-sm font-medium hover:bg-muted transition"
          >
            Sign out
          </button>
        </div>
      </nav>
      <div className="px-6 py-8 max-w-5xl mx-auto">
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
          {loading ? (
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
      </div>
    </div>
  );
}

function morning() {
  const h = new Date().getHours();
  if (h < 12) return 'morning';
  if (h < 17) return 'afternoon';
  return 'evening';
}
