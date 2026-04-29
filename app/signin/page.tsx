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
  CircleDot
} from 'lucide-react';

export default function EmployeeSignin() {
  const router = useRouter();
  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const res = await fetch('/api/employee/auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      });

      if (!res.ok) throw new Error('Authentication failed');
      const data = await res.json();

      if (!data.success) {
        setError(data.message);
        return;
      }

      localStorage.setItem('employee_token', data.data.token);
      localStorage.setItem('employee', JSON.stringify(data.data.employee));
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'System unavailable. Try again later.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#030303] text-slate-200 flex items-center justify-center p-6 relative overflow-hidden">
      
      {/* --- HYPER-ATTRACTIVE BACKGROUND --- */}
      
      {/* 1. Animated Mesh Gradient (Aurora) */}
      <div className="absolute inset-0 z-0">
        <div className="absolute top-[-10%] left-[-10%] w-[70%] h-[70%] bg-blue-600/20 rounded-full blur-[120px] animate-pulse pointer-events-none" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[60%] h-[60%] bg-indigo-600/20 rounded-full blur-[120px] animate-float pointer-events-none" />
        <div className="absolute top-[20%] right-[10%] w-[30%] h-[30%] bg-cyan-500/10 rounded-full blur-[80px] animate-pulse pointer-events-none" />
      </div>

      {/* 2. Glass Grid Overlay */}
      <div className="absolute inset-0 z-1 bg-[linear-gradient(to_right,#ffffff05_1px,transparent_1px),linear-gradient(to_bottom,#ffffff05_1px,transparent_1px)] bg-[size:30px_30px] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_50%,#000_70%,transparent_100%)]" />

      {/* 3. Subtle Noise Texture */}
      <div className="absolute inset-0 z-2 opacity-[0.03] pointer-events-none bg-[url('https://grainy-gradients.vercel.app/noise.svg')]" />

      <div className="w-full max-w-[460px] relative z-10">
        
        {/* Header */}
        <div className="flex flex-col items-center mb-10">
          <div className="relative group cursor-default mb-6">
            <div className="absolute -inset-6 bg-gradient-to-r from-blue-600 to-indigo-500 rounded-full opacity-20 group-hover:opacity-40 blur-3xl transition duration-1000"></div>
            <div className="relative bg-black/40 backdrop-blur-md border border-white/10 w-20 h-20 rounded-[2rem] flex items-center justify-center shadow-2xl transition-transform duration-500 group-hover:scale-110">
                <Fingerprint className="text-blue-400" size={38} strokeWidth={1.2} />
            </div>
          </div>
          <h1 className="text-4xl font-light tracking-tight text-white">
            Attendence<span className="font-bold text-blue-500">IAP</span>
          </h1>
          <div className="flex items-center gap-2 mt-3 px-3 py-1 rounded-full bg-white/5 border border-white/10">
            <ShieldCheck size={12} className="text-blue-400" />
            <span className="text-slate-400 uppercase tracking-[0.2em] text-[9px] font-bold">Encrypted Employee Portal</span>
          </div>
        </div>

        {/* --- THE CARD --- */}
        <div className="group relative">
          {/* Edge Highlight Glow */}
          <div className="absolute -inset-[1.5px] bg-gradient-to-b from-blue-500/50 via-transparent to-indigo-500/50 rounded-[2.5rem] opacity-20 group-hover:opacity-40 transition duration-700"></div>
          
          <div className="relative bg-[#080808]/60 backdrop-blur-3xl border border-white/10 rounded-[2.5rem] p-10 shadow-[0_0_50px_-12px_rgba(0,0,0,0.8)] overflow-hidden">
            
            {/* Inner Glow Decorative Element */}
            <div className="absolute -top-24 -left-24 w-48 h-48 bg-blue-500/10 rounded-full blur-3xl" />
            
            <form onSubmit={handleSubmit} className="space-y-8 relative z-10">
              
              <div className="space-y-7">
                {/* EMAIL INPUT */}
                <div className="relative group/input">
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    required
                    className="peer w-full bg-transparent border-b border-white/10 py-3 pl-9 text-white focus:outline-none focus:border-blue-500 transition-all placeholder-transparent"
                    placeholder="Email"
                    id="email"
                  />
                  <Mail className="absolute left-0 top-3 text-slate-500 group-focus-within/input:text-blue-400 transition-colors" size={18} />
                  <label 
                    htmlFor="email"
                    className="absolute left-9 -top-3.5 text-[11px] font-bold text-blue-400/80 uppercase tracking-wider transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:text-slate-500 peer-placeholder-shown:top-3 peer-focus:-top-3.5 peer-focus:text-[11px] peer-focus:text-blue-400"
                  >
                    Email Address
                  </label>
                </div>

                {/* PASSWORD INPUT */}
                <div className="relative group/input">
                  <input
                    type="password"
                    value={form.password}
                    onChange={(e) => setForm({ ...form, password: e.target.value })}
                    required
                    className="peer w-full bg-transparent border-b border-white/10 py-3 pl-9 text-white focus:outline-none focus:border-blue-500 transition-all placeholder-transparent"
                    placeholder="Password"
                    id="password"
                  />
                  <Lock className="absolute left-0 top-3 text-slate-500 group-focus-within/input:text-blue-400 transition-colors" size={18} />
                  <label 
                    htmlFor="password"
                    className="absolute left-9 -top-3.5 text-[11px] font-bold text-blue-400/80 uppercase tracking-wider transition-all peer-placeholder-shown:text-sm peer-placeholder-shown:text-slate-500 peer-placeholder-shown:top-3 peer-focus:-top-3.5 peer-focus:text-[11px] peer-focus:text-blue-400"
                  >
                    Access Token
                  </label>
                </div>
              </div>

              {error && (
                <div className="flex items-center gap-3 bg-red-500/5 border border-red-500/20 p-4 rounded-2xl animate-shake">
                  <CircleDot className="text-red-500" size={16} />
                  <p className="text-red-400 text-xs font-medium">{error}</p>
                </div>
              )}

              {/* ACTION BUTTON */}
              <button
                type="submit"
                disabled={loading}
                className="w-full relative overflow-hidden rounded-2xl p-[1px] group/btn transition-transform active:scale-[0.98]"
              >
                {/* Button Border Gradient */}
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-indigo-600 group-hover/btn:scale-110 transition-transform duration-500" />
                
                <div className="relative bg-[#080808] group-hover/btn:bg-transparent transition-colors rounded-[15px] flex items-center justify-center gap-3 py-4 text-[11px] font-black text-white tracking-[0.2em] uppercase">
                  {loading ? (
                    <Loader2 className="animate-spin" size={20} />
                  ) : (
                    <>
                      <span>Initialize Login</span>
                      <ArrowRight size={16} className="group-hover/btn:translate-x-1 transition-transform" />
                    </>
                  )}
                </div>
              </button>
            </form>
          </div>
        </div>

        {/* System Stats Footer */}
        <div className="mt-10 flex justify-between items-center px-4">
           <div className="flex items-center gap-2">
              <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] text-slate-500 font-bold tracking-widest uppercase">Node Online</span>
           </div>
           <div className="flex gap-4">
              <span className="text-[10px] text-slate-600 hover:text-blue-400 cursor-pointer transition-colors font-bold uppercase tracking-widest">Help</span>
              <span className="text-[10px] text-slate-600 hover:text-blue-400 cursor-pointer transition-colors font-bold uppercase tracking-widest">Terms</span>
           </div>
        </div>
      </div>

      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translate(0, 0); }
          50% { transform: translate(-20px, 20px); }
        }
        .animate-float {
          animation: float 12s ease-in-out infinite;
        }
        @keyframes shake {
          0%, 100% { transform: translateX(0); }
          25% { transform: translateX(-5px); }
          75% { transform: translateX(5px); }
        }
        .animate-shake {
          animation: shake 0.3s ease-in-out;
        }
      `}</style>
    </div>
  );
}