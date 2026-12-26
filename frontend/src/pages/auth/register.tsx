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
    <div className="min-h-screen flex items-center justify-center bg-ivory px-4">
      <div className="max-w-md w-full">
        <div className="text-center mb-8">
          <Link to="/" className="flex items-center justify-center gap-2">
            <span className="font-serif font-bold text-2xl text-charcoal">Campus<span className="text-terracotta">Connect</span></span>
          </Link>
          <h2 className="mt-4 font-serif text-2xl font-semibold">Create Account</h2>
          <p className="text-stone-600">Join as a student to reserve campus resources.</p>
        </div>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Full name</label>
            <input
              type="text" required
              value={form.fullName}
              onChange={(e) => setForm({ ...form, fullName: e.target.value })}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              placeholder="Aanya Sharma"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">College email</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-stone-400" aria-hidden="true" />
              <input
                type="email" required
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full pl-10 pr-3 py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
                placeholder="name@college.edu"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Student ID</label>
            <input
              type="text" required
              value={form.studentId}
              onChange={(e) => setForm({ ...form, studentId: e.target.value })}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              placeholder="CS2021001"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Department</label>
            <input
              type="text" required
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              placeholder="Computer Science"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Academic year</label>
            <select
              value={form.academicYear}
              onChange={(e) => setForm({ ...form, academicYear: e.target.value })}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
            >
              {[1,2,3,4,5,6].map((y) => <option key={y} value={String(y)}>Year {y}</option>)}
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Password</label>
            <input
              type="password" required
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              className="w-full py-2.5 rounded border border-border bg-paper text-charcoal focus:border-terracotta focus:outline-none transition"
              placeholder="••••••••"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-charcoal mb-1">Confirm password</label>
            <input
              type="password" required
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
      </div>
    </div>
  );
}
