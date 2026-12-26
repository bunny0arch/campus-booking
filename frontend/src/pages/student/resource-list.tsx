import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { StatusMark } from '../../components/status-mark';

export function ResourceListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (category) params.set('category', category);
    setSearchParams(params);
    fetch(`/api/resources?${params.toString()}`, { credentials: 'include' })
      .then((r) => r.json())
      .then((data) => { setResources(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, [query, category]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams((prev) => { prev.set('q', query); return prev; });
  };

  return (
    <div className="min-h-screen bg-ivory">
      <nav className="sticky top-0 z-40 border-b border-border bg-paper/80 backdrop-blur">
        <div className="flex items-center justify-between px-6 py-3">
          <Link to="/student" className="flex items-center gap-2">
            <span className="font-serif font-bold text-xl text-charcoal tracking-tight">Campus<span className="text-terracotta">Connect</span></span>
          </Link>
          <div className="flex items-center gap-3">
            <Link to="/student/bookings" className="px-3 py-1.5 rounded-full border border-border bg-white text-charcoal text-sm font-medium hover:bg-muted transition">My Reservations</Link>
            <button className="px-3 py-1.5 rounded-full border border-border bg-white text-charcoal text-sm font-medium hover:bg-muted transition">Sign out</button>
          </div>
        </div>
      </nav>
      <div className="px-6 py-8 max-w-5xl mx-auto">
        <h1 className="font-serif text-3xl font-semibold mb-2">Resource Discovery</h1>
        <p className="text-stone-600 mb-6">Find and book classrooms, courts, laboratories and equipment.</p>

        <form onSubmit={handleSearch} className="flex flex-col md:flex-row gap-3 mb-6 max-w-2xl">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" aria-hidden="true" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full pl-10 pr-3 py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              placeholder="Search by name, building or code…"
            />
          </div>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value)}
            className="py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
          >
            <option value="">All categories</option>
            <option value="classrooms">Classrooms</option>
            <option value="sports-courts">Sports Courts</option>
            <option value="laboratories">Laboratories</option>
            <option value="equipment">Equipment</option>
          </select>
          <button type="submit" className="px-5 py-2.5 rounded bg-charcoal text-white font-sm hover:bg-charcoal/90 transition">Search</button>
        </form>

        {loading ? (
          <div className="h-64 flex items-center justify-center text-stone-400">Loading resources…</div>
        ) : resources.length === 0 ? (
          <div className="p-12 rounded-xl border border-dashed border-border bg-white text-center">
            <p className="text-stone-600">No resources found matching your filters.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {resources.map((r) => (
              <Link
                key={r.id}
                to={`/student/resources/${r.id}`}
                className="group block"
              >
                <div className="aspect-video overflow-hidden rounded-xl border border-border bg-white">
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <span className="text-stone-400 text-sm">{r.type.toUpperCase()}</span>
                  </div>
                  <div className="absolute inset-0 bg-gradient-to-t from-black/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition" />
                </div>
                <div className="p-4">
                  <div className="flex items-center justify-between mb-1">
                    <h3 className="font-semibold text-charcoal">{r.name}</h3>
                    <span className="text-[10px] uppercase tracking-wider font-semibold text-terracotta px-2 py-0.5 rounded border border-terracotta/30 bg-terracotta/5 text-terracotta">{r.code}</span>
                  </div>
                  <p className="text-sm text-stone-600 line-clamp-1">{r.building}{r.room ? ` &middot; Room ${r.room}` : ''}</p>
                  <div className="mt-3 flex items-center gap-2 text-xs text-stone-500">
                    <span>{r.capacity} capacity</span>
                    <span>•</span>
                    <span>{r.slotInterval} min slots</span>
                  </div>
                  <div className="mt-4 flex items-center gap-2">
                    <StatusMark status={r.isMaintenance ? 'under maintenance' : (r.isActive ? 'available' : 'blocked')} size="sm" />
                    <span className="ml-auto text-sm font-medium text-terracotta">Book now &rarr;</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
