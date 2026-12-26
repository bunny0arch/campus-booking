import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Building, ShieldAlert, Settings, LogOut, Users, Calendar, BarChart3 } from 'lucide-react';
import { cn } from '../lib/utils';

interface AdminNavProps {
  user: { fullName: string; role: string };
  onLogout: () => void;
}

const ADMIN_NAV = [
  { href: '/admin', label: 'Dashboard', icon: BarChart3 },
  { href: '/admin/resources', label: 'Resources', icon: Building },
  { href: '/admin/bookings', label: 'Reservations', icon: Calendar },
  { href: '/admin/users', label: 'Students', icon: Users },
  { href: '/admin/audit', label: 'Audit Logs', icon: ShieldAlert },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

export function AdminNav({ user, onLogout }: AdminNavProps) {
  const [open, setOpen] = useState(false);
  return (
    <div className="flex h-[calc(100vh-4rem)]">
      {/* Desktop sidebar */}
      <aside className="hidden md:flex w-64 flex-col border-r border-border bg-paper">
        <div className="p-6">
          <Link to="/admin" className="flex items-center gap-2">
            <Building className="h-5 w-5 text-terracotta" aria-hidden="true" />
            <span className="font-serif font-semibold text-charcoal tracking-tight">Admin</span>
          </Link>
        </div>
        <nav className="flex-1 px-4 space-y-1">
          {ADMIN_NAV.map((item) => (
            <Link
              key={item.href}
              to={item.href}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition',
                'border-transparent text-stone-600 hover:bg-muted hover:text-terracotta',
              )}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="text-xs text-stone-500 mb-3">{user.fullName}</div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-terracotta hover:bg-terracotta/5 transition"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      {/* Mobile overlay */}
      {open && (
        <div className="fixed inset-0 z-50 bg-charcoal/80 backdrop-blur md:hidden" onClick={() => setOpen(false)} />
      )}
      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-paper border-r border-border transform transition-transform duration-300 ease-in-out md:hidden ${
        open ? 'translate-x-0' : '-translate-x-full'
      } flex flex-col`}>
        <div className="p-4 flex items-center justify-between">
          <span className="font-serif font-semibold text-charcoal">Admin</span>
          <button onClick={() => setOpen(false)} className="text-stone-500 hover:text-charcoal">
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {ADMIN_NAV.map((item) => (
            <button
              key={item.href}
              onClick={() => setOpen(false)}
              className={cn(
                'flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-left transition',
                'border-transparent text-stone-600 hover:bg-muted hover:text-terracotta',
              )}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-terracotta hover:bg-terracotta/5 transition"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </div>

      <main className="flex-1">
        <header className="flex items-center justify-between px-6 py-4 border-b border-border bg-paper sticky top-0 z-10">
          <button onClick={() => setOpen((o) => !o)} className="md:hidden p-2 rounded hover:bg-muted">
            <Menu className="h-5 w-5" aria-label="Open menu" />
          </button>
          <div className="text-sm font-medium text-charcoal">Admin Dashboard</div>
          <div className="text-xs text-stone-500">{user.role}</div>
        </header>
        <div className="px-6 py-8">{/* children injected by route */}</div>
      </main>
    </div>
  );
}
