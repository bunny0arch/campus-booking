import { Link } from 'react-router-dom';

interface StudentNavProps {
  onLogout: () => void;
}

export function StudentNav({ onLogout }: StudentNavProps) {
  return (
    <nav className="sticky top-0 z-40 border-b border-border bg-paper/80 backdrop-blur">
      <div className="flex items-center justify-between px-6 py-3">
        <Link to="/student" className="flex items-center gap-2">
          <span className="font-serif font-bold text-xl text-charcoal tracking-tight">Campus<span className="text-terracotta">Connect</span></span>
        </Link>
        <button
          onClick={onLogout}
          className="px-3 py-1.5 rounded-full border border-border bg-white text-charcoal text-sm font-medium hover:bg-muted transition"
        >
          Sign out
        </button>
      </div>
    </nav>
  );
}
