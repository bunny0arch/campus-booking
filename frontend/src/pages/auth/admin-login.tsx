import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ShieldAlert } from 'lucide-react';
import { useAuth } from '../../context/auth-context';
import { apiErrorMessage } from '../../lib/api-fetch';

export function AdminLoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  const { login, logout } = useAuth();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      const user = await login(email, password);
      if (user.role !== 'admin' && user.role !== 'superadmin') {
        await logout();
        throw new Error('Administrator account required');
      }
      show('Welcome back, administrator');
      navigate('/admin');
    } catch (err: any) {
      show(apiErrorMessage(err, 'Login failed. Please try again.'), 'error');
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
    <main className="auth-screen">
      <section className="auth-card">
        <div className="text-center mb-8">
          <div className="flex items-center justify-center gap-2">
            <ShieldAlert className="h-6 w-6 text-terracotta" aria-hidden="true" />
            <span className="font-serif font-bold text-2xl text-charcoal">Campus<span className="text-terracotta">Connect</span></span>
          </div>
          <h1 className="mt-4 font-serif text-2xl font-semibold">Administrator Sign In</h1>
          <p className="text-stone-600">Protected administrator access.</p>
        </div>
        <div id="admin-toast" className="hidden mb-4" />
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="admin-login-email" className="block text-sm font-medium text-charcoal mb-1">Email address</label>
            <input
              type="email" required
              id="admin-login-email" autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              placeholder="admin@college.edu"
            />
          </div>
          <div>
            <label htmlFor="admin-login-password" className="block text-sm font-medium text-charcoal mb-1">Password</label>
            <input
              type="password" required
              id="admin-login-password" autoComplete="current-password"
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
      </section>
    </main>
  );
}
