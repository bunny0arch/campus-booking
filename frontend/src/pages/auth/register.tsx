import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../../context/auth-context';
import { useToast } from '../../components/toast';
import { Mail } from 'lucide-react';

export function RegisterPage() {
  const [form, setForm] = useState({
    fullName: '', email: '', studentId: '', department: '', academicYear: '1',
    password: '', confirmPassword: '',
  });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const { show } = useToast();
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (form.password !== form.confirmPassword) {
      show('Passwords do not match', 'error');
      return;
    }
    setLoading(true);
    try {
      await register({
        fullName: form.fullName,
        email: form.email,
        studentId: form.studentId,
        department: form.department,
        academicYear: Number(form.academicYear),
        password: form.password,
        confirmPassword: form.confirmPassword,
      });
      show('Account created');
      navigate('/student');
    } catch (err: any) {
      show(err.response?.data?.error || 'Registration failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="auth-screen">
      <section className="auth-card auth-card-wide">
        <div className="text-center mb-8">
          <Link to="/" className="flex items-center justify-center gap-2">
            <span className="font-serif font-bold text-2xl text-charcoal">Campus<span className="text-terracotta">Connect</span></span>
          </Link>
          <h1 className="mt-4 font-serif text-2xl font-semibold">Create Account</h1>
          <p className="text-stone-600">Join as a student to reserve campus resources.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="register-name" className="block text-sm font-medium text-charcoal mb-1">Full name</label>
            <input
              type="text" required
              id="register-name" autoComplete="name"
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              placeholder="Aanya Sharma"
            />
          </div>
          <div>
            <label htmlFor="register-email" className="block text-sm font-medium text-charcoal mb-1">College email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" aria-hidden="true" />
              <input
                type="email" required
                id="register-email" autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full pl-10 pr-3 py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
                placeholder="name@college.edu"
              />
            </div>
          </div>
          <div>
            <label htmlFor="register-student-id" className="block text-sm font-medium text-charcoal mb-1">Student ID</label>
            <input
              type="text" required
              id="register-student-id"
              value={form.studentId}
              onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              placeholder="CS2021001"
            />
          </div>
          <div>
            <label htmlFor="register-department" className="block text-sm font-medium text-charcoal mb-1">Department</label>
            <input
              type="text" required
              id="register-department"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              placeholder="Computer Science"
            />
          </div>
          <div>
            <label htmlFor="register-year" className="block text-sm font-medium text-charcoal mb-1">Academic year</label>
            <select
              id="register-year"
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
            >
              {[1,2,3,4,5,6].map((y) => <option key={y} value={String(y)}>Year {y}</option>)}
            </select>
          </div>
          <div>
            <label htmlFor="register-password" className="block text-sm font-medium text-charcoal mb-1">Password</label>
            <input
              type="password" required
              id="register-password" autoComplete="new-password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label htmlFor="register-confirm-password" className="block text-sm font-medium text-charcoal mb-1">Confirm password</label>
            <input
              type="password" required
              id="register-confirm-password" autoComplete="new-password"
              value={form.confirmPassword}
              onChange={(e) => setForm({ ...form, confirmPassword: e.target.value })}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              placeholder="••••••••"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded bg-terracotta text-white font-medium disabled:opacity-50 hover:bg-terracotta/90 transition"
          >
            {loading ? 'Creating account...' : 'Create account'}
          </button>
        </form>
        <p className="mt-6 text-center text-sm text-stone-600">
          Already have an account?{' '}
          <Link to="/login" className="text-terracotta font-medium hover:underline">Sign in</Link>
        </p>
      </section>
    </main>
  );
}
