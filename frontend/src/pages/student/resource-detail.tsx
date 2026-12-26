import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useToast } from '../../components/toast';
import { Users } from 'lucide-react';
import { formatDate, formatTime, cn } from '../../lib/utils';

export function ResourceDetailPage() {
  const { id } = useParams();
  const { show } = useToast();
  const navigate = useNavigate();
  const [resource, setResource] = useState<any>(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedSlot, setSelectedSlot] = useState<any>(null);
  const [minDate, setMinDate] = useState('');

  useEffect(() => {
    const d = new Date();
    setMinDate(d.toISOString().split('T')[0]);
    setDate(d.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (id) {
      fetch(`/api/resources/${id}`, { credentials: 'include' })
        .then((r) => r.json())
        .then((data) => { setResource(data); setLoading(false); })
        .catch(() => setLoading(false));
    }
  }, [id]);

  useEffect(() => {
    if (id && date) {
      fetch(`/api/bookings/availability/${id}?date=${encodeURIComponent(date)}`, { credentials: 'include' })
        .then((r) => r.json())
        .then((data) => { setSlots(data.slots || []); })
        .catch(() => setSlots([]));
    }
  }, [id, date]);

  const handleBook = async (slot: any) => {
    setSelectedSlot(slot);
    try {
      const res = await fetch('/api/bookings', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          resourceId: id,
          startAt: slot.start,
          endAt: slot.end,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Booking failed');
      show('Booking created — confirm within 10 minutes');
      navigate(`/student/bookings`);
    } catch (err: any) {
      show(err.message, 'error');
    }
  };

  if (loading || !resource) {
    return <div className="min-h-screen flex items-center justify-center text-stone-400">Loading resource…</div>;
  }

  const today = new Date().toISOString().split('T')[0];
  const isPast = date < today;

  return (
    <div className="min-h-screen bg-ivory">
      <nav className="sticky top-0 z-40 border-b border-border bg-paper/80 backdrop-blur">
        <div className="flex items-center justify-between px-6 py-3">
          <Link to="/student/resources" className="flex items-center gap-2">
            <span className="font-serif font-bold text-xl text-charcoal tracking-tight">Campus<span className="text-terracotta">Connect</span></span>
          </Link>
          <button className="px-3 py-1.5 rounded-full border border-border bg-white text-charcoal text-sm font-medium hover:bg-muted transition">Sign out</button>
        </div>
      </nav>
      <div className="px-6 py-8 max-w-4xl mx-auto">
        <Link to="/student/resources" className="text-sm text-stone-500 hover:text-terracotta mb-6 inline-block">&larr; Back to resources</Link>

        <div className="grid lg:grid-cols-12 gap-8">
          {/* Detail */}
          <div className="lg:col-span-7">
            <div className="aspect-[4/3] overflow-hidden rounded-xl border border-border bg-white mb-4">
              <div className="w-full h-full bg-muted flex items-center justify-center text-stone-400">{resource.code}</div>
            </div>
            <h1 className="font-serif text-3xl font-semibold mb-1">{resource.name}</h1>
            <div className="flex items-center gap-2 text-sm text-stone-600 mb-1">
              <span>{resource.type.charAt(0).toUpperCase() + resource.type.slice(1)}</span>
              <span>•</span>
              <span>{resource.building}{resource.room ? ` &middot; Room ${resource.room}` : ''}</span>
            </div>
            {resource.capacity && (
              <div className="text-sm text-stone-600 mb-4"><Users className="h-4 w-4 inline mr-1" /> Capacity: {resource.capacity}</div>
            )}
            <div className="mb-6">
              <h3 className="font-semibold mb-2">Description</h3>
              <p className="text-stone-700 leading-relaxed">{resource.description || 'No description available.'}</p>
            </div>
            <div className="mb-6 p-4 rounded-xl border border-border bg-white">
              <h3 className="font-semibold mb-3">Facilities</h3>
              <div className="flex flex-wrap gap-2">
                {(resource.facilities || []).map((f: string) => (
                  <span key={f} className="px-3 py-1 rounded border border-border bg-paper text-xs text-stone-600">{f}</span>
                ))}
              </div>
            </div>
          </div>

          {/* Booking panel */}
          <div className="lg:col-span-5">
            <div className="sticky top-24">
              <div className="rounded-xl border border-border bg-white p-6">
                <h2 className="font-serif text-xl font-semibold mb-4">Book this resource</h2>

                <div className="mb-5">
                  <label className="block text-sm font-medium text-charcoal mb-2">Select date</label>
                  <input
                    type="date"
                    value={date}
                    min={minDate}
                    onChange={(e) => setDate(e.target.value)}
                    disabled={resource.isMaintenance || !resource.isActive}
                    className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
                  />
                  {resource.isMaintenance && <p className="mt-2 text-xs text-terracotta">This resource is under maintenance.</p>}
                  {!resource.isActive && <p className="mt-2 text-xs text-stone-500">This resource is currently inactive.</p>}
                </div>

                {isPast && (
                  <div className="mb-5 p-3 rounded border border-terracotta/20 bg-terracotta/5 text-xs text-terracotta">
                    Select a future date to book.
                  </div>
                )}

                {!isPast && resource.isActive && !resource.isMaintenance && (
                  <>
                    <div className="mb-4">
                      <label className="block text-sm font-medium text-charcoal mb-2">Select time slot</label>
                      {slots.length === 0 ? (
                        <p className="text-sm text-stone-500">No slots available for this date.</p>
                      ) : (
                        <div className="grid grid-cols-4 gap-2">
                          {slots.map((s) => {
                            const active = selectedSlot?.start === s.start;
                            return (
                              <button
                                key={s.start}
                                onClick={() => setSelectedSlot(s.available ? s : null)}
                                disabled={!s.available}
                                className={cn(
                                  'px-3 py-2 rounded border text-sm font-medium transition',
                                  !s.available
                                    ? 'border-stone/20 bg-stone/5 text-stone-400 cursor-not-allowed'
                                    : active
                                      ? 'border-terracotta bg-terracotta/10 text-terracotta shadow-sm'
                                      : 'border-border bg-white text-charcoal hover:border-terracotta hover:bg-terracotta/5',
                                )}
                              >
                                {formatTime(s.start)}
                                {!s.available && <span className="ml-1 text-[10px] opacity-70">{s.reason}</span>}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>

                    {selectedSlot && (
                      <div className="mt-4 p-3 rounded-xl border border-terracotta/20 bg-terracotta/5">
                        <div className="text-xs text-terracotta-700 mb-1">Selected slot</div>
                        <div className="font-semibold">{formatDate(selectedSlot.start)} &middot; {formatTime(selectedSlot.start)} – {formatTime(selectedSlot.end)}</div>
                        <div className="text-xs text-stone-600 mt-1">Duration: {Math.round((new Date(selectedSlot.end).getTime() - new Date(selectedSlot.start).getTime()) / 60000)} min</div>
                        <button
                          onClick={() => handleBook(selectedSlot)}
                          className="mt-3 w-full py-3 rounded bg-terracotta text-white font-semibold disabled:opacity-50 hover:bg-terracotta/90 transition"
                        >
                          Reserve slot
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
