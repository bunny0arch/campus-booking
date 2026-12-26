import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useAuth } from '../context/auth-context';
import { useToast } from './toast';

const studentLinks = [
  { to: '/student', label: 'Overview', end: true },
  { to: '/student/resources', label: 'Resources' },
  { to: '/student/bookings', label: 'Reservations' },
  { to: '/student/profile', label: 'Profile' },
];

export function StudentNav() {
  const [open, setOpen] = useState(false);
  const { logout } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();

  const signOut = async () => {
    setOpen(false);
    try {
      await logout();
    } catch {
      show('Sign-out request failed. Please try again.', 'error');
    } finally {
      navigate('/login');
    }
  };

  const closeMenu = () => setOpen(false);

  return (
    <header className="student-nav">
      <div className="student-nav-inner">
        <Link to="/student" className="brand-lockup" aria-label="Campus Connect, student home" onClick={closeMenu}>
          <span className="brand-mark" aria-hidden="true">C</span>
          <span className="brand-name">Campus<span>Connect</span></span>
        </Link>

        <nav className="student-nav-links" aria-label="Student navigation">
          {studentLinks.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) => `student-nav-link${isActive ? ' is-active' : ''}`}
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <button type="button" className="student-signout" onClick={signOut}>
          <span>Sign out</span><ArrowUpRight size={15} aria-hidden="true" />
        </button>

        <button
          type="button"
          className="student-menu-toggle"
          aria-label={open ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={open}
          aria-controls="student-mobile-menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? <X size={21} aria-hidden="true" /> : <Menu size={21} aria-hidden="true" />}
        </button>
      </div>

      <div id="student-mobile-menu" className={`student-mobile-menu${open ? ' is-open' : ''}`} aria-hidden={!open}>
        <nav aria-label="Student navigation, mobile">
          {studentLinks.map((item, index) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              tabIndex={open ? 0 : -1}
              onClick={closeMenu}
              style={{ '--menu-index': index } as React.CSSProperties}
              className={({ isActive }) => `student-mobile-link${isActive ? ' is-active' : ''}`}
            >
              <span className="mobile-link-index">0{index + 1}</span>{item.label}
            </NavLink>
          ))}
          <button type="button" className="student-mobile-signout" tabIndex={open ? 0 : -1} onClick={signOut}>
            Sign out <ArrowUpRight size={15} aria-hidden="true" />
          </button>
        </nav>
      </div>
    </header>
  );
}
