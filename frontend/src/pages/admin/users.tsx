import { useEffect, useState } from 'react';
import { AdminShell } from '../../components/admin-shell';
import { Search } from 'lucide-react';
import { ApiError } from '../../components/api-error';
import { apiErrorMessage, fetchJson } from '../../lib/api-fetch';

export function AdminUsersPage() {
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJson<unknown>('/api/admin/users')
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('The server returned an unexpected user list.');
        setUsers(data);
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load students.')))
      .finally(() => setLoading(false));
  }, []);

  const handleSuspend = async (id: string) => {
    const reason = prompt('Suspension reason:');
    const until = prompt('Suspended until (YYYY-MM-DDTHH:mm) or leave blank:');
    if (reason === null) return;
    try {
      await fetchJson(`/api/admin/users/${id}/suspend`, {
      method: 'POST',
      body: JSON.stringify({ reason, suspendedUntil: until || undefined }),
      });
      setUsers((current) => current.map((u) => u.id === id ? { ...u, bookingSuspended: true } : u));
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not suspend this student.'));
    }
  };

  const handleReinstate = async (id: string) => {
    try {
      await fetchJson(`/api/admin/users/${id}/reinstate`, { method: 'POST' });
      setUsers((current) => current.map((u) => u.id === id ? { ...u, bookingSuspended: false } : u));
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not reinstate this student.'));
    }
  };

  return (
    <AdminShell user={{ fullName: 'Administrator', role: 'admin' }} onLogout={() => {}}>
      <div className="max-w-5xl">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="font-serif text-3xl font-semibold mb-1">Student Management</h1>
            <p className="text-stone-600">Manage accounts and booking privileges.</p>
          </div>
        </div>

        <div className="relative mb-6">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" aria-hidden="true" />
          <input
            type="text"
            placeholder="Search students by name, email or student ID…"
            className="w-full pl-10 pr-3 py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
          />
        </div>

        {error && <ApiError message={error} />}
        {loading ? (
          <div className="h-64 flex items-center justify-center text-stone-400">Loading…</div>
        ) : !error ? (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-border">
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Student</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Email / ID</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium">Department</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium text-right">Role</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium text-right">Privileges</th>
                  <th className="pb-3 text-xs uppercase tracking-wider text-stone-400 font-medium text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {users.map((u) => (
                  <tr key={u.id} className="hover:bg-muted transition">
                    <td className="py-4 text-charcoal font-medium">{u.fullName}</td>
                    <td className="py-4 text-sm text-stone-600">{u.email}<br className="hidden sm:block" /><span className="text-xs text-stone-400">{u.studentId}</span></td>
                    <td className="py-4 text-sm text-stone-600">{u.department || '—'}</td>
                    <td className="py-4 text-sm text-stone-600 text-right">{u.role}</td>
                    <td className="py-4 text-right">
                      {u.bookingSuspended ? (
                        <span className="text-xs font-medium text-terracotta bg-terracotta/10 px-2 py-1 rounded">Suspended</span>
                      ) : (
                        <span className="text-xs font-medium text-sage-700 bg-sage/10 px-2 py-1 rounded">Active</span>
                      )}
                    </td>
                    <td className="py-4 text-right">
                      {u.bookingSuspended ? (
                        <button onClick={() => handleReinstate(u.id)} className="text-sm text-sage-700 hover:underline mr-3">Reinstate</button>
                      ) : (
                        <button onClick={() => handleSuspend(u.id)} className="text-sm text-terracotta hover:underline mr-3">Suspend</button>
                      )}
                      <button className="text-sm text-stone-500 hover:text-terracotta">View</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : null}
      </div>
    </AdminShell>
  );
}
