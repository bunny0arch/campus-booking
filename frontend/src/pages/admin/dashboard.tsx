import { useEffect, useState } from 'react';
import { AdminShell } from '../../components/admin-shell';
import { Link } from 'react-router-dom';
import { Building, Calendar, AlertCircle, Clock, Users } from 'lucide-react';
import { ApiError } from '../../components/api-error';
import { apiErrorMessage, fetchJson } from '../../lib/api-fetch';

const KPI = [
  { label: 'Total resources', value: '--', icon: Building },
  { label: 'Active reservations', value: '--', icon: Calendar },
  { label: 'Upcoming', value: '--', icon: Clock },
  { label: 'Overdue', value: '--', icon: AlertCircle },
  { label: 'Maintenance', value: '--', icon: AlertCircle },
];

export function AdminDashboardPage() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    fetchJson<any>('/api/bookings/stats')
      .then((data) => {
        if (!data || typeof data !== 'object' || Array.isArray(data)) throw new Error('The server returned invalid dashboard data.');
        setStats(data);
      })
      .catch((err) => setError(apiErrorMessage(err, 'Could not load dashboard statistics.')))
      .finally(() => setLoading(false));
  }, []);

  return (
    <AdminShell user={{ fullName: 'Administrator', role: 'admin' }} onLogout={() => {}}>
      <div className="max-w-5xl">
        <h1 className="font-serif text-3xl font-semibold mb-2">Admin Dashboard</h1>
        <p className="text-stone-600 mb-8">Overview of campus resource operations.</p>
        {error && <div className="mb-6"><ApiError message={error} /></div>}

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4 mb-8">
          {KPI.map((k) => (
            <div key={k.label} className="p-5 rounded-xl border border-border bg-white">
              <div className="text-xs uppercase tracking-wider font-semibold text-stone-400 mb-1">{k.label}</div>
              <div className="text-2xl font-serif font-bold text-charcoal">{loading ? '–' : stats?.[k.label.toLowerCase().replace(' ', '_')] ?? '–'}</div>
            </div>
          ))}
        </div>

        <div className="grid lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 rounded-xl border border-border bg-white p-6">
            <h2 className="font-serif text-xl font-semibold mb-4">Quick actions</h2>
            <div className="grid grid-cols-2 gap-3">
              <Link to="/admin/resources" className="flex items-center gap-2 p-3 rounded border border-border bg-white hover:bg-muted transition text-sm font-medium text-charcoal">
                <Building className="h-4 w-4" /> Manage resources
              </Link>
              <Link to="/admin/bookings" className="flex items-center gap-2 p-3 rounded border border-border bg-white hover:bg-muted transition text-sm font-medium text-charcoal">
                <Calendar className="h-4 w-4" /> Reservations
              </Link>
              <Link to="/admin/users" className="flex items-center gap-2 p-3 rounded border border-border bg-white hover:bg-muted transition text-sm font-medium text-charcoal">
                <Users className="h-4 w-4" /> Students
              </Link>
              <Link to="/admin/audit" className="flex items-center gap-2 p-3 rounded border border-border bg-white hover:bg-muted transition text-sm font-medium text-charcoal">
                <AlertCircle className="h-4 w-4" /> Audit logs
              </Link>
            </div>
          </div>
          <div className="rounded-xl border border-border bg-white p-6">
            <h2 className="font-serif text-xl font-semibold mb-4">Platform</h2>
            <p className="text-sm text-stone-600 mb-4">Campus Connect is running locally. Configure global settings from the Settings tab.</p>
            <Link to="/admin/settings" className="text-sm text-terracotta font-medium hover:underline">Open settings &rarr;</Link>
          </div>
        </div>
      </div>
    </AdminShell>
  );
}
