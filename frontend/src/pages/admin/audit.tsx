import { useEffect, useState } from 'react';
import { AdminShell } from '../../components/admin-shell';

export function AdminAuditPage() {
  const [logs, setLogs] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/admin/audit', { credentials: 'include' })
      .then((r) => r.ok ? r.json() : [])
      .then((data) => { setLogs(data); setLoading(false); })
      .catch(() => setLoading(false));
  }, []);

  return (
    <AdminShell user={{ fullName: 'Administrator', role: 'admin' }} onLogout={() => {}}>
      <div className="max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-3xl font-semibold mb-1">Audit Logs</h1>
            <p className="text-stone-600">Immutable record of significant platform actions.</p>
          </div>
        </div>

        {loading ? (
          <div className="h-64 flex items-center justify-center text-stone-400">Loading…</div>
        ) : logs.length === 0 ? (
          <div className="p-12 rounded-xl border border-dashed border-border bg-white text-center">
            <p className="text-stone-600">No audit events recorded yet.</p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Time</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Actor</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Action</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Target</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {logs.map((l) => (
                  <tr key={l.id} className="hover:bg-muted transition">
                    <td className="py-4 text-xs font-mono text-stone-500">{new Date(l.createdAt).toLocaleString()}</td>
                    <td className="py-4 text-sm text-charcoal">{l.actorName || l.actorId || 'System'}</td>
                    <td className="py-4 text-sm text-stone-600 font-medium">{l.action}</td>
                    <td className="py-4 text-sm text-stone-600">{l.targetType} {l.targetId ? `&middot; ${String(l.targetId).slice(0, 6)}` : ''}</td>
                    <td className="py-4 text-sm text-stone-500">{l.details ? JSON.stringify(l.details) : '—'}</td>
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
