import { useEffect, useState } from 'react';
import { AdminShell } from '../../components/admin-shell';
import { Link } from 'react-router-dom';
import { Search, Plus } from 'lucide-react';
import { ApiError } from '../../components/api-error';
import { apiErrorMessage, fetchJson } from '../../lib/api-fetch';

export function AdminResourcesPage() {
  const [resources, setResources] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJson<unknown>('/api/admin/resources')
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('The server returned an unexpected resource list.');
        setResources(data);
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load resources.')))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell user={{ fullName: 'Administrator', role: 'admin' }} onLogout={() => {}}>
      <div className="max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-3xl font-semibold mb-1">Resource Management</h1>
            <p className="text-stone-600">Create, edit and remove campus resources.</p>
          </div>
          <Link to="/admin/resources/new" className="flex items-center gap-2 px-4 py-2 rounded bg-terracotta text-white font-medium hover:bg-terracotta/90 transition">
            <Plus className="h-4 w-4" /> Add resource
          </Link>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search resources…"
            className="w-full pl-10 pr-3 py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
          />
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center text-stone-400">Loading…</div>
        ) : error ? (
          <ApiError message={error} />
        ) : resources.length === 0 ? (
          <div className="p-12 rounded-xl border border-dashed border-border bg-white text-center">
            <p className="text-stone-600">No resources found.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Resource</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Type</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Location</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium text-right">Capacity</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium text-right">Status</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {resources.map((r) => (
                  <tr key={r.id} className="hover:bg-muted transition">
                    <td className="py-4 text-charcoal font-medium">{r.name}</td>
                    <td className="py-4 text-sm text-stone-600">{r.type}</td>
                    <td className="py-4 text-sm text-stone-600">{r.building} {r.room ? `&middot; ${r.room}` : ''}</td>
                    <td className="py-4 text-sm text-stone-600 text-right">{r.capacity ?? '—'}</td>
                    <td className="py-4">
                      {r.isMaintenance ? (
                        <span className="text-xs font-medium text-stone-600 bg-stone/10 px-2 py-1 rounded">Maintenance</span>
                      ) : r.isActive ? (
                        <span className="text-xs font-medium text-sage-700 bg-sage/10 px-2 py-1 rounded">Active</span>
                      ) : (
                        <span className="text-xs font-medium text-stone-600 bg-stone/10 px-2 py-1 rounded">Inactive</span>
                      )}
                    </td>
                    <td className="py-4 text-right">
                      <button className="text-sm text-terracotta hover:underline mr-3">Edit</button>
                      <button className="text-sm text-stone-500 hover:text-terracotta">Remove</button>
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
