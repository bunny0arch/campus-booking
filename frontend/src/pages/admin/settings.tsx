import { useEffect, useState } from 'react';
import { AdminShell } from '../../components/admin-shell';
import { ApiError } from '../../components/api-error';
import { apiErrorMessage, fetchJson } from '../../lib/api-fetch';

export function AdminSettingsPage() {
  const [settings, setSettings] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [editing, setEditing] = useState<string | null>(null);
  const [editValue, setEditValue] = useState('');

  useEffect(() => {
    fetchJson<unknown>('/api/admin/settings')
      .then((data) => {
        if (!Array.isArray(data)) throw new Error('The server returned unexpected settings data.');
        const map: Record<string, any> = {};
        data.forEach((s: any) => { try { map[s.key] = JSON.parse(s.value); } catch { map[s.key] = s.value; } });
        setSettings(map);
        setLoading(false);
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load platform settings.')))
      .finally(() => setLoading(false));
  }, []);

  const save = async (key: string) => {
    const value = editValue !== '' ? editValue : String(settings[key]);
    try {
      await fetchJson(`/api/admin/settings/${key}`, {
      method: 'PUT',
      body: JSON.stringify({ value }),
      });
      setEditing(null);
      setError('');
    } catch (err) {
      setError(apiErrorMessage(err, 'Could not save this setting.'));
    }
  };

  return (
    <AdminShell user={{ fullName: 'Administrator', role: 'admin' }} onLogout={() => {}}>
      <div className="max-w-3xl">
        <h1 className="font-serif text-3xl font-semibold mb-2">Platform Settings</h1>
        <p className="text-stone-600 mb-8">Configure global booking rules and platform behaviour.</p>

        {error && <ApiError message={error} />}
        {loading ? (
          <div className="h-64 flex items-center justify-center text-stone-400">Loading…</div>
        ) : !error ? (
          <div className="space-y-5">
            {Object.entries(settings).map(([key, value]) => (
              <div key={key} className="flex items-center justify-between px-4 py-4 rounded-xl border border-border bg-white">
                <div>
                  <div className="font-medium text-charcoal">{key.replace(/_/g, ' ')}</div>
                  <div className="text-xs text-stone-500 mt-1">Current: {JSON.stringify(value)}</div>
                </div>
                <div className="flex items-center gap-2">
                  {editing === key ? (
                    <div className="flex gap-2">
                      <input
                        value={editValue}
                        onChange={(e) => setEditValue(e.target.value)}
                        className="px-3 py-2 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none"
                      />
                      <button onClick={() => save(key)} className="px-3 py-2 rounded bg-terracotta text-white text-xs font-medium hover:bg-terracotta/90">Save</button>
                      <button onClick={() => setEditing(null)} className="px-3 py-2 rounded border border-border text-stone-600 hover:bg-muted text-xs">Cancel</button>
                    </div>
                  ) : (
                    <button
                      onClick={() => { setEditing(key); setEditValue(JSON.stringify(value)); }}
                      className="px-3 py-2 rounded border border-border text-xs text-stone-600 hover:bg-muted font-medium"
                    >
                      Edit
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        ) : null}
      </div>
    </AdminShell>
  );
}
