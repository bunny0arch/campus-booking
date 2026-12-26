import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useToast } from '../../components/toast';
import { Users } from 'lucide-react';
import { formatDate, formatTime, cn } from '../../lib/utils';
import { StudentNav } from '../../components/student-nav';
import { ApiError } from '../../components/api-error';
import { apiErrorMessage, fetchJson } from '../../lib/api-fetch';

export function ResourceDetailPage() {
  const { id } = useParams();
  const { show } = useToast();
  const navigate = useNavigate();
  const [resource, setResource] = useState<any>(null);
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [resourceError, setResourceError] = useState('');
  const [availabilityError, setAvailabilityError] = useState('');
  const [selectedSlot, setSelectedSlot] = useState<any>(null);
  const [bookingBusy, setBookingBusy] = useState(false);
  const [minDate, setMinDate] = useState('');

  useEffect(() => {
    const d = new Date();
    setMinDate(d.toISOString().split('T')[0]);
    setDate(d.toISOString().split('T')[0]);
  }, []);

  useEffect(() => {
    if (id) {
      let current = true;
      setLoading(true);
      setResourceError('');
      fetchJson<any>(`/api/resources/${id}`)
        .then((data) => {
          if (!current) return;
          const item = data?.resource ?? data;
          if (!item || typeof item !== 'object' || typeof item.name !== 'string') {
            throw new Error('The server returned invalid resource details.');
          }
          setResource(item);
        })
        .catch((err) => { if (current) setResourceError(apiErrorMessage(err, 'Could not load this resource.')); })
        .finally(() => { if (current) setLoading(false); });
      return () => { current = false; };
    }
  }, [id]);

  useEffect(() => {
    if (id && date) {
      let current = true;
      setAvailabilityError('');
      setSelectedSlot(null);
      fetchJson<any>(`/api/bookings/availability/${id}?date=${encodeURIComponent(date)}`)
        .then((data) => {
          if (!current) return;
          if (!Array.isArray(data?.slots)) throw new Error('The server returned invalid availability data.');
          setSlots(data.slots);
        })
        .catch((err) => { if (current) { setSlots([]); setAvailabilityError(apiErrorMessage(err, 'Could not load available times.')); } })
      return () => { current = false; };
    }
  }, [id, date]);

  const handleBook = async (slot: any) => {
    setSelectedSlot(slot);
    setBookingBusy(true);
    try {
      const data = await fetchJson<any>('/api/bookings', {
        method: 'POST',
        body: JSON.stringify({
          resourceId: id,
          startAt: slot.start,
          endAt: slot.end,
        }),
      });
      if (data?.error) throw new Error(data.error);
      show('Booking created — confirm within 10 minutes');
      navigate(`/student/bookings`);
    } catch (err: any) {
      show(apiErrorMessage(err, 'Booking failed. Please try again.'), 'error');
    } finally {
      setBookingBusy(false);
    }
  };

  if (loading) {
    return <div className="min-h-screen flex items-center justify-center text-stone-400">Loading resource…</div>;
  }

  if (resourceError || !resource) {
    return (
      <div className="min-h-screen bg-ivory">
        <StudentNav />
        <main className="student-content resource-detail-content space-y-4">
          <Link to="/student/resources" className="text-sm text-stone-500 hover:text-terracotta">&larr; Back to resources</Link>
          <ApiError message={resourceError || 'This resource could not be found.'} />
        </main>
      </div>
    );
  }

  const today = new Date().toISOString().split('T')[0];
  const isPast = date < today;

  return (
    <div className="min-h-screen bg-ivory">
      <StudentNav />
      <main className="student-content resource-detail-content">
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
                <ol className="booking-stepper" aria-label="Booking steps">
                  <li className="booking-step is-complete"><span className="booking-step-number">✓</span><span>Resource</span></li>
                  <li className="booking-step is-current" aria-current="step"><span className="booking-step-number">2</span><span>Choose time</span></li>
                  <li className="booking-step"><span className="booking-step-number">3</span><span>Confirm</span></li>
                </ol>

                <div className="mb-5">
                  <label htmlFor="booking-date" className="block text-sm font-medium text-charcoal mb-2">Select date</label>
                  <input
                    id="booking-date"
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
                      {availabilityError ? (
                        <ApiError message={availabilityError} />
                      ) : slots.length === 0 ? (
                        <p className="text-sm text-stone-500">No slots available for this date.</p>
                      ) : (
                        <div className="booking-time-slots grid grid-cols-4 gap-2" role="group" aria-label="Available time slots">
                          {slots.map((s) => {
                            const active = selectedSlot?.start === s.start;
                            return (
                              <button
                                type="button"
                                key={s.start}
                                aria-pressed={active}
                                onClick={() => setSelectedSlot(s.available ? s : null)}
                                disabled={!s.available || bookingBusy}
                                className={cn(
                                  'booking-time-slot px-3 py-2 rounded border text-sm font-medium transition',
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
                          type="button"
                          onClick={() => handleBook(selectedSlot)}
                          disabled={bookingBusy}
                          aria-live="polite"
                          className="mt-3 w-full py-3 rounded bg-terracotta text-white font-semibold disabled:opacity-50 hover:bg-terracotta/90 transition"
                        >
                          {bookingBusy ? 'Submitting reservation…' : 'Reserve slot'}
                        </button>
                      </div>
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
