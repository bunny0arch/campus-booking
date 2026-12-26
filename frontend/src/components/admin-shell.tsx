import { useState } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/auth-context';
import { useToast } from './toast';
import {
  BarChart3, Building, CalendarDays, ChevronLeft, LogOut, Menu,
  Settings, ShieldCheck, Users, X,
} from 'lucide-react';

const ADMIN_NAV = [
  { href: '/admin', label: 'Overview', icon: BarChart3, end: true },
  { href: '/admin/resources', label: 'Resources', icon: Building },
  { href: '/admin/bookings', label: 'Reservations', icon: CalendarDays },
  { href: '/admin/users', label: 'Students', icon: Users },
  { href: '/admin/audit', label: 'Audit log', icon: ShieldCheck },
  { href: '/admin/settings', label: 'Settings', icon: Settings },
];

interface AdminShellProps {
  user: { fullName: string; role: string };
  onLogout: () => void;
  children: React.ReactNode;
}

export function AdminShell({ user, onLogout, children }: AdminShellProps) {
  const [open, setOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { logout } = useAuth();
  const { show } = useToast();
  const active = ADMIN_NAV.find((item) => item.end ? location.pathname === item.href : location.pathname.startsWith(item.href));

  const signOut = async () => {
    try {
      await logout();
    } catch {
      show('Sign-out request failed. Please try again.', 'error');
    }
    onLogout();
    navigate('/admin/login');
  };

  const navigation = (mobile = false) => (
    <nav className={mobile ? 'admin-links admin-links-mobile' : 'admin-links'} aria-label="Administrator navigation">
      {ADMIN_NAV.map((item, index) => {
        const Icon = item.icon;
        return (
          <NavLink
            key={item.href}
            to={item.href}
            end={item.end}
            onClick={() => setOpen(false)}
            tabIndex={mobile ? (open ? 0 : -1) : undefined}
            className={({ isActive }) => `admin-link${isActive ? ' is-active' : ''}`}
            style={{ '--nav-index': index } as React.CSSProperties}
          >
            <Icon size={17} strokeWidth={1.8} aria-hidden="true" />
            <span>{item.label}</span>
          </NavLink>
        );
      })}
    </nav>
  );

  return (
    <div className="admin-app-shell">
      <aside className="admin-sidebar" aria-label="Administrator sidebar">
        <div className="admin-brand-row">
          <Link to="/admin" className="admin-brand">
            <span className="brand-mark admin-brand-mark" aria-hidden="true"><Building size={17} /></span>
            <span><strong>Campus</strong><small>OPERATIONS</small></span>
          </Link>
          <span className="admin-scope">ADMIN</span>
        </div>

        <p className="admin-section-label">WORKSPACE</p>
        {navigation()}

        <div className="admin-sidebar-bottom">
          <div className="admin-user-chip">
            <span className="admin-avatar" aria-hidden="true">{user.fullName.slice(0, 1).toUpperCase()}</span>
            <span className="admin-user-meta"><strong>{user.fullName}</strong><small>{user.role}</small></span>
          </div>
          <button type="button" className="admin-logout" onClick={signOut}>
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      </aside>

      <div className="admin-mobile-bar">
        <Link to="/admin" className="admin-brand">
          <span className="brand-mark admin-brand-mark" aria-hidden="true"><Building size={17} /></span>
          <span><strong>Campus</strong><small>OPERATIONS</small></span>
        </Link>
        <button
          type="button"
          className="admin-mobile-toggle"
          aria-label={open ? 'Close administrator navigation' : 'Open administrator navigation'}
          aria-expanded={open}
          aria-controls="admin-mobile-drawer"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
        </button>
      </div>

      {open && <button type="button" className="admin-mobile-backdrop" aria-label="Close navigation" onClick={() => setOpen(false)} />}
      <aside id="admin-mobile-drawer" className={`admin-mobile-drawer${open ? ' is-open' : ''}`} aria-hidden={!open}>
        <div className="admin-drawer-top">
          <span className="admin-section-label">WORKSPACE</span>
          <button type="button" className="admin-mobile-toggle" aria-label="Close navigation" onClick={() => setOpen(false)}><X size={20} aria-hidden="true" /></button>
        </div>
        {navigation(true)}
        <div className="admin-sidebar-bottom">
          <div className="admin-user-chip">
            <span className="admin-avatar" aria-hidden="true">{user.fullName.slice(0, 1).toUpperCase()}</span>
            <span className="admin-user-meta"><strong>{user.fullName}</strong><small>{user.role}</small></span>
          </div>
          <button type="button" className="admin-logout" tabIndex={open ? 0 : -1} onClick={signOut}>
            <LogOut size={16} aria-hidden="true" /> Sign out
          </button>
        </div>
      </aside>

      <main className="admin-main">
        <header className="admin-topbar">
          <div>
            <p className="admin-breadcrumb">Campus Connect <ChevronLeft className="breadcrumb-chevron" size={13} aria-hidden="true" /> Administration</p>
            <span className="admin-current-page">{active?.label ?? 'Workspace'}</span>
          </div>
          <div className="admin-topbar-user"><span className="status-live-dot" aria-hidden="true" /> Operations console</div>
        </header>
        <div className="admin-content">{children}</div>
      </main>
    </div>
  );
}
