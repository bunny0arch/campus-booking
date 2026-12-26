import { useState, useEffect } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { Search } from 'lucide-react';
import { StatusMark } from '../../components/status-mark';
import { StudentNav } from '../../components/student-nav';
import { ApiError } from '../../components/api-error';
import { apiErrorMessage, fetchJson } from '../../lib/api-fetch';
import SpotlightCard from '../../components/react-bits/spotlight-card';

export function ResourceListPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState(searchParams.get('q') || '');
  const [category, setCategory] = useState(searchParams.get('category') || '');

  useEffect(() => {
    const params = new URLSearchParams();
    if (query) params.set('q', query);
    if (category) params.set('category', category);
    setSearchParams(params);
    let current = true;
    setLoading(true);
    setError('');
    fetchJson<unknown>(`/api/resources?${params.toString()}`)
      .then((data) => {
        if (!current) return;
        if (!Array.isArray(data)) throw new Error('The server returned an unexpected resource list.');
        setResources(data);
      })
      .catch((err) => { if (current) setError(apiErrorMessage(err, 'Could not load resources.')); })
      .finally(() => { if (current) setLoading(false); });
    return () => { current = false; };
  }, [query, category]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchParams((prev) => { prev.set('q', query); return prev; });
  };

  return (
    <div className="min-h-screen bg-ivory">
      <StudentNav />
      <main className="student-content resource-discovery-content">
        <header className="resource-list-header">
          <div>
            <p className="eyebrow-label">CAMPUS SPACES & EQUIPMENT</p>
            <h1 className="font-serif text-3xl font-semibold mb-2">Resource Discovery</h1>
            <p className="text-stone-600 mb-0">Find and book classrooms, courts, laboratories and equipment.</p>
          </div>
        </header>

        <form onSubmit={handleSearch} className="resource-search flex flex-col md:flex-row gap-3 mb-6 max-w-2xl">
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
        ) : error ? (
          <ApiError message={error} />
        ) : resources.length === 0 ? (
          <div className="p-12 rounded-xl border border-dashed border-border bg-white text-center">
            <p className="text-stone-600">No resources found matching your filters.</p>
          </div>
        ) : (
          <div className="resource-grid grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {resources.map((r, index) => {
              const content = (
                <>
                  <div className="resource-card-visual"><span>{r.type.toUpperCase()}</span></div>
                  <div className="resource-card-info">
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <h3 className="font-semibold text-charcoal">{r.name}</h3>
                      <span className="resource-code text-[10px] uppercase tracking-wider font-semibold text-terracotta px-2 py-0.5 rounded border border-terracotta/30 bg-terracotta/5">{r.code}</span>
                    </div>
                    <p className="text-sm text-stone-600 line-clamp-1">{r.building}{r.room ? ` · Room ${r.room}` : ''}</p>
                    <div className="mt-3 flex items-center gap-2 text-xs text-stone-500">
                      <span>{r.capacity} capacity</span><span aria-hidden="true">•</span><span>{r.slotInterval} min slots</span>
                    </div>
                    <div className="mt-4 flex items-center gap-2">
                      <StatusMark status={r.isMaintenance ? 'under maintenance' : (r.isActive ? 'available' : 'blocked')} size="sm" />
                      <span className="ml-auto text-sm font-medium text-terracotta">View resource <span aria-hidden="true">→</span></span>
                    </div>
                  </div>
                </>
              );

              return index === 0 ? (
                <SpotlightCard key={r.id} className="resource-card-featured" theme="light" spotlightColor="#68876e" intensity={0.12} spotlightSize={230} borderGlow={0.3}>
                  <Link to={`/student/resources/${r.id}`} aria-label={`View ${r.name}, ${r.code}`}>
                    {content}
                  </Link>
                </SpotlightCard>
              ) : (
                <Link key={r.id} to={`/student/resources/${r.id}`} className="resource-card">
                  {content}
                </Link>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
}
