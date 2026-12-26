import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, Building, ShieldAlert, Settings, LogOut, Users, Calendar, BarChart3 } from 'lucide-react';
import { cn } from '../lib/utils';

const ADMIN_NAV = [
  { href: '/admin', label: 'Dashboard', icon: BarChart3 },
  { href: '/admin/resources', label: 'Resources', icon: Building },
  { href: '/admin/bookings', label: 'Reservations', icon: Calendar },
  { href: '/admin/users', label: 'Students', icon: Users },
  { href: '/admin/audit', label: 'Audit Logs', icon: ShieldAlert },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

interface AdminShellProps {
  user: { fullName: string; role: string };
  onLogout: () => void;
  children: React.ReactNode;
}

export function AdminShell({ user, onLogout, children }: AdminShellProps) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState<string>('/admin');

  return (
    <div className="flex h-[calc(100vh-4rem)]">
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
              onClick={() => setActive(item.href)}
              className={cn(
                'flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition',
                active === item.href
                  ? 'bg-terracotta/5 border-terracotta/20 border-l-2 border-terracotta text-terracotta'
                  : 'border-transparent text-stone-600 hover:bg-muted hover:text-terracotta',
              )}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </Link>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <div className="text-xs text-stone-500 mb-3">{user.fullName}</div>
          <div className="text-[10px] uppercase tracking-wider text-stone-400 mb-2">{user.role}</div>
          <button
            onClick={onLogout}
            className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-terracotta hover:bg-terracotta/5 transition"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
      </aside>

      <div className={`fixed inset-y-0 left-0 z-50 w-64 bg-paper border-r border-border transform transition-transform duration-300 md:hidden ${open ? 'translate-x-0' : '-translate-x-full'} flex flex-col`}>
        <div className="p-4 flex items-center justify-between">
          <span className="font-serif font-semibold text-charcoal">Admin</span>
          <button onClick={() => setOpen(false)} className="text-stone-500 hover:text-charcoal"><X className="h-5 w-5" aria-hidden="true" /></button>
        </div>
        <nav className="flex-1 px-4 space-y-1 overflow-y-auto">
          {ADMIN_NAV.map((item) => (
            <button
              key={item.href}
              onClick={() => { setActive(item.href); setOpen(false); }}
              className={cn(
                'flex items-center gap-3 w-full px-3 py-2 rounded-lg text-sm font-medium text-left transition',
                active === item.href
                  ? 'bg-terracotta/5 border-terracotta/20 border-l-2 border-terracotta text-terracotta'
                  : 'border-transparent text-stone-600 hover:bg-muted hover:text-terracotta',
              )}
            >
              <item.icon className="h-4 w-4" aria-hidden="true" />
              {item.label}
            </button>
          ))}
        </nav>
        <div className="p-4 border-t border-border">
          <button onClick={onLogout} className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium text-terracotta hover:bg-terracotta/5 transition">
            <LogOut className="h-4 w-4" aria-hidden="true" />
            Sign out
          </button>
        </div>
        {open && <div className="fixed inset-0 z-40 bg-charcoal/60 backdrop-blur md:hidden" onClick={() => setOpen(false)} />}
      </div>

      <main className="flex-1 relative">
        <button className="md:hidden absolute left-4 top-4 z-50 p-2 rounded hover:bg-muted" onClick={() => setOpen((o) => !o)}>
          <Menu className="h-5 w-5" aria-label="Open menu" />
        </button>
        <header className="sticky top-0 z-20 border-b border-border bg-paper/90 backdrop-blur">
          <div className="px-6 py-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="text-xs uppercase tracking-wider font-semibold text-stone-400">{ADMIN_NAV.find((n) => n.href === active)?.label || 'Dashboard'}</span>
            </div>
            <div className="flex items-center gap-3">
              <span className="hidden md:block text-xs text-stone-500">{user.fullName} &middot; {user.role}</span>
            </div>
          </div>
        </header>
        <div className="px-6 py-8">{children}</div>
      </main>
    </div>
  );
}
