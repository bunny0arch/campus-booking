import { useEffect, useState } from 'react';
import { useToast } from '../../components/toast';
import { StatusMark } from '../../components/status-mark';
import { formatDateTime, cn } from '../../lib/utils';
import { StudentNav } from '../../components/student-nav';
import { ApiError } from '../../components/api-error';
import { apiErrorMessage, fetchJson } from '../../lib/api-fetch';

export function MyBookingsPage() {
  const { show } = useToast();
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState('all');

  useEffect(() => {
    const params = new URLSearchParams();
    if (filter !== 'all') params.set('status', filter);
    let current = true;
    setLoading(true);
    setError('');
    fetchJson<unknown>(`/api/bookings/mine${params.toString() ? '?' + params.toString() : ''}`)
      .then((data) => {
        if (!current) return;
        if (!Array.isArray(data)) throw new Error('The server returned an unexpected reservation list.');
        setBookings(data);
      })
      .catch((err) => { if (current) setError(apiErrorMessage(err, 'Could not load reservations.')); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [filter]);

  const handleCancel = async (id: string, reason: string) => {
    try {
      await fetchJson(`/api/bookings/mine/${id}/cancel`, {
        method: 'POST',
        body: JSON.stringify({ reason }),
      });
      show('Booking cancelled');
      setBookings((current) => current.map((b) => b.id === id ? { ...b, status: 'cancelled' } : b));
    } catch (err: any) {
      show(apiErrorMessage(err, 'Cancellation failed.'), 'error');
    }
  };

  const filtered = filter === 'all' ? bookings : bookings.filter((b) => b.status === filter);

  return (
    <div className="min-h-screen bg-ivory">
      <StudentNav />
      <main className="student-content reservations-content">
        <h1 className="font-serif text-3xl font-semibold mb-2">My Reservations</h1>
        <p className="text-stone-600 mb-6">Manage your upcoming and past bookings.</p>

        <div className="booking-filter-list flex gap-2 mb-6" role="group" aria-label="Filter reservations by status">
          {['all', 'pending', 'confirmed', 'active', 'completed', 'cancelled', 'expired'].map((f) => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              aria-pressed={filter === f}
              className={cn(
                'px-3 py-1.5 rounded-full text-sm font-medium border transition',
                filter === f
                  ? 'bg-terracotta border-terracotta text-white'
                  : 'border-border bg-white text-stone-600 hover:bg-muted',
              )}
            >
              {f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {error ? (
          <ApiError message={error} />
        ) : loading ? (
          <div className="h-64 flex items-center justify-center text-stone-400">Loading reservations…</div>
        ) : filtered.length === 0 ? (
          <div className="p-12 rounded-xl border border-dashed border-border bg-white text-center">
            <p className="text-stone-600">No {filter === 'all' ? 'reservations' : filter + ' reservations'} found.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {filtered.map((b) => (
              <div key={b.id} className="reservation-ticket flex items-center justify-between px-4 py-4 rounded-xl border border-border bg-white">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-semibold">{b.resourceName || 'Resource'}</h3>
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-terracotta px-2 py-0.5 rounded border border-terracotta/30 bg-terracotta/5 text-terracotta">{b.resourceCode}</span>
                  </div>
                  <div className="text-sm text-stone-600">{b.resourceType} &middot; {b.building}{b.room ? ` &middot; ${b.room}` : ''}</div>
                  <div className="mt-2 text-sm font-medium">{formatDateTime(b.startAt)} &middot; {b.durationMin} min</div>
                  {b.bookingCode && <div className="mt-1 text-xs text-stone-500">Reference: {b.bookingCode}</div>}
                </div>
                <div className="flex items-center gap-2">
                  <StatusMark status={b.status} size="sm" />
                  {b.status === 'confirmed' || b.status === 'pending' ? (
                    <button
                      onClick={() => {
                        const reason = prompt('Reason for cancellation:');
                        if (reason !== null) handleCancel(b.id, reason);
                      }}
                      className="px-3 py-1.5 rounded border border-terracotta/30 text-terracotta text-xs font-medium hover:bg-terracotta/5 transition"
                    >
                      Cancel
                    </button>
                  ) : null}
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
