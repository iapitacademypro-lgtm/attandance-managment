'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import {
  Mail,
  Lock,
  Loader2,
  ArrowRight,
  Fingerprint,
  ShieldCheck,
  AlertCircle,
} from 'lucide-react';

interface FormErrors {
  email?: string;
  password?: string;
}

export default function EmployeeSignin() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<FormErrors>({});

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setFieldErrors((prev) => ({ ...prev, [e.target.name]: '' }));
    setError('');
  };

  const validate = (): boolean => {
    const errors: FormErrors = {};
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!form.email.trim()) {
      errors.email = 'Email address is required.';
    } else if (!emailRegex.test(form.email)) {
      errors.email = 'Please enter a valid email address.';
    }

    if (!form.password) {
      errors.password = 'Password is required.';
    } else if (form.password.length < 6) {
      errors.password = 'Password must be at least 6 characters.';
    }

    setFieldErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/employee/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      const data = await res.json();

      if (!data.success) {
        setError(data.message);
        return;
      }

      localStorage.setItem('employee_token', data.data.token);
      localStorage.setItem('employee', JSON.stringify(data.data.employee));
      router.push('/dashboard');
    } catch {
      setError('Network error. Please check your internet connection.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-200 flex items-center justify-center p-6 relative overflow-hidden">

      {/* Background glows */}
      <div className="absolute top-[-15%] left-[-10%] w-[55%] h-[55%] bg-blue-700/20 rounded-full blur-[140px] pointer-events-none" />
      <div className="absolute bottom-[-15%] right-[-10%] w-[50%] h-[50%] bg-indigo-700/20 rounded-full blur-[140px] pointer-events-none animate-pulse" />
      <div className="absolute top-[30%] right-[15%] w-[25%] h-[25%] bg-sky-500/10 rounded-full blur-[80px] pointer-events-none" />

      {/* Grid overlay */}
      <div className="absolute inset-0 bg-[linear-gradient(to_right,#ffffff06_1px,transparent_1px),linear-gradient(to_bottom,#ffffff06_1px,transparent_1px)] bg-[size:36px_36px] [mask-image:radial-gradient(ellipse_65%_55%_at_50%_50%,#000_60%,transparent_100%)] pointer-events-none" />

      <div className="w-full max-w-[440px] relative z-10">

        {/* Header */}
        <div className="flex flex-col items-center mb-10">
          <div className="relative mb-6">
            <div className="absolute -inset-3 bg-blue-500/20 rounded-[2rem] blur-xl" />
            <div className="relative bg-white/5 border border-white/10 w-[72px] h-[72px] rounded-[1.6rem] flex items-center justify-center">
              <Fingerprint className="text-blue-400" size={34} strokeWidth={1.3} />
            </div>
          </div>
          <h1 className="text-[2rem] font-light tracking-tight text-white leading-none">
            Attendance<span className="font-semibold text-blue-400">IAP</span>
          </h1>
          <div className="flex items-center gap-2 mt-3 px-4 py-1.5 rounded-full bg-white/5 border border-white/10">
            <ShieldCheck size={11} className="text-emerald-400" />
            <span className="text-slate-400 uppercase tracking-[0.18em] text-[9px] font-semibold">
              Secure Employee Portal
            </span>
          </div>
        </div>

        {/* Card */}
        <div className="relative">
          <div className="absolute -inset-[1px] bg-gradient-to-b from-blue-500/30 via-transparent to-indigo-500/30 rounded-[2rem]" />
          <div className="relative bg-white/[0.04] backdrop-blur-2xl border border-white/10 rounded-[2rem] p-9 overflow-hidden">

            {/* Inner top glow */}
            <div className="absolute -top-20 -left-20 w-40 h-40 bg-blue-500/10 rounded-full blur-3xl pointer-events-none" />

            <form onSubmit={handleSubmit} noValidate className="relative z-10 space-y-6">

              {/* Global error */}
              {error && (
                <div className="flex items-start gap-3 bg-red-500/10 border border-red-500/25 rounded-2xl px-4 py-3">
                  <AlertCircle size={15} className="text-red-400 mt-0.5 flex-shrink-0" />
                  <p className="text-red-400 text-sm leading-snug">{error}</p>
                </div>
              )}

              <div className="space-y-5">

                {/* Email */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
                    Email Address
                  </label>
                  <div className={`flex items-center gap-3 border-b pb-2 transition-colors ${
                    fieldErrors.email
                      ? 'border-red-500/60'
                      : 'border-white/15 focus-within:border-blue-500'
                  }`}>
                    <Mail
                      size={16}
                      className={fieldErrors.email ? 'text-red-400' : 'text-slate-500'}
                    />
                    <input
                      type="email"
                      name="email"
                      value={form.email}
                      onChange={handleChange}
                      placeholder="you@company.com"
                      className="flex-1 bg-transparent text-white text-sm placeholder-slate-600 focus:outline-none"
                    />
                  </div>
                  {fieldErrors.email && (
                    <p className="text-red-400 text-xs mt-1.5">{fieldErrors.email}</p>
                  )}
                </div>

                {/* Password */}
                <div>
                  <label className="block text-[11px] font-semibold text-slate-400 uppercase tracking-widest mb-2">
                    Password
                  </label>
                  <div className={`flex items-center gap-3 border-b pb-2 transition-colors ${
                    fieldErrors.password
                      ? 'border-red-500/60'
                      : 'border-white/15 focus-within:border-blue-500'
                  }`}>
                    <Lock
                      size={16}
                      className={fieldErrors.password ? 'text-red-400' : 'text-slate-500'}
                    />
                    <input
                      type="password"
                      name="password"
                      value={form.password}
                      onChange={handleChange}
                      placeholder="Enter your password"
                      className="flex-1 bg-transparent text-white text-sm placeholder-slate-600 focus:outline-none"
                    />
                  </div>
                  {fieldErrors.password && (
                    <p className="text-red-400 text-xs mt-1.5">{fieldErrors.password}</p>
                  )}
                </div>
              </div>

              {/* Submit button */}
              <button
                type="submit"
                disabled={loading}
                className="w-full relative overflow-hidden rounded-xl p-[1px] transition-opacity disabled:opacity-60 disabled:cursor-not-allowed mt-2"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600" />
                <div className="relative flex items-center justify-center gap-2.5 py-3.5 bg-blue-600/10 hover:bg-transparent transition-colors rounded-[11px]">
                  {loading ? (
                    <Loader2 className="animate-spin text-white" size={18} />
                  ) : (
                    <>
                      <span className="text-white text-[11px] font-bold tracking-[0.18em] uppercase">
                        Sign In
                      </span>
                      <ArrowRight size={14} className="text-white" />
                    </>
                  )}
                </div>
              </button>
            </form>
          </div>
        </div>

        {/* Footer */}
        <div className="mt-8 flex justify-between items-center px-2">
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-[10px] text-slate-500 font-semibold tracking-widest uppercase">
              System Online
            </span>
          </div>
          <div className="flex gap-4">
            <span className="text-[10px] text-slate-600 hover:text-blue-400 cursor-pointer transition-colors font-semibold uppercase tracking-widest">
              Help
            </span>
            <span className="text-[10px] text-slate-600 hover:text-blue-400 cursor-pointer transition-colors font-semibold uppercase tracking-widest">
              Terms
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}