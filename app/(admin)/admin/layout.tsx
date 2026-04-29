'use client';
// app/(admin)/admin/layout.tsx
import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';

interface Admin {
  id: string;
  name: string;
  email: string;
  role: string;
}

interface Notification {
  id: string;
  type: 'checkin' | 'ticket' | 'absent' | 'report';
  text: string;
  time: string;
  timestamp: string;
  unread: boolean;
  meta?: Record<string, unknown>;
}

const navItems = [
 
  {
    href: '/admin/dashboard',
    label: 'Dashboard',
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M4 5a1 1 0 011-1h4a1 1 0 011 1v5a1 1 0 01-1 1H5a1 1 0 01-1-1V5zm10 0a1 1 0 011-1h4a1 1 0 011 1v2a1 1 0 01-1 1h-4a1 1 0 01-1-1V5zM4 15a1 1 0 011-1h4a1 1 0 011 1v4a1 1 0 01-1 1H5a1 1 0 01-1-1v-4zm10-3a1 1 0 011-1h4a1 1 0 011 1v7a1 1 0 01-1 1h-4a1 1 0 01-1-1v-7z" />
      </svg>
    ),
    gradient: 'from-blue-500 to-indigo-500',
    color: 'text-blue-400',
    activeBg: 'bg-blue-500/10',
  },
   {
  href: '/admin/admins',
  label: 'Admins',
  icon: (
    <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
    </svg>
  ),
  gradient: 'from-cyan-500 to-blue-500',
  color: 'text-cyan-400',
  activeBg: 'bg-cyan-500/10',
},
  {
    href: '/admin/employees',
    label: 'Employees',
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z" />
      </svg>
    ),
    gradient: 'from-violet-500 to-purple-500',
    color: 'text-violet-400',
    activeBg: 'bg-violet-500/10',
  },
  {
    href: '/admin/attendance',
    label: 'Attendance',
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
      </svg>
    ),
    gradient: 'from-emerald-500 to-teal-500',
    color: 'text-emerald-400',
    activeBg: 'bg-emerald-500/10',
  },
  {
    href: '/admin/tickets',
    label: 'Tickets',
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
      </svg>
    ),
    gradient: 'from-amber-500 to-orange-500',
    color: 'text-amber-400',
    activeBg: 'bg-amber-500/10',
  },
  {
    href: '/admin/scan',
    label: 'Scan QR',
    icon: (
      <svg className="w-[17px] h-[17px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
        <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v1m6 11h2m-6 0h-2v4m0-11v3m0 0h.01M12 12h4.01M16 20h4M4 12h4m12 3.5a.5.5 0 11-1 0 .5.5 0 011 0zM6 6h.01M3 3h5v5H3V3zm13 0h5v5h-5V3zM3 16h5v5H3v-5z" />
      </svg>
    ),
    gradient: 'from-rose-500 to-pink-500',
    color: 'text-rose-400',
    activeBg: 'bg-rose-500/10',
  },
];

function NotificationIcon({ type }: { type: Notification['type'] }) {
  if (type === 'checkin') return (
    <svg className="w-[14px] h-[14px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" />
    </svg>
  );
  if (type === 'ticket') return (
    <svg className="w-[14px] h-[14px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" />
    </svg>
  );
  if (type === 'absent') return (
    <svg className="w-[14px] h-[14px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
    </svg>
  );
  return (
    <svg className="w-[14px] h-[14px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

const notifStyles: Record<Notification['type'], { bg: string; color: string }> = {
  checkin: { bg: 'rgba(99,102,241,0.15)',  color: '#818cf8' },
  ticket:  { bg: 'rgba(245,158,11,0.15)', color: '#fbbf24' },
  absent:  { bg: 'rgba(239,68,68,0.15)',  color: '#f87171' },
  report:  { bg: 'rgba(16,185,129,0.15)', color: '#34d399' },
};

// ── Password field with show/hide toggle ──────────────────────────────────────
function PwField({
  label, value, onChange, placeholder,
}: { label: string; value: string; onChange: (v: string) => void; placeholder?: string }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label style={{ display: 'block', fontSize: 10, fontWeight: 700, color: 'rgba(148,163,184,0.55)', textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 5 }}>
        {label}
      </label>
      <div style={{ position: 'relative' }}>
        <input
          type={show ? 'text' : 'password'}
          value={value}
          onChange={e => onChange(e.target.value)}
          placeholder={placeholder}
          autoComplete="new-password"
          style={{
            width: '100%', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)',
            borderRadius: 10, padding: '9px 36px 9px 12px', color: '#f1f5f9', fontSize: 13, outline: 'none',
            fontFamily: 'ui-monospace,monospace', boxSizing: 'border-box',
          }}
          onFocus={e => { e.currentTarget.style.borderColor = 'rgba(99,102,241,0.5)'; e.currentTarget.style.boxShadow = '0 0 0 3px rgba(99,102,241,0.08)'; }}
          onBlur={e => { e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)'; e.currentTarget.style.boxShadow = 'none'; }}
        />
        <button
          type="button"
          onClick={() => setShow(s => !s)}
          tabIndex={-1}
          style={{ position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'rgba(100,116,139,0.5)', display: 'flex', alignItems: 'center', padding: 4 }}
        >
          {show
            ? <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
            : <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
          }
        </button>
      </div>
    </div>
  );
}

const POLL_INTERVAL_MS = 60_000;

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();

  const [admin,              setAdmin]              = useState<Admin | null>(null);
  const [sidebarOpen,        setSidebarOpen]        = useState(false);
  const [dropdownOpen,       setDropdownOpen]       = useState(false);
  const [profileModalOpen,   setProfileModalOpen]   = useState(false);
  const [notificationsOpen,  setNotificationsOpen]  = useState(false);

  // ── Password change state ─────────────────────────────────────────────────
  const [pwTab,       setPwTab]       = useState(false);   // false = profile, true = change pw
  const [pwCurrent,   setPwCurrent]   = useState('');
  const [pwNew,       setPwNew]       = useState('');
  const [pwConfirm,   setPwConfirm]   = useState('');
  const [pwLoading,   setPwLoading]   = useState(false);
  const [pwError,     setPwError]     = useState('');
  const [pwSuccess,   setPwSuccess]   = useState('');

  const [notifications,  setNotifications]  = useState<Notification[]>([]);
  const [notifLoading,   setNotifLoading]   = useState(false);
  const [notifError,     setNotifError]     = useState(false);
  const [readIds,        setReadIds]        = useState<Set<string>>(new Set());

  const dropdownRef = useRef<HTMLDivElement>(null);
  const notifRef    = useRef<HTMLDivElement>(null);

  const resetPwForm = () => {
    setPwCurrent(''); setPwNew(''); setPwConfirm('');
    setPwError(''); setPwSuccess('');
  };

  const closeProfileModal = () => {
    setProfileModalOpen(false);
    setPwTab(false);
    resetPwForm();
  };

  useEffect(() => {
    if (sidebarOpen) document.body.style.overflow = 'hidden';
    else document.body.style.overflow = '';
    return () => { document.body.style.overflow = ''; };
  }, [sidebarOpen]);

  useEffect(() => {
    const stored = localStorage.getItem('admin');
    if (!stored) { router.push('/admin/signin'); return; }
    setAdmin(JSON.parse(stored));
  }, [router]);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) setDropdownOpen(false);
      if (notifRef.current && !notifRef.current.contains(e.target as Node)) setNotificationsOpen(false);
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const fetchNotifications = useCallback(async () => {
    const token = localStorage.getItem('admin_token');
    if (!token) return;
    setNotifLoading(true); setNotifError(false);
    try {
      const res = await fetch('/api/admin/notifications?limit=20', { headers: { Authorization: `Bearer ${token}` } });
      if (!res.ok) throw new Error('fetch failed');
      const json = await res.json();
      if (json.success) setNotifications(json.data.notifications);
    } catch { setNotifError(true); }
    finally { setNotifLoading(false); }
  }, []);

  useEffect(() => {
    if (!admin) return;
    fetchNotifications();
    const interval = setInterval(fetchNotifications, POLL_INTERVAL_MS);
    return () => clearInterval(interval);
  }, [admin, fetchNotifications]);

  const markAllRead = async () => {
    const ids = notifications.map(n => n.id);
    setReadIds(prev => new Set([...prev, ...ids]));
    const token = localStorage.getItem('admin_token');
    if (token) await fetch('/api/admin/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ ids }) }).catch(() => {});
  };

  const markOneRead = async (id: string) => {
    setReadIds(prev => new Set([...prev, id]));
    const token = localStorage.getItem('admin_token');
    if (token) await fetch('/api/admin/notifications', { method: 'PATCH', headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify({ ids: [id] }) }).catch(() => {});
  };

  const displayedNotifications = notifications.map(n => ({ ...n, unread: n.unread && !readIds.has(n.id) }));
  const unreadCount = displayedNotifications.filter(n => n.unread).length;

  const handleLogout = async () => {
    await fetch('/api/admin/me', { method: 'DELETE' });
    localStorage.removeItem('admin_token');
    localStorage.removeItem('admin');
    router.push('/admin/signin');
  };

  // ── Password change submit ─────────────────────────────────────────────────
  const handlePasswordChange = async () => {
    setPwError(''); setPwSuccess('');
    if (!pwCurrent) { setPwError('Current password is required.'); return; }
    if (pwNew.length < 6) { setPwError('New password must be at least 6 characters.'); return; }
    if (pwNew !== pwConfirm) { setPwError('New passwords do not match.'); return; }

    setPwLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const res = await fetch('/api/admin/change-password', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ currentPassword: pwCurrent, newPassword: pwNew }),
      });
      const data = await res.json();
      if (!data.success) { setPwError(data.message || 'Failed to change password.'); return; }
      setPwSuccess('Password changed successfully.');
      resetPwForm();
    } catch {
      setPwError('Network error. Please try again.');
    } finally {
      setPwLoading(false);
    }
  };

  const pwStrength = (() => {
    if (pwNew.length === 0) return null;
    if (pwNew.length < 6)  return { label: 'Too short', color: '#f87171', bars: 1 };
    if (pwNew.length < 8)  return { label: 'Weak',      color: '#fb923c', bars: 2 };
    if (pwNew.length < 10) return { label: 'Fair',      color: '#facc15', bars: 3 };
    return { label: 'Strong', color: '#34d399', bars: 4 };
  })();

  if (!admin) {
    return (
      <div className="min-h-screen bg-[#080810] flex items-center justify-center">
        <div className="flex flex-col items-center gap-5">
          <div className="relative w-16 h-16">
            <div className="absolute inset-0 rounded-2xl bg-gradient-to-br from-blue-500 to-indigo-600 opacity-20 animate-pulse" />
            <div className="absolute inset-2 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/30">
              <svg className="w-5 h-5 text-white" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
              </svg>
            </div>
            <svg className="absolute inset-0 w-16 h-16 -rotate-90" viewBox="0 0 64 64">
              <circle cx="32" cy="32" r="28" fill="none" stroke="#3b82f6" strokeWidth="2" strokeOpacity="0.15" />
              <circle cx="32" cy="32" r="28" fill="none" stroke="#6366f1" strokeWidth="2" strokeDasharray="176" strokeDashoffset="44" strokeLinecap="round" className="animate-spin origin-center" style={{ animationDuration: '1.2s' }} />
            </svg>
          </div>
          <div className="text-center">
            <p className="text-white font-semibold text-sm">AttendanceIQ</p>
            <p className="text-slate-500 text-xs mt-0.5">Authenticating...</p>
          </div>
        </div>
      </div>
    );
  }

  const currentNav = navItems.find(item =>
    pathname === item.href ||
    (item.href !== '/admin/dashboard' && pathname.startsWith(item.href))
  );

  return (
    <div className="min-h-screen bg-[#080810] flex">
      <style>{`
        @keyframes fadeIn { from { opacity: 0 } to { opacity: 1 } }
        @keyframes slideInLeft { from { opacity: 0; transform: translateX(-100%) } to { opacity: 1; transform: translateX(0) } }
        @keyframes slideInDown { from { opacity: 0; transform: translateY(-8px) } to { opacity: 1; transform: translateY(0) } }
        @keyframes modalIn { from { opacity: 0; transform: scale(0.95) } to { opacity: 1; transform: scale(1) } }
        @keyframes spin { to { transform: rotate(360deg) } }

        .sidebar-item { transition: all 0.18s cubic-bezier(0.4,0,0.2,1); }
        .sidebar-item:hover { transform: translateX(3px); }
        .nav-icon-box { transition: all 0.18s ease; }
        .sidebar-item:hover .nav-icon-box { transform: scale(1.06); }
        .glass { backdrop-filter: blur(16px); -webkit-backdrop-filter: blur(16px); }
        .scrollbar-thin::-webkit-scrollbar { width: 3px; }
        .scrollbar-thin::-webkit-scrollbar-track { background: transparent; }
        .scrollbar-thin::-webkit-scrollbar-thumb { background: rgba(99,102,241,0.2); border-radius: 3px; }
        .page-enter { animation: fadeIn 0.25s ease both; }
        .sidebar-glow { box-shadow: 1px 0 0 rgba(99,102,241,0.08), inset -1px 0 0 rgba(255,255,255,0.02); }
        .dropdown-enter { animation: slideInDown 0.18s cubic-bezier(0.4,0,0.2,1) both; }
        .modal-enter { animation: modalIn 0.2s cubic-bezier(0.4,0,0.2,1) both; }
        .notif-item-hover:hover { background: rgba(255,255,255,0.03); }
        .notif-spinner { animation: spin 0.8s linear infinite; }
        .mobile-overlay {
          position: fixed; inset: 0;
          background: rgba(0,0,0,0.72);
          backdrop-filter: blur(4px);
          -webkit-backdrop-filter: blur(4px);
          z-index: 40;
          animation: fadeIn 0.2s ease both;
        }
      `}</style>

      {sidebarOpen && (
        <div className="mobile-overlay lg:hidden" onClick={() => setSidebarOpen(false)} aria-hidden="true" />
      )}

      {/* ─── SIDEBAR ─────────────────────────────────────────────────────── */}
      <aside
        className={`sidebar-glow fixed top-0 left-0 h-screen w-[230px] flex flex-col flex-shrink-0 lg:sticky lg:top-0 lg:translate-x-0 transition-transform duration-300 ease-out ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
        style={{ zIndex: 50, background: 'linear-gradient(180deg, #0c0c1d 0%, #090912 100%)', borderRight: '1px solid rgba(99,102,241,0.1)' }}
      >
        <div className="px-4 py-5 flex-shrink-0" style={{ borderBottom: '1px solid rgba(99,102,241,0.08)' }}>
          <div className="flex items-center gap-3">
            <div className="relative flex-shrink-0">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-lg shadow-blue-500/25">
                <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" />
                </svg>
              </div>
              <span className="absolute -bottom-0.5 -right-0.5 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-[#0c0c1d] shadow-sm shadow-emerald-500/40" />
            </div>
            <div>
              <p className="font-bold text-white text-[13px] tracking-tight">IAP Attendance</p>
              <p className="text-[9px] text-indigo-400/60 font-semibold tracking-[0.12em] uppercase mt-0.5">Admin Console</p>
            </div>
            <button className="ml-auto lg:hidden p-1.5 rounded-lg text-slate-500 hover:text-white hover:bg-white/8 transition-all" onClick={() => setSidebarOpen(false)}>
              <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        <nav className="flex-1 px-2.5 py-3 space-y-0.5 overflow-y-auto scrollbar-thin">
          <p className="text-[9px] text-slate-600 font-bold uppercase tracking-[0.15em] px-3 pt-2 pb-2.5">Navigation</p>
          {navItems.map((item) => {
            const isActive = pathname === item.href || (item.href !== '/admin/dashboard' && pathname.startsWith(item.href));
            return (
              <Link key={item.href} href={item.href} onClick={() => setSidebarOpen(false)}
                className={`sidebar-item flex items-center gap-3 px-3 py-2.5 rounded-xl text-[13px] font-medium relative group ${isActive ? item.activeBg : 'hover:bg-white/[0.035]'}`}>
                {isActive && <div className={`absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-6 rounded-r-full bg-gradient-to-b ${item.gradient} shadow-sm`} />}
                <div className={`nav-icon-box w-[28px] h-[28px] rounded-lg flex items-center justify-center flex-shrink-0 ${isActive ? `bg-gradient-to-br ${item.gradient} shadow-md` : 'bg-white/[0.04] group-hover:bg-white/[0.07]'}`}>
                  <span className={isActive ? 'text-white' : item.color} style={{ display: 'flex' }}>{item.icon}</span>
                </div>
                <span className={isActive ? 'text-white font-semibold' : 'text-slate-400 group-hover:text-slate-200'}>{item.label}</span>
                {isActive && <span className={`ml-auto w-1.5 h-1.5 rounded-full bg-gradient-to-r ${item.gradient}`} />}
              </Link>
            );
          })}
        </nav>

        <div className="p-2.5 flex-shrink-0" style={{ borderTop: '1px solid rgba(99,102,241,0.08)' }}>
          <div className="flex items-center gap-2.5 px-2.5 py-2.5 rounded-xl mb-1.5" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
            <div className="relative flex-shrink-0">
              <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-md shadow-blue-500/20">
                <span className="text-white text-xs font-bold">{admin.name?.charAt(0).toUpperCase()}</span>
              </div>
              <span className="absolute -bottom-px -right-px w-2 h-2 bg-emerald-400 rounded-full border border-[#0c0c1d]" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-white text-xs font-semibold truncate">{admin.name}</p>
              <p className="text-slate-500 text-[10px] capitalize">{admin.role}</p>
            </div>
          </div>
          <button onClick={handleLogout} className="w-full flex items-center gap-2 px-3 py-2 rounded-xl text-xs text-red-400/70 hover:text-red-300 hover:bg-red-500/8 transition-all group">
            <svg className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" />
            </svg>
            Sign Out
          </button>
        </div>
      </aside>

      {/* ─── MAIN CONTENT ─────────────────────────────────────────────────── */}
      <div className="flex-1 flex flex-col min-w-0 min-h-screen">

        {/* Topbar */}
        <header className="glass sticky top-0 flex-shrink-0 flex items-center gap-4 px-5 lg:px-6 py-3.5"
          style={{ background: 'rgba(8,8,16,0.9)', borderBottom: '1px solid rgba(99,102,241,0.07)', zIndex: 20 }}>
          <button onClick={() => setSidebarOpen(true)}
            className="lg:hidden flex items-center justify-center w-[34px] h-[34px] rounded-lg text-slate-400 hover:text-white transition-all"
            style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(99,102,241,0.1)' }}>
            <svg className="w-[18px] h-[18px]" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
          </button>

          <div className="hidden sm:flex items-center gap-1.5 text-xs">
            <span className="text-slate-600 font-medium">Admin</span>
            <svg className="w-3 h-3 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" /></svg>
            {currentNav && (
              <div className="flex items-center gap-1.5">
                <div className={`w-4 h-4 rounded-md bg-gradient-to-br ${currentNav.gradient} flex items-center justify-center`} style={{ padding: 2 }}>
                  <span className="text-white" style={{ transform: 'scale(0.7)', display: 'flex' }}>{currentNav.icon}</span>
                </div>
                <span className="text-slate-300 font-semibold">{currentNav.label}</span>
              </div>
            )}
          </div>
          <span className="sm:hidden text-white text-sm font-semibold">{currentNav?.label ?? 'Dashboard'}</span>

          <div className="flex-1" />

          <div className="flex items-center gap-2.5">
            <div className="hidden sm:flex items-center gap-1.5 text-[11px] px-2.5 py-1 rounded-full font-semibold"
              style={{ background: 'rgba(74,222,128,0.08)', border: '1px solid rgba(74,222,128,0.18)', color: '#4ade80' }}>
              <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />
              Live
            </div>

            {/* Notification bell */}
            <div className="relative" ref={notifRef}>
              <button
                onClick={() => { setNotificationsOpen(prev => !prev); setDropdownOpen(false); if (!notificationsOpen) fetchNotifications(); }}
                className="relative flex items-center justify-center w-[34px] h-[34px] rounded-[10px] transition-all hover:bg-white/[0.07]"
                style={{ background: notificationsOpen ? 'rgba(99,102,241,0.12)' : 'rgba(255,255,255,0.04)', border: notificationsOpen ? '1px solid rgba(99,102,241,0.3)' : '1px solid rgba(99,102,241,0.1)' }}>
                {notifLoading
                  ? <svg className="w-[16px] h-[16px] text-indigo-400 notif-spinner" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="2" strokeOpacity="0.25" /><path d="M12 2a10 10 0 0110 10" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
                  : <svg className="w-[16px] h-[16px] text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                }
                {unreadCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-[16px] h-[16px] px-[3px] flex items-center justify-center rounded-full text-white font-bold"
                    style={{ fontSize: '9px', background: '#6366f1', border: '2px solid #080810' }}>
                    {unreadCount}
                  </span>
                )}
              </button>

              {notificationsOpen && (
                <div className="dropdown-enter absolute right-0 top-[calc(100%+8px)] w-[300px] rounded-[14px] overflow-hidden"
                  style={{ background: '#0f0f1f', border: '1px solid rgba(99,102,241,0.18)', zIndex: 60, boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.06)' }}>
                  <div className="flex items-center justify-between px-3.5 py-3" style={{ borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
                    <div className="flex items-center gap-2">
                      <span className="text-white text-xs font-semibold">Notifications</span>
                      {unreadCount > 0 && <span className="px-1.5 py-0.5 rounded-md text-[10px] font-bold" style={{ background: 'rgba(99,102,241,0.2)', color: '#818cf8' }}>{unreadCount} new</span>}
                    </div>
                    <div className="flex items-center gap-2">
                      <button onClick={fetchNotifications} className="flex items-center justify-center w-5 h-5 rounded text-slate-500 hover:text-slate-300 transition-colors">
                        <svg className={`w-3.5 h-3.5 ${notifLoading ? 'notif-spinner' : ''}`} fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" /></svg>
                      </button>
                      {unreadCount > 0 && (
                        <button onClick={markAllRead} className="text-[11px] font-semibold transition-colors" style={{ color: '#6366f1' }}
                          onMouseOver={e => (e.currentTarget.style.color = '#818cf8')} onMouseOut={e => (e.currentTarget.style.color = '#6366f1')}>
                          Mark all read
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="overflow-y-auto scrollbar-thin" style={{ maxHeight: '264px' }}>
                    {notifError && (
                      <div className="py-6 flex flex-col items-center gap-2">
                        <svg className="w-7 h-7 text-red-500/50" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" /></svg>
                        <p className="text-slate-600 text-xs">Failed to load notifications</p>
                        <button onClick={fetchNotifications} className="text-[11px] font-semibold text-indigo-400 hover:text-indigo-300 transition-colors">Try again</button>
                      </div>
                    )}
                    {notifLoading && !notifError && displayedNotifications.length === 0 && (
                      <div className="p-3 space-y-2">
                        {[1,2,3].map(i => (
                          <div key={i} className="flex items-start gap-2.5 px-0.5 py-1 animate-pulse">
                            <div className="w-[30px] h-[30px] rounded-[8px] flex-shrink-0" style={{ background: 'rgba(99,102,241,0.1)' }} />
                            <div className="flex-1 space-y-1.5 pt-1">
                              <div className="h-2.5 rounded-full w-4/5" style={{ background: 'rgba(255,255,255,0.06)' }} />
                              <div className="h-2 rounded-full w-1/3" style={{ background: 'rgba(255,255,255,0.04)' }} />
                            </div>
                          </div>
                        ))}
                      </div>
                    )}
                    {!notifLoading && !notifError && displayedNotifications.length === 0 && (
                      <div className="py-8 flex flex-col items-center gap-2">
                        <svg className="w-8 h-8 text-slate-700" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                        <p className="text-slate-600 text-xs">No notifications today</p>
                      </div>
                    )}
                    {!notifError && displayedNotifications.map((notif) => {
                      const style = notifStyles[notif.type];
                      return (
                        <div key={notif.id} onClick={() => markOneRead(notif.id)}
                          className="notif-item-hover flex items-start gap-2.5 px-3.5 py-2.5 cursor-pointer transition-colors"
                          style={{ borderBottom: '1px solid rgba(255,255,255,0.03)', background: notif.unread ? 'rgba(99,102,241,0.04)' : 'transparent' }}>
                          <div className="w-[30px] h-[30px] rounded-[8px] flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: style.bg, color: style.color }}>
                            <NotificationIcon type={notif.type} />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-slate-300 text-[11.5px] leading-snug">{notif.text}</p>
                            <p className="text-slate-600 text-[10px] mt-0.5">{notif.time}</p>
                          </div>
                          {notif.unread && <span className="w-[6px] h-[6px] rounded-full bg-indigo-500 flex-shrink-0 mt-1.5" />}
                        </div>
                      );
                    })}
                  </div>

                  <div className="p-2" style={{ borderTop: '1px solid rgba(99,102,241,0.08)' }}>
                    <button onClick={() => setNotificationsOpen(false)}
                      className="w-full py-2 rounded-[10px] text-[11px] font-semibold transition-all"
                      style={{ background: 'rgba(99,102,241,0.1)', color: '#818cf8' }}
                      onMouseOver={e => (e.currentTarget.style.background = 'rgba(99,102,241,0.18)')}
                      onMouseOut={e => (e.currentTarget.style.background = 'rgba(99,102,241,0.1)')}>
                      Close
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Profile dropdown */}
            <div className="hidden sm:flex items-center relative" ref={dropdownRef}>
              <button
                onClick={() => { setDropdownOpen(!dropdownOpen); setNotificationsOpen(false); }}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg transition-all hover:bg-white/[0.06]"
                style={{ border: dropdownOpen ? '1px solid rgba(99,102,241,0.25)' : '1px solid transparent' }}>
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm flex-shrink-0">
                  <span className="text-white text-[10px] font-bold">{admin.name?.charAt(0).toUpperCase()}</span>
                </div>
                <span className="text-slate-300 text-sm font-medium">{admin.name}</span>
                <svg className={`w-3.5 h-3.5 text-slate-500 transition-transform duration-200 ${dropdownOpen ? 'rotate-180' : ''}`}
                  fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                  <path strokeLinecap="round" strokeLinejoin="round" d="M19 9l-7 7-7-7" />
                </svg>
              </button>

              {dropdownOpen && (
                <div className="dropdown-enter absolute right-0 top-[calc(100%+8px)] w-52 rounded-xl overflow-hidden"
                  style={{ background: '#0f0f1f', border: '1px solid rgba(99,102,241,0.18)', zIndex: 60, boxShadow: '0 8px 32px rgba(0,0,0,0.6), 0 0 0 1px rgba(99,102,241,0.06)' }}>
                  <div className="px-3.5 py-3" style={{ borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
                    <div className="flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0">
                        <span className="text-white text-xs font-bold">{admin.name?.charAt(0).toUpperCase()}</span>
                      </div>
                      <div className="min-w-0">
                        <p className="text-white text-xs font-semibold truncate">{admin.name}</p>
                        <p className="text-indigo-400/70 text-[10px] capitalize">{admin.role}</p>
                      </div>
                    </div>
                  </div>
                  <div className="p-1.5 space-y-0.5">
                    <button onClick={() => { setDropdownOpen(false); setProfileModalOpen(true); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-slate-300 text-xs font-medium hover:bg-white/[0.06] hover:text-white transition-all text-left">
                      <svg className="w-3.5 h-3.5 text-indigo-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z" /></svg>
                      View Profile
                    </button>
                    <div style={{ borderTop: '1px solid rgba(99,102,241,0.08)', margin: '4px 0' }} />
                    <button onClick={() => { setDropdownOpen(false); handleLogout(); }}
                      className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg text-red-400/80 text-xs font-medium hover:bg-red-500/8 hover:text-red-300 transition-all text-left">
                      <svg className="w-3.5 h-3.5 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a3 3 0 01-3 3H6a3 3 0 01-3-3V7a3 3 0 013-3h4a3 3 0 013 3v1" /></svg>
                      Sign Out
                    </button>
                  </div>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 p-4 lg:p-6 overflow-auto">
          <div className="page-enter">{children}</div>
        </main>

        <footer className="flex-shrink-0 px-6 py-3 flex items-center justify-between" style={{ borderTop: '1px solid rgba(99,102,241,0.06)' }}>
          <p className="text-slate-700 text-[11px] font-medium">AttendanceIQ</p>
          <p className="text-slate-700 text-[11px]">© {new Date().getFullYear()}</p>
        </footer>
      </div>

      {/* ─── PROFILE MODAL ──────────────────────────────────────────────────── */}
      {profileModalOpen && (
        <div className="fixed inset-0 flex items-center justify-center glass"
          style={{ background: 'rgba(0,0,0,0.75)', zIndex: 9999 }}
          onClick={closeProfileModal}>
          <div className="modal-enter w-[340px] rounded-2xl overflow-hidden"
            style={{ background: 'linear-gradient(180deg, #0f0f20 0%, #0a0a16 100%)', border: '1px solid rgba(99,102,241,0.2)', boxShadow: '0 24px 64px rgba(0,0,0,0.7), 0 0 0 1px rgba(99,102,241,0.08)' }}
            onClick={e => e.stopPropagation()}>

            {/* Header */}
            <div className="relative text-center px-6 pt-7 pb-5"
              style={{ background: 'linear-gradient(135deg, rgba(99,102,241,0.12) 0%, rgba(59,130,246,0.06) 100%)', borderBottom: '1px solid rgba(99,102,241,0.1)' }}>
              <button onClick={closeProfileModal}
                className="absolute top-3.5 right-3.5 w-7 h-7 rounded-lg flex items-center justify-center text-slate-500 hover:text-white hover:bg-white/8 transition-all">
                <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
              </button>
              <div className="relative inline-flex mb-3">
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-xl shadow-blue-500/20">
                  <span className="text-white text-xl font-bold">{admin.name?.charAt(0).toUpperCase()}</span>
                </div>
                <span className="absolute bottom-0.5 right-0.5 w-3 h-3 bg-emerald-400 rounded-full border-2 border-[#0f0f20]" />
              </div>
              <h3 className="text-white font-bold text-sm tracking-tight">{admin.name}</h3>
              <div className="inline-flex items-center gap-1.5 mt-1.5 px-2.5 py-1 rounded-full"
                style={{ background: 'rgba(99,102,241,0.15)', border: '1px solid rgba(99,102,241,0.2)' }}>
                <span className="w-1.5 h-1.5 bg-indigo-400 rounded-full" />
                <span className="text-indigo-300 text-[10px] font-semibold capitalize">{admin.role}</span>
              </div>

              {/* Tab switcher */}
              <div className="flex gap-1 mt-4 p-1 rounded-xl" style={{ background: 'rgba(0,0,0,0.25)' }}>
                <button onClick={() => { setPwTab(false); resetPwForm(); }}
                  className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold transition-all"
                  style={{ background: !pwTab ? 'rgba(99,102,241,0.3)' : 'transparent', color: !pwTab ? '#c7d2fe' : 'rgba(148,163,184,0.6)' }}>
                  Profile
                </button>
                <button onClick={() => { setPwTab(true); resetPwForm(); }}
                  className="flex-1 py-1.5 rounded-lg text-[11px] font-semibold transition-all"
                  style={{ background: pwTab ? 'rgba(99,102,241,0.3)' : 'transparent', color: pwTab ? '#c7d2fe' : 'rgba(148,163,184,0.6)' }}>
                  Change Password
                </button>
              </div>
            </div>

            {/* Body */}
            <div className="p-4">

              {/* ── Profile tab ── */}
              {!pwTab && (
                <div className="space-y-2">
                  {[
                    { label: 'Email', value: admin.email, icon: <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" /></svg> },
                    { label: 'Role', value: admin.role, pill: true, icon: <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg> },
                    { label: 'Admin ID', value: `#${admin.id?.slice(0, 8).toUpperCase()}`, mono: true, icon: <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M15 9h3.75M15 12h3.75M15 15h3.75M4.5 19.5h15a2.25 2.25 0 002.25-2.25V6.75A2.25 2.25 0 0019.5 4.5h-15a2.25 2.25 0 00-2.25 2.25v10.5A2.25 2.25 0 004.5 19.5zm6-10.125a1.875 1.875 0 11-3.75 0 1.875 1.875 0 013.75 0zm1.294 6.336a6.721 6.721 0 01-3.17.789 6.721 6.721 0 01-3.168-.789 3.376 3.376 0 016.338 0z" /></svg> },
                    { label: 'Status', value: 'Active', status: true, icon: <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12.75L11.25 15 15 9.75M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> },
                  ].map(row => (
                    <div key={row.label} className="flex items-center justify-between px-3 py-2.5 rounded-xl"
                      style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.04)' }}>
                      <div className="flex items-center gap-2 text-slate-500">
                        <span className="text-slate-600">{row.icon}</span>
                        <span className="text-xs">{row.label}</span>
                      </div>
                      {row.pill
                        ? <span className="text-indigo-300 text-[11px] font-semibold capitalize px-2 py-0.5 rounded-md" style={{ background: 'rgba(99,102,241,0.15)' }}>{row.value}</span>
                        : row.status
                        ? <span className="flex items-center gap-1.5 text-emerald-400 text-[11px] font-semibold"><span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse" />{row.value}</span>
                        : <span className={`text-slate-300 text-xs font-medium ${row.mono ? 'font-mono text-[11px] text-slate-400' : ''}`}>{row.value}</span>
                      }
                    </div>
                  ))}
                  <button onClick={closeProfileModal}
                    className="w-full mt-1 py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 active:scale-[0.98]"
                    style={{ background: 'linear-gradient(135deg, #3b82f6, #6366f1)' }}>
                    Close
                  </button>
                </div>
              )}

              {/* ── Change password tab ── */}
              {pwTab && (
                <div className="space-y-3">
                  {pwError && (
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl" style={{ background: 'rgba(239,68,68,0.07)', border: '1px solid rgba(239,68,68,0.18)' }}>
                      <svg className="w-3.5 h-3.5 text-red-400 flex-shrink-0" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
                      <span style={{ fontSize: 12, color: '#fca5a5' }}>{pwError}</span>
                    </div>
                  )}

                  {pwSuccess && (
                    <div className="flex items-center gap-2.5 px-3 py-2.5 rounded-xl" style={{ background: 'rgba(16,185,129,0.07)', border: '1px solid rgba(16,185,129,0.2)' }}>
                      <svg className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      <span style={{ fontSize: 12, color: '#6ee7b7' }}>{pwSuccess}</span>
                    </div>
                  )}

                  <PwField label="Current Password" value={pwCurrent} onChange={setPwCurrent} placeholder="Enter current password" />
                  <PwField label="New Password" value={pwNew} onChange={setPwNew} placeholder="Min. 6 characters" />

                  {/* Strength bar */}
                  {pwNew.length > 0 && pwStrength && (
                    <div>
                      <div style={{ display: 'flex', gap: 3, marginBottom: 4 }}>
                        {[1,2,3,4].map(i => (
                          <div key={i} style={{ flex: 1, height: 3, borderRadius: 2, background: i <= pwStrength.bars ? pwStrength.color : 'rgba(255,255,255,0.07)', transition: 'background 0.2s' }} />
                        ))}
                      </div>
                      <p style={{ fontSize: 10, color: pwStrength.color }}>{pwStrength.label}</p>
                    </div>
                  )}

                  <PwField label="Confirm New Password" value={pwConfirm} onChange={setPwConfirm} placeholder="Re-enter new password" />

                  {/* Match indicator */}
                  {pwConfirm.length > 0 && (
                    <p style={{ fontSize: 10, color: pwNew === pwConfirm ? '#34d399' : '#f87171' }}>
                      {pwNew === pwConfirm ? '✓ Passwords match' : '✗ Passwords do not match'}
                    </p>
                  )}

                  <button
                    onClick={handlePasswordChange}
                    disabled={pwLoading || pwNew.length < 6 || pwNew !== pwConfirm || !pwCurrent}
                    className="w-full py-2.5 rounded-xl text-white text-sm font-semibold transition-all hover:opacity-90 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                    style={{ background: 'linear-gradient(135deg, #6366f1, #4f46e5)', marginTop: 4 }}>
                    {pwLoading
                      ? <><svg className="w-3.5 h-3.5 notif-spinner" fill="none" viewBox="0 0 24 24"><circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.3)" strokeWidth="3"/><path d="M12 2a10 10 0 0110 10" stroke="white" strokeWidth="3" strokeLinecap="round"/></svg>Changing…</>
                      : <><svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 7a2 2 0 012 2m4 0a6 6 0 01-7.743 5.743L11 17H9v2H7v2H4a1 1 0 01-1-1v-2.586a1 1 0 01.293-.707l5.964-5.964A6 6 0 1121 9z" /></svg>Change Password</>
                    }
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}