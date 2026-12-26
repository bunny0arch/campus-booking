import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';

export function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Login failed');
      if (data.user.role !== 'admin' && data.user.role !== 'superadmin') {
        throw new Error('Administrator account required');
      }
      show('Welcome back, administrator');
      navigate('/admin');
    } catch (err: any) {
      show(err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  const show = (msg: string, variant = 'error') => {
    const el = document.getElementById('admin-toast');
    if (el) {
      el.textContent = msg;
      el.className = `fixed top-4 right-4 z-50 px-4 py-3 rounded border text-sm shadow-lg ${variant === 'error' ? 'bg-terracotta/10 border-terracotta/30 text-terracotta-900' : 'bg-sage/10 border-sage/30 text-sage-900'}`;
      el.classList.remove('hidden');
      setTimeout(() => el.classList.add('hidden'), 4000);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-ivory px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2">
            <ShieldAlert className="h-6 w-6 text-terracotta" aria-hidden="true" />
            <span className="font-serif font-bold text-2xl text-charcoal">Campus<span className="text-terracotta">Connect</span></span>
          </div>
          <h2 className="mt-4 font-serif text-2xl font-semibold">Administrator Sign In</h2>
          <p className="text-stone-600">Protected administrator access.</p>
        </div>
        <div id="admin-toast" className="hidden mb-4" />
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Email address</label>
            <input
              type="email" required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              placeholder="admin@college.edu"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Password</label>
            <input
              type="password" required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded bg-charcoal text-white font-medium disabled:opacity-50 hover:bg-charcoal/90 transition"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">
          <Link to="/login" className="text-terracotta font-medium hover:underline">Student sign in</Link>
        </p>
      </div>
    </div>
  );
}
