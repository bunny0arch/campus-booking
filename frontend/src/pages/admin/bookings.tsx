import { useEffect, useState } from 'react';
import { AdminShell } from '../../components/admin-shell';
import { Search } from 'lucide-react';
import { ApiError } from '../../components/api-error';
import { apiErrorMessage, fetchJson } from '../../lib/api-fetch';

export function AdminBookingsPage() {
  const [bookings, setBookings] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJson<unknown>('/api/bookings/admin')
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('The server returned an unexpected reservation list.');
        setBookings(data);
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load reservations.')))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell user={{ fullName: 'Administrator', role: 'admin' }} onLogout={() => {}}>
      <div className="max-w-7xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-3xl font-semibold mb-1">Reservation Management</h1>
            <p className="text-stone-600">Browse, revoke and oversee all bookings.</p>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search by booking reference, student or resource…"
            className="w-full pl-10 pr-3 py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
          />
        </div>

        {error && <ApiError message={error} />}
        {loading ? (
          <div className="h-64 flex items-center justify-center text-stone-400">Loading…</div>
        ) : error ? null : bookings.length === 0 ? (
          <div className="p-12 rounded-xl border border-dashed border-border bg-white text-center">
            <p className="text-stone-600">No bookings found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Reference</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Student</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Resource</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Time</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium text-right">Status</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {bookings.map((b) => (
                  <tr key={b.id} className="hover:bg-muted transition">
                    <td className="py-4 text-xs font-mono text-charcoal">{b.bookingCode}</td>
                    <td className="py-4 text-sm text-charcoal">{b.userName || 'Student'}</td>
                    <td className="py-4 text-sm text-stone-600">{b.resourceName || 'Resource'}</td>
                    <td className="py-4 text-sm text-stone-600">{new Date(b.startAt).toLocaleString()}</td>
                    <td className="py-4 text-right">
                      <span
                        className={`text-xs font-medium px-2 py-1 rounded border ${statusStyle(b.status)}`}
                      >
                        {b.status}
                      </span>
                    </td>
                    <td className="py-4 text-right">
                      {b.status !== 'cancelled' && (
                        <button
                          onClick={() => {
                            const reason = prompt('Revocation reason:');
                            if (reason !== null) {
                              fetchJson(`/api/bookings/admin/${b.id}/revoke`, {
                                method: 'POST',
                                body: JSON.stringify({ reason }),
                              }).then(() => {
                                setBookings((current) => current.map((x) => x.id === b.id ? { ...x, status: 'cancelled' } : x));
                                setError('');
                              }).catch((err) => setError(apiErrorMessage(err, 'Could not revoke this reservation.')));
                            }
                          }}
                          className="text-sm text-terracotta hover:underline"
                        >
                          Revoke
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AdminShell>
  );
}

function statusStyle(status: string): string {
  const base = 'border';
  const map: Record<string, string> = {
    active: 'bg-terracotta/10 border-terracotta/20 text-terracotta-800',
    confirmed: 'bg-blue/10 border-blue/20 text-blue-800',
    pending: 'bg-amber/10 border-amber/20 text-amber-800',
    cancelled: 'bg-stone/10 border-stone/20 text-stone-600',
    completed: 'bg-sage/10 border-sage/20 text-sage-800',
    expired: 'bg-stone/10 border-stone/20 text-stone-600',
  };
  return base + ' ' + (map[status] || 'border-stone/20 text-stone-600');
}
