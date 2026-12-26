import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/auth-context';
import { useToast } from '../../components/toast';
import { Mail, Lock } from 'lucide-react';

export function LoginPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login(email, password);
      show('Welcome back');
      navigate('/student');
    } catch (err: any) {
      show(err.response?.data?.error || 'Login failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-card">
        <div className="text-center mb-8">
          <Link to="/" className="flex items-center justify-center gap-2">
            <span className="font-serif font-bold text-2xl text-charcoal">Campus<span className="text-terracotta">Connect</span></span>
          </Link>
          <h1 className="mt-4 font-serif text-2xl font-semibold">Student Sign In</h1>
          <p className="text-stone-600">Access your reservations and book campus resources.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="login-email" className="block text-sm font-medium text-charcoal mb-1">Email address</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" aria-hidden="true" />
              <input
                type="email"
                id="login-email"
                autoComplete="username"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
                placeholder="name@college.edu"
              />
            </div>
          </div>
          <div>
            <label htmlFor="login-password" className="block text-sm font-medium text-charcoal mb-1">Password</label>
            <div className="relative">
              <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" aria-hidden="true" />
              <input
                type="password"
                id="login-password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full pl-10 pr-3 py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              />
            </div>
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded bg-terracotta text-white font-medium disabled:opacity-50 hover:bg-terracotta/90 transition"
          >
            {loading ? 'Signing in...' : 'Sign in'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">
          Don't have an account?{' '}
          <Link to="/register" className="text-terracotta font-medium hover:underline">
            Create account
          </Link>
        </p>
        <p className="text-center text-xs text-stone-400">
          Admin? <Link to="/admin/login" className="text-terracotta font-medium hover:underline">Administrator sign in</Link>
        </p>
      </section>
    </main>
  );
}
