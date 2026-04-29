'use client';

import { useState, useEffect, useRef, useCallback } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import Link from 'next/link';
import { ThemeProvider, useTheme } from './ThemeContext';

interface Employee {
  _id: string; employeeId: string; name: string;
  email: string; department?: string; designation?: string;
}

interface AppNotification {
  id: string; ticketId: string; type: string;
  status: 'approved' | 'rejected'; seenAt: number | null; createdAt: number;
}

const TYPE_LABEL: Record<string, string> = {
  leave: 'Leave Request', late_checkin: 'Late Check-in', overtime: 'Overtime Claim',
};

const NAV_ITEMS = [
  {
    href: '/dashboard', label: 'Terminal', color: '#818cf8',
    icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><path d="M14 17.5h7M17.5 14v7" /></svg>),
  },
  {
    href: '/scan', label: 'Access QR', color: '#34d399',
    icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M3 3h5v5H3zM16 3h5v5h-5zM3 16h5v5H3z" /><path d="M16 16h2v2h-2zM20 16h1v1h-1zM16 20h1v1h-1zM19 19h2v2h-2z" /><path d="M8 8h1v1H8zM15 8h1v1h-1zM8 15h1v1H8z" /></svg>),
  },
  {
    href: '/attendance', label: 'Attendance', color: '#f472b6',
    icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2" /><rect x="9" y="3" width="6" height="4" rx="1" /><path d="M9 12h6M9 16h4" /></svg>),
  },
  {
    href: '/tickets', label: 'Support', color: '#fb923c',
    icon: (<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} strokeLinecap="round" strokeLinejoin="round"><path d="M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z" /></svg>),
  },
];

// ── Notification Bell ─────────────────────────────────────────────────────────
function NotificationBell({ notifications, onMarkAllRead, onRemove, isDark }: {
  notifications: AppNotification[];
  onMarkAllRead: () => void;
  onRemove: (id: string) => void;
  isDark: boolean;
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  const unread = notifications.filter(n => !n.seenAt).length;
  const d = isDark;

  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener('mousedown', h);
    return () => document.removeEventListener('mousedown', h);
  }, []);

  return (
    <div ref={ref} className="relative">
      <button onClick={() => { setOpen(o => !o); if (!open) onMarkAllRead(); }}
        className={`relative p-1.5 rounded-xl transition-all hover:scale-105 ${d ? 'hover:bg-white/[0.07] text-slate-400 hover:text-slate-200' : 'hover:bg-slate-100 text-slate-500'}`}>
        <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.8}>
          <path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" />
        </svg>
        {unread > 0 && (
          <span className="absolute -top-0.5 -right-0.5 min-w-[16px] h-4 px-1 rounded-full text-[9px] font-black text-white flex items-center justify-center"
            style={{ background: 'linear-gradient(135deg,#ef4444,#dc2626)', boxShadow: '0 0 8px rgba(239,68,68,0.7)', animation: 'badgePop 0.3s cubic-bezier(0.34,1.56,0.64,1) both' }}>
            {unread > 9 ? '9+' : unread}
          </span>
        )}
      </button>
      {open && (
        <div className="absolute right-0 top-full mt-2 w-80 rounded-2xl overflow-hidden"
          style={{ zIndex: 300, background: d ? '#0d0e17' : '#ffffff', border: d ? '1px solid rgba(255,255,255,0.09)' : '1px solid rgba(0,0,0,0.08)', boxShadow: d ? '0 24px 60px rgba(0,0,0,0.7)' : '0 24px 60px rgba(0,0,0,0.15)', animation: 'dropdownIn 0.2s cubic-bezier(0.22,1,0.36,1) both' }}>
          <div className="flex items-center justify-between px-4 py-3" style={{ borderBottom: d ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(0,0,0,0.06)' }}>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-indigo-400" style={{ boxShadow: '0 0 6px #818cf8' }} />
              <p className={`text-xs font-bold ${d ? 'text-white' : 'text-slate-900'}`}>Notifications</p>
            </div>
            {notifications.length > 0 && <button onClick={onMarkAllRead} className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">Mark all read</button>}
          </div>
          <div className="max-h-[320px] overflow-y-auto" style={{ scrollbarWidth: 'thin' }}>
            {notifications.length === 0 ? (
              <div className="flex flex-col items-center py-10 gap-2">
                <svg className="w-8 h-8 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6 6 0 10-12 0v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9" /></svg>
                <p className={`text-xs ${d ? 'text-slate-600' : 'text-slate-400'}`}>All caught up!</p>
              </div>
            ) : notifications.map((n, i) => {
              const isApproved = n.status === 'approved';
              const color = isApproved ? '#34d399' : '#f87171';
              const bg    = isApproved ? 'rgba(52,211,153,0.08)' : 'rgba(248,113,113,0.08)';
              const bdr   = isApproved ? 'rgba(52,211,153,0.2)'  : 'rgba(248,113,113,0.2)';
              const isRead = !!n.seenAt;
              return (
                <div key={n.id} className="flex items-start gap-3 px-4 py-3 transition-colors group/item"
                  style={{ background: !isRead ? (d ? 'rgba(99,102,241,0.04)' : 'rgba(99,102,241,0.03)') : 'transparent', borderBottom: i < notifications.length - 1 ? (d ? '1px solid rgba(255,255,255,0.04)' : '1px solid rgba(0,0,0,0.04)') : 'none' }}>
                  <div className="w-8 h-8 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5" style={{ background: bg, border: `1px solid ${bdr}` }}>
                    {isApproved
                      ? <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" /></svg>
                      : <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke={color} strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>}
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className={`text-[11px] font-semibold leading-snug ${d ? 'text-slate-200' : 'text-slate-800'}`}>{TYPE_LABEL[n.type] ?? n.type} <span style={{ color }}>{isApproved ? 'approved' : 'rejected'}</span></p>
                    <p className="font-mono text-[10px] mt-0.5" style={{ color: '#818cf8' }}>{n.ticketId}</p>
                    <p className={`text-[10px] mt-1 ${d ? 'text-slate-600' : 'text-slate-400'}`}>{timeAgo(n.createdAt)}</p>
                  </div>
                  {!isRead
                    ? <span className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2" style={{ background: '#818cf8', boxShadow: '0 0 6px #818cf8' }} />
                    : <button onClick={(e) => { e.stopPropagation(); onRemove(n.id); }}
                        className={`flex-shrink-0 w-5 h-5 rounded-md flex items-center justify-center mt-0.5 opacity-0 group-hover/item:opacity-100 transition-opacity duration-150 ${d ? 'text-slate-500 hover:text-white hover:bg-white/[0.1]' : 'text-slate-400 hover:text-slate-700 hover:bg-slate-100'}`} title="Dismiss">
                        <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
                      </button>}
                </div>
              );
            })}
          </div>
          {notifications.length > 0 && (
            <div style={{ borderTop: d ? '1px solid rgba(255,255,255,0.06)' : '1px solid rgba(0,0,0,0.06)' }} className="px-4 py-2.5">
              <Link href="/tickets" onClick={() => setOpen(false)} className="text-[10px] text-indigo-400 hover:text-indigo-300 font-semibold transition-colors">View all tickets →</Link>
            </div>
          )}
        </div>
      )}
    </div>
  );
}

function timeAgo(ts: number): string {
  const diff = Date.now() - ts;
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

// ── Shared Sidebar Inner Content ──────────────────────────────────────────────
function SidebarInner({ d, SB_BG, BORDER, time, pathname, employee, initials, onClose, onLogout }: {
  d: boolean; SB_BG: string; BORDER: string; time: string; pathname: string;
  employee: Employee; initials: string; onClose: () => void; onLogout: () => void;
}) {
  return (
    <div className="flex flex-col h-full pt-7 pb-5 px-4 overflow-y-auto">
      {/* Logo */}
      <div className="flex items-center gap-3 mb-8 px-1">
        <div className="relative w-16 h-9 flex-shrink-0">
          <div className="w-full h-full rounded-xl overflow-hidden flex items-center justify-center"
            style={{ background: '#0f1018', boxShadow: '0 0 0 1px rgba(99,102,241,0.5), 0 0 24px rgba(99,102,241,0.22)' }}>
            <img src="/logo.webp" alt="logo" className="w-full h-full object-contain" />
          </div>
          <span className="absolute -top-0.5 -right-0.5 w-2.5 h-2.5 rounded-full bg-emerald-400"
            style={{ border: `2px solid ${SB_BG}`, boxShadow: '0 0 8px rgba(52,211,153,0.7)' }} />
        </div>
        <div>
          <p className="text-sm font-black leading-tight" style={{ color: d ? '#ffffff' : '#0f172a' }}>IT ACADEMY PRO</p>
          <p className="text-[10px] tracking-[0.2em] font-semibold text-indigo-400 uppercase mt-0.5">Employee Portal</p>
        </div>
      </div>

      {/* Clock */}
      <div className="flex items-center justify-between mb-5 px-3 py-2 rounded-xl text-[10px] font-mono"
        style={{ background: d ? 'rgba(255,255,255,0.04)' : '#f1f5f9', border: `1px solid ${BORDER}` }}>
        <span style={{ color: d ? '#475569' : '#94a3b8' }}>SYS·TIME</span>
        <span className="font-bold tabular-nums" style={{ color: d ? '#a5b4fc' : '#4f46e5' }}>{time}</span>
      </div>

      {/* Nav */}
      <nav className="flex-1 space-y-0.5">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link key={item.href} href={item.href} onClick={onClose}
              className="relative flex items-center gap-3 px-3 py-2.5 rounded-xl text-[12px] font-medium transition-all duration-200 overflow-hidden"
              style={{ color: active ? (d ? '#ffffff' : '#4338ca') : (d ? '#64748b' : '#64748b'), background: active ? (d ? `${item.color}15` : `${item.color}12`) : 'transparent', border: active ? `1px solid ${item.color}25` : '1px solid transparent' }}>
              {active && <span className="absolute left-0 top-1/2 -translate-y-1/2 w-[3px] h-5 rounded-r-full" style={{ background: item.color, boxShadow: `0 0 12px ${item.color}` }} />}
              <span className="w-[17px] h-[17px] flex-shrink-0 relative z-10" style={{ color: active ? item.color : 'currentColor' }}>{item.icon}</span>
              <span className="relative z-10">{item.label}</span>
              {active && <span className="ml-auto w-1.5 h-1.5 rounded-full flex-shrink-0" style={{ background: item.color, boxShadow: `0 0 8px ${item.color}` }} />}
            </Link>
          );
        })}
      </nav>

      <div className="my-4 h-px" style={{ background: d ? 'rgba(255,255,255,0.06)' : '#e2e8f0' }} />

      {/* User card */}
      <div className="rounded-xl p-3.5" style={{ background: d ? 'rgba(255,255,255,0.03)' : '#f8fafc', border: `1px solid ${BORDER}` }}>
        <div className="flex items-center gap-2.5 mb-3">
          <div className="w-8 h-8 rounded-full flex items-center justify-center text-[10px] font-black flex-shrink-0 text-white"
            style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)', boxShadow: '0 4px 12px rgba(99,102,241,0.4)' }}>{initials}</div>
          <div className="min-w-0 flex-1">
            <p className="text-[11px] font-semibold truncate" style={{ color: d ? '#ffffff' : '#0f172a' }}>{employee.name}</p>
            <p className="text-[9px] font-mono text-indigo-400">{employee.employeeId}</p>
          </div>
          <span className="flex-shrink-0 text-[8px] px-1.5 py-0.5 rounded-full font-bold"
            style={{ background: 'rgba(52,211,153,0.15)', color: '#34d399', border: '1px solid rgba(52,211,153,0.3)' }}>●</span>
        </div>
        <button onClick={onLogout}
          className="w-full py-2 rounded-lg text-[9px] font-bold uppercase tracking-[0.2em] transition-all hover:scale-[1.02] active:scale-95"
          style={{ background: d ? 'rgba(239,68,68,0.09)' : '#fff1f2', color: '#f87171', border: d ? '1px solid rgba(239,68,68,0.2)' : '1px solid #fecaca' }}>
          ⏏ Eject Session
        </button>
      </div>
    </div>
  );
}

// ── Layout ────────────────────────────────────────────────────────────────────
function LayoutInner({ children }: { children: React.ReactNode }) {
  const router   = useRouter();
  const pathname = usePathname();
  const { isDark: d, toggle: toggleTheme } = useTheme();

  const [employee, setEmployee]           = useState<Employee | null>(null);
  const [sidebarOpen, setSidebarOpen]     = useState(false);
  const [time, setTime]                   = useState('');
  const [notifications, setNotifications] = useState<AppNotification[]>([]);

  const prevStatusRef   = useRef<Map<string, string>>(new Map());
  const notifsLoadedRef = useRef(false);
  const pollRef         = useRef<() => Promise<void>>(async () => {});

  useEffect(() => { setSidebarOpen(false); }, [pathname]);
  useEffect(() => { const h = () => { if (window.innerWidth >= 1024) setSidebarOpen(false); }; window.addEventListener('resize', h); return () => window.removeEventListener('resize', h); }, []);
  useEffect(() => { document.body.style.overflow = sidebarOpen ? 'hidden' : ''; return () => { document.body.style.overflow = ''; }; }, [sidebarOpen]);
  useEffect(() => { const s = localStorage.getItem('employee'); if (!s) { router.push('/signin'); return; } setEmployee(JSON.parse(s)); }, [router]);
  useEffect(() => { if (notifsLoadedRef.current) return; notifsLoadedRef.current = true; try { const s = localStorage.getItem('emp_notifications'); if (s) setNotifications(JSON.parse(s)); } catch {} }, []);
  useEffect(() => { if (!notifsLoadedRef.current) return; localStorage.setItem('emp_notifications', JSON.stringify(notifications.slice(0, 50))); }, [notifications]);

  const pollTickets = useCallback(async () => {
    try {
      const token = localStorage.getItem('employee_token');
      if (!token) return;
      const res = await fetch('/api/employee/tickets', { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (!data.success) return;
      const prev = prevStatusRef.current;
      const newNotifs: AppNotification[] = [];
      data.data.forEach((t: any) => {
        const old = prev.get(t._id);
        const nw: string = t.status;
        if (old === 'pending' && (nw === 'approved' || nw === 'rejected'))
          newNotifs.push({ id: t._id, ticketId: t.ticketId || `#${t._id.slice(-8).toUpperCase()}`, type: t.type, status: nw as 'approved' | 'rejected', seenAt: null, createdAt: Date.now() });
        prev.set(t._id, nw);
      });
      if (newNotifs.length > 0) setNotifications(p => [...newNotifs, ...p].slice(0, 50));
    } catch (err) { console.error('pollTickets error:', err); }
  }, []);

  useEffect(() => { pollRef.current = pollTickets; }, [pollTickets]);
  useEffect(() => { pollRef.current(); const id = setInterval(() => pollRef.current(), 8_000); return () => clearInterval(id); }, []);

  const markAllRead        = () => setNotifications(p => p.map(n => n.seenAt ? n : { ...n, seenAt: Date.now() }));
  const removeNotification = useCallback((id: string) => setNotifications(p => p.filter(n => n.id !== id)), []);

  useEffect(() => {
    const tick = () => setTime(new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false }));
    tick(); const id = setInterval(tick, 1000); return () => clearInterval(id);
  }, []);

  if (!employee) return null;

  const initials   = employee.name?.split(' ').map(n => n[0]).join('').slice(0, 2).toUpperCase();
  const activeItem = NAV_ITEMS.find(i => i.href === pathname);
  const pageLabel  = activeItem?.label ?? pathname.split('/').filter(Boolean).pop()?.replace(/-/g, ' ') ?? 'Overview';

  const SB_BG  = d ? '#0b0c15' : '#ffffff';
  const MAIN_BG = d ? '#09090f' : '#f5f6fa';
  const HDR_BG  = d ? '#0b0c15' : '#ffffff';
  const BORDER  = d ? 'rgba(255,255,255,0.07)' : 'rgba(226,232,240,0.9)';

  const sharedSidebarProps = {
    d, SB_BG, BORDER, time, pathname, employee, initials,
    onClose: () => setSidebarOpen(false),
    onLogout: () => { localStorage.clear(); router.push('/signin'); },
  };

  return (
    <>
      <style jsx global>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:ital,opsz,wght@0,9..40,300;0,9..40,400;0,9..40,600;0,9..40,800;0,9..40,900;1,9..40,800&display=swap');
        @keyframes drift1     { 0%{transform:translate(0,0) scale(1)} 50%{transform:translate(50px,-70px) scale(1.1)} 100%{transform:translate(-40px,35px) scale(0.94)} }
        @keyframes drift2     { 0%{transform:translate(0,0) scale(1)} 50%{transform:translate(-60px,50px) scale(1.12)} 100%{transform:translate(35px,-25px) scale(0.91)} }
        @keyframes badgePop   { from{opacity:0;transform:scale(0.4)} to{opacity:1;transform:scale(1)} }
        @keyframes dropdownIn { from{opacity:0;transform:translateY(-8px) scale(0.97)} to{opacity:1;transform:translateY(0) scale(1)} }
      `}</style>

      <div style={{ fontFamily: "'DM Sans',system-ui,sans-serif", background: d ? '#05060a' : '#eef0f8', color: d ? '#e2e8f0' : '#1e293b' }}
        className="min-h-screen overflow-hidden selection:bg-indigo-400/30">

        {/* Ambient BG */}
        <div className="fixed inset-0 pointer-events-none overflow-hidden" style={{ zIndex: 0 }}>
          <div className={`absolute -top-[20%] -left-[10%] w-[70%] h-[70%] rounded-full blur-[160px] ${d ? 'bg-indigo-600/[0.09]' : 'bg-indigo-400/25'}`} style={{ animation: 'drift1 22s ease-in-out infinite alternate' }} />
          <div className={`absolute -bottom-[20%] -right-[10%] w-[65%] h-[65%] rounded-full blur-[160px] ${d ? 'bg-violet-700/[0.08]' : 'bg-violet-300/30'}`} style={{ animation: 'drift2 28s ease-in-out infinite alternate' }} />
          {d && <div className="absolute inset-0 opacity-[0.022]" style={{ backgroundImage: 'repeating-linear-gradient(0deg,transparent,transparent 40px,rgba(99,102,241,0.3) 40px,rgba(99,102,241,0.3) 41px),repeating-linear-gradient(90deg,transparent,transparent 40px,rgba(99,102,241,0.3) 40px,rgba(99,102,241,0.3) 41px)' }} />}
        </div>

        {/* ════ MOBILE-ONLY DRAWER ════ */}
        {/* Backdrop */}
        <div
          onClick={() => setSidebarOpen(false)}
          className="lg:hidden fixed inset-0"
          style={{ zIndex: 150, background: 'rgba(0,0,0,0.75)', opacity: sidebarOpen ? 1 : 0, pointerEvents: sidebarOpen ? 'auto' : 'none', transition: 'opacity 0.3s ease' }}
        />
        {/* Drawer */}
        <div
          className="lg:hidden fixed top-0 left-0 h-full w-[260px] flex flex-col overflow-hidden"
          style={{ zIndex: 200, background: SB_BG, borderRight: `1px solid ${BORDER}`, boxShadow: sidebarOpen ? '8px 0 48px rgba(0,0,0,0.6)' : 'none', transform: sidebarOpen ? 'translateX(0)' : 'translateX(-260px)', transition: 'transform 0.35s cubic-bezier(0.22,1,0.36,1)', willChange: 'transform' }}>
          {/* Rainbow line */}
          <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: 'linear-gradient(90deg,#6366f1,#a855f7,#ec4899,#f97316)', zIndex: 1 }} />
          {/* Close btn */}
          <button onClick={() => setSidebarOpen(false)}
            className="absolute top-4 right-4 w-8 h-8 rounded-xl flex items-center justify-center"
            style={{ zIndex: 2, background: d ? 'rgba(255,255,255,0.08)' : '#f1f5f9', color: d ? '#94a3b8' : '#64748b' }}
            aria-label="Close sidebar">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
          <SidebarInner {...sharedSidebarProps} />
        </div>

        {/* ── Page shell ── */}
        <div className="relative flex h-screen gap-0 lg:gap-3 p-0 lg:p-3" style={{ zIndex: 10 }}>

          {/* ════ DESKTOP-ONLY SIDEBAR (static, in flex flow) ════ */}
          <aside className="hidden lg:flex flex-col w-[260px] flex-shrink-0 rounded-2xl overflow-hidden relative"
            style={{ background: SB_BG, border: `1px solid ${BORDER}` }}>
            <div className="absolute top-0 left-0 right-0 h-[2px]" style={{ background: 'linear-gradient(90deg,#6366f1,#a855f7,#ec4899,#f97316)', zIndex: 1 }} />
            <SidebarInner {...sharedSidebarProps} />
          </aside>

          {/* ════ MAIN CONTENT ════ */}
          <main className="flex-1 flex flex-col min-w-0 overflow-hidden lg:rounded-2xl"
            style={{ background: MAIN_BG, border: `1px solid ${BORDER}` }}>

            {/* Header */}
            <header className="flex-shrink-0 flex items-center justify-between px-5 lg:px-8 h-[58px]"
              style={{ background: HDR_BG, borderBottom: `1px solid ${BORDER}` }}>
              <div className="flex items-center gap-3">
                {/* Hamburger */}
                <button onClick={() => setSidebarOpen(s => !s)}
                  className="lg:hidden p-2 rounded-xl transition-all active:scale-90"
                  style={{ background: d ? 'rgba(255,255,255,0.07)' : '#f1f5f9', color: d ? '#94a3b8' : '#475569' }}
                  aria-label="Open menu">
                  <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" /></svg>
                </button>
                <div className="flex items-center gap-2">
                  {activeItem && <span className="w-2 h-2 rounded-full flex-shrink-0" style={{ background: activeItem.color, boxShadow: `0 0 10px ${activeItem.color}` }} />}
                  <div>
                    <p className="text-[8px] font-bold uppercase tracking-[0.35em]" style={{ color: d ? '#475569' : '#94a3b8' }}>Active Module</p>
                    <p className="text-[14px] font-black tracking-tight leading-tight capitalize" style={{ color: d ? '#ffffff' : '#0f172a' }}>{pageLabel}</p>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <NotificationBell notifications={notifications} onMarkAllRead={markAllRead} onRemove={removeNotification} isDark={d} />
                <button onClick={toggleTheme}
                  className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[10px] font-semibold transition-all hover:scale-105"
                  style={{ background: d ? 'rgba(255,255,255,0.05)' : '#ffffff', border: `1px solid ${BORDER}`, color: d ? '#cbd5e1' : '#475569' }}>
                  {d
                    ? <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 2a1 1 0 011 1v1a1 1 0 11-2 0V3a1 1 0 011-1zm4.22 1.78a1 1 0 010 1.415l-.707.707a1 1 0 11-1.414-1.415l.707-.707a1 1 0 011.414 0zM18 10a1 1 0 01-1 1h-1a1 1 0 110-2h1a1 1 0 011 1zm-2.22 4.22a1 1 0 01-1.415 0l-.707-.707a1 1 0 111.415-1.414l.707.707a1 1 0 010 1.414zM10 18a1 1 0 01-1-1v-1a1 1 0 112 0v1a1 1 0 01-1 1zm-4.22-1.78a1 1 0 010-1.415l.707-.707a1 1 0 011.414 1.415l-.707.707a1 1 0 01-1.414 0zM2 10a1 1 0 011-1h1a1 1 0 110 2H3a1 1 0 01-1-1zm2.22-4.22a1 1 0 011.414 0l.707.707A1 1 0 114.928 7.9l-.707-.707a1 1 0 010-1.414zM10 7a3 3 0 100 6 3 3 0 000-6z" clipRule="evenodd" /></svg>
                    : <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20"><path d="M17.293 13.293A8 8 0 016.707 2.707a8.001 8.001 0 1010.586 10.586z" /></svg>}
                  {d ? 'Light' : 'Dark'}
                </button>
                <div className="flex items-center gap-2 pl-1.5 pr-3 py-1 rounded-xl"
                  style={{ background: d ? 'rgba(255,255,255,0.04)' : '#ffffff', border: `1px solid ${BORDER}` }}>
                  <div className="w-6 h-6 rounded-full flex items-center justify-center text-[9px] font-black text-white"
                    style={{ background: 'linear-gradient(135deg,#6366f1,#a855f7)' }}>{initials}</div>
                  <span className="text-[10px] font-semibold hidden sm:block" style={{ color: d ? '#cbd5e1' : '#475569' }}>{employee.name.split(' ')[0]}</span>
                </div>
              </div>
            </header>

            {/* Accent line */}
            <div className="h-[1px] flex-shrink-0" style={{ background: activeItem ? `linear-gradient(90deg,${activeItem.color}60,${activeItem.color}20 40%,transparent 70%)` : 'transparent' }} />

            {/* Content */}
            <div className="flex-1 overflow-y-auto px-5 lg:px-8 py-7"
              style={{ scrollbarWidth: 'thin', scrollbarColor: d ? 'rgba(99,102,241,0.2) transparent' : 'rgba(99,102,241,0.15) transparent' }}>
              <div className="max-w-[1400px] mx-auto">{children}</div>
            </div>

            {/* Footer */}
            <footer className="flex-shrink-0 flex items-center justify-between px-5 lg:px-8 h-9"
              style={{ borderTop: `1px solid ${BORDER}`, background: d ? 'rgba(9,9,15,0.6)' : 'rgba(255,255,255,0.5)' }}>
              <div className="flex items-center gap-2">
                <span className="w-1 h-1 rounded-full" style={{ background: '#6366f1', boxShadow: '0 0 5px #6366f1' }} />
                <span className="text-[8px] font-mono font-semibold tracking-[0.4em] uppercase" style={{ color: d ? '#334155' : '#94a3b8' }}>IT Academy Pro</span>
              </div>
              <span className="text-[8px] font-mono tracking-widest" style={{ color: d ? '#334155' : '#94a3b8' }}>{employee.department ?? 'All Systems Nominal'}</span>
            </footer>
          </main>
        </div>
      </div>
    </>
  );
}

export default function EmployeeLayout({ children }: { children: React.ReactNode }) {
  return <ThemeProvider><LayoutInner>{children}</LayoutInner></ThemeProvider>;
}