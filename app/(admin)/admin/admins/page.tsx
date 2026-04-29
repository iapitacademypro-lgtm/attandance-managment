'use client';
import { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';

interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'superadmin';
  createdAt: string;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

// ── Styles ────────────────────────────────────────────────────────────────────
const G = `
  @keyframes overlayIn  { from{opacity:0}to{opacity:1} }
  @keyframes panelIn    { from{opacity:0;transform:translateY(20px) scale(0.97)}to{opacity:1;transform:translateY(0) scale(1)} }
  @keyframes panelInMob { from{opacity:0;transform:translateY(100%)}to{opacity:1;transform:translateY(0)} }
  @keyframes spin       { to{transform:rotate(360deg)} }

  .g-overlay { animation:overlayIn 0.18s ease both; }
  .g-panel   { animation:panelIn 0.24s cubic-bezier(0.22,1,0.36,1) both; }
  .g-spin    { animation:spin 0.75s linear infinite; }

  .g-inp {
    width:100%; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08);
    border-radius:10px; padding:10px 14px; color:#f1f5f9; font-size:13px; outline:none;
    transition:border-color .15s,box-shadow .15s; font-family:inherit; -webkit-appearance:none;
    box-sizing:border-box;
  }
  .g-inp::placeholder { color:rgba(148,163,184,0.3); }
  .g-inp:hover  { border-color:rgba(255,255,255,0.13); }
  .g-inp:focus  { border-color:rgba(99,102,241,0.5); box-shadow:0 0 0 3px rgba(99,102,241,0.08); }
  select.g-inp option { background:#0e0e1a; }

  .g-pw-wrap { position:relative; }
  .g-pw-inp {
    width:100%; background:rgba(255,255,255,0.04); border:1px solid rgba(255,255,255,0.08);
    border-radius:10px; padding:10px 38px 10px 14px; color:#f1f5f9; font-size:13px; outline:none;
    transition:border-color .15s,box-shadow .15s; font-family:ui-monospace,monospace;
    -webkit-appearance:none; box-sizing:border-box;
  }
  .g-pw-inp::placeholder { color:rgba(148,163,184,0.3); font-family:inherit; }
  .g-pw-inp:hover  { border-color:rgba(255,255,255,0.13); }
  .g-pw-inp:focus  { border-color:rgba(99,102,241,0.5); box-shadow:0 0 0 3px rgba(99,102,241,0.08); }
  .g-pw-btn {
    position:absolute; right:10px; top:50%; transform:translateY(-50%);
    background:none; border:none; cursor:pointer; color:rgba(100,116,139,0.5);
    display:flex; align-items:center; padding:4px; border-radius:6px; transition:color .12s;
  }
  .g-pw-btn:hover { color:rgba(148,163,184,0.85); }

  .g-lbl { display:block; font-size:10px; font-weight:700; color:rgba(148,163,184,0.55); text-transform:uppercase; letter-spacing:.07em; margin-bottom:5px; }
  .g-req { color:#f87171; margin-left:2px; }

  .g-btn-primary {
    display:inline-flex; align-items:center; justify-content:center; gap:6px;
    padding:10px 18px; border-radius:10px; font-size:13px; font-weight:600; color:#fff;
    border:none; cursor:pointer; transition:all .15s; white-space:nowrap;
    background:linear-gradient(135deg,#6366f1,#4f46e5);
    box-shadow:0 4px 14px rgba(99,102,241,0.28);
  }
  .g-btn-primary:hover   { opacity:.9; transform:translateY(-1px); }
  .g-btn-primary:active  { transform:translateY(0); }
  .g-btn-primary:disabled{ opacity:.4; cursor:not-allowed; transform:none; }

  .g-btn-ghost {
    display:inline-flex; align-items:center; justify-content:center; gap:6px;
    padding:10px 16px; border-radius:10px; font-size:13px; font-weight:500;
    color:rgba(148,163,184,0.8); background:rgba(255,255,255,0.04);
    border:1px solid rgba(255,255,255,0.07); cursor:pointer; transition:all .15s; white-space:nowrap;
  }
  .g-btn-ghost:hover { background:rgba(255,255,255,0.07); color:#e2e8f0; }

  .g-row { transition:background .12s; }
  .g-row:hover { background:rgba(255,255,255,0.02); }

  .g-modal-wrap {
    position:fixed; inset:0; display:flex; align-items:flex-end; z-index:9999;
  }
  @media(min-width:640px){ .g-modal-wrap { align-items:center; justify-content:center; padding:16px; } }
  .g-modal-bd  { position:absolute; inset:0; background:rgba(0,0,0,0.78); backdrop-filter:blur(12px); }
  .g-modal-box {
    position:relative; z-index:1; width:100%;
    background:linear-gradient(160deg,#12121e,#0d0d18);
    border:1px solid rgba(255,255,255,0.07); border-radius:20px 20px 0 0;
    overflow:hidden; max-height:92vh; display:flex; flex-direction:column;
    box-shadow:0 40px 100px rgba(0,0,0,0.65);
  }
  @media(min-width:640px){ .g-modal-box { border-radius:20px; max-height:88vh; max-width:500px; } }
  .g-drag { display:flex; justify-content:center; padding:10px 0 4px; flex-shrink:0; }
  .g-drag-bar { width:36px; height:4px; border-radius:2px; background:rgba(255,255,255,0.12); }
  @media(min-width:640px){ .g-drag{ display:none; } }

  .g-scroll { overflow-y:auto; scrollbar-width:thin; scrollbar-color:rgba(99,102,241,0.25) transparent; }
  .g-scroll::-webkit-scrollbar { width:4px; }
  .g-scroll::-webkit-scrollbar-thumb { background:rgba(99,102,241,0.25); border-radius:4px; }

  .g-badge-admin { background:rgba(99,102,241,0.12); color:#a5b4fc; border:1px solid rgba(99,102,241,0.2); }
  .g-badge-superadmin { background:rgba(245,158,11,0.12); color:#fbbf24; border:1px solid rgba(245,158,11,0.2); }
`;

// ── Helpers ───────────────────────────────────────────────────────────────────
function Spinner({ size = 14 }: { size?: number }) {
  return (
    <svg className="g-spin" width={size} height={size} viewBox="0 0 24 24" fill="none">
      <circle cx="12" cy="12" r="10" stroke="rgba(255,255,255,0.2)" strokeWidth="4" />
      <path fill="rgba(255,255,255,0.85)" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
    </svg>
  );
}

function ErrorBanner({ msg }: { msg: string }) {
  return (
    <div style={{ display:'flex', alignItems:'center', gap:10, background:'rgba(239,68,68,0.07)', border:'1px solid rgba(239,68,68,0.18)', borderRadius:10, padding:'10px 14px' }}>
      <svg width="14" height="14" fill="#f87171" viewBox="0 0 20 20" style={{ flexShrink:0 }}><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>
      <span style={{ fontSize:12, color:'#fca5a5' }}>{msg}</span>
    </div>
  );
}

function PwInput({ label, value, onChange, placeholder, required }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; required?: boolean }) {
  const [show, setShow] = useState(false);
  return (
    <div>
      <label className="g-lbl">{label}{required && <span className="g-req">*</span>}</label>
      <div className="g-pw-wrap">
        <input className="g-pw-inp" type={show ? 'text' : 'password'} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder} autoComplete="new-password" />
        <button type="button" className="g-pw-btn" onClick={() => setShow(s => !s)} tabIndex={-1}>
          {show
            ? <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" /></svg>
            : <svg width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
          }
        </button>
      </div>
    </div>
  );
}

function Avatar({ name, size = 34 }: { name: string; size?: number }) {
  const colors = [['#6366f1','#8b5cf6'],['#3b82f6','#6366f1'],['#10b981','#3b82f6'],['#f59e0b','#ef4444'],['#8b5cf6','#ec4899']];
  const [from, to] = colors[name.charCodeAt(0) % colors.length];
  return (
    <div style={{ width:size, height:size, borderRadius:'50%', flexShrink:0, background:`linear-gradient(135deg,${from},${to})`, display:'flex', alignItems:'center', justifyContent:'center', fontSize:size*0.35, fontWeight:700, color:'#fff', boxShadow:`0 2px 8px ${from}40` }}>
      {name.charAt(0).toUpperCase()}
    </div>
  );
}

// ── Modal shell ───────────────────────────────────────────────────────────────
function Modal({ onClose, children }: { onClose: () => void; children: React.ReactNode }) {
  const [mounted, setMounted] = useState(false);
  useEffect(() => {
    setMounted(true);
    const sw = window.innerWidth - document.documentElement.clientWidth;
    document.body.style.overflow = 'hidden';
    document.body.style.paddingRight = `${sw}px`;
    const fn = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
    window.addEventListener('keydown', fn);
    return () => { document.body.style.overflow = ''; document.body.style.paddingRight = ''; window.removeEventListener('keydown', fn); };
  }, [onClose]);
  if (!mounted) return null;
  return createPortal(
    <div className="g-modal-wrap g-overlay">
      <div className="g-modal-bd" onClick={onClose} />
      <div className="g-panel g-modal-box">
        <div className="g-drag"><div className="g-drag-bar" /></div>
        {children}
      </div>
    </div>,
    document.body
  );
}

// ── Add / Edit Modal ──────────────────────────────────────────────────────────
function AdminFormModal({
  mode, admin, onClose, onSuccess,
}: {
  mode: 'add' | 'edit';
  admin?: AdminUser;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [form, setForm] = useState({
    name:     admin?.name     || '',
    email:    admin?.email    || '',
    role:     admin?.role     || 'admin',
    password: '',
  });
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const pwStrength = (() => {
    if (!form.password) return null;
    if (form.password.length < 6)  return { label:'Too short', color:'#f87171', w:1 };
    if (form.password.length < 8)  return { label:'Weak',      color:'#fb923c', w:2 };
    if (form.password.length < 10) return { label:'Fair',      color:'#facc15', w:3 };
    return { label:'Strong', color:'#34d399', w:4 };
  })();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!form.name.trim()) { setError('Name is required.'); return; }
    if (!form.email.trim()) { setError('Email is required.'); return; }
    if (mode === 'add' && !form.password) { setError('Password is required.'); return; }
    if (form.password && form.password.length < 6) { setError('Password must be at least 6 characters.'); return; }

    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const url    = mode === 'add' ? '/api/admin/admins' : `/api/admin/admins/${admin!._id}`;
      const method = mode === 'add' ? 'POST' : 'PUT';
      const body: Record<string, string> = { name: form.name.trim(), email: form.email.trim(), role: form.role };
      if (form.password) body.password = form.password;

      const res  = await fetch(url, { method, headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` }, body: JSON.stringify(body) });
      const data = await res.json();
      if (!data.success) { setError(data.message); return; }
      onSuccess();
    } catch { setError('Network error. Please try again.'); }
    finally { setLoading(false); }
  };

  return (
    <Modal onClose={onClose}>
      {/* Header */}
      <div style={{ display:'flex', alignItems:'center', gap:14, padding:'14px 18px', borderBottom:'1px solid rgba(255,255,255,0.05)', flexShrink:0 }}>
        <div style={{ width:36, height:36, borderRadius:10, flexShrink:0, background: mode === 'add' ? 'linear-gradient(135deg,#6366f1,#4f46e5)' : 'linear-gradient(135deg,#8b5cf6,#7c3aed)', display:'flex', alignItems:'center', justifyContent:'center', boxShadow:'0 4px 12px rgba(0,0,0,0.3)' }}>
          {mode === 'add'
            ? <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M18 9v3m0 0v3m0-3h3m-3 0h-3m-2-5a4 4 0 11-8 0 4 4 0 018 0zM3 20a6 6 0 0112 0v1H3v-1z" /></svg>
            : <svg width="16" height="16" fill="none" viewBox="0 0 24 24" stroke="#fff" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>}
        </div>
        <div style={{ flex:1, minWidth:0 }}>
          <p style={{ margin:0, fontWeight:700, fontSize:14, color:'#f1f5f9' }}>{mode === 'add' ? 'Add Admin' : 'Edit Admin'}</p>
          <p style={{ margin:0, fontSize:11, color:'rgba(148,163,184,0.5)', marginTop:2 }}>{mode === 'add' ? 'Create a new admin account' : `Editing ${admin?.name}`}</p>
        </div>
        <button onClick={onClose} style={{ width:30, height:30, borderRadius:8, border:'none', background:'rgba(255,255,255,0.04)', color:'rgba(148,163,184,0.55)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
          <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
        </button>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit} className="g-scroll" style={{ padding:'16px 18px', display:'flex', flexDirection:'column', gap:14, overflowY:'auto' }}>
        {error && <ErrorBanner msg={error} />}

        <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:12 }}>
          <div>
            <label className="g-lbl">Full Name<span className="g-req">*</span></label>
            <input className="g-inp" type="text" value={form.name} onChange={e => setForm(p => ({ ...p, name: e.target.value }))} placeholder="John Smith" required />
          </div>
          <div>
            <label className="g-lbl">Role</label>
            <select className="g-inp" value={form.role} onChange={e => setForm(p => ({ ...p, role: e.target.value as AdminUser['role'] }))}>
              <option value="admin">Admin</option>
              <option value="superadmin">Super Admin</option>
            </select>
          </div>
        </div>

        <div>
          <label className="g-lbl">Email Address<span className="g-req">*</span></label>
          <input className="g-inp" type="email" value={form.email} onChange={e => setForm(p => ({ ...p, email: e.target.value }))} placeholder="admin@company.com" required />
        </div>

        <PwInput
          label={mode === 'add' ? 'Password' : 'New Password (leave blank to keep)'}
          value={form.password}
          onChange={v => setForm(p => ({ ...p, password: v }))}
          placeholder={mode === 'add' ? 'Min. 6 characters' : 'Leave blank to keep current'}
          required={mode === 'add'}
        />

        {form.password && pwStrength && (
          <div>
            <div style={{ display:'flex', gap:3, marginBottom:4 }}>
              {[1,2,3,4].map(i => (
                <div key={i} style={{ flex:1, height:3, borderRadius:2, background: i <= pwStrength.w ? pwStrength.color : 'rgba(255,255,255,0.07)', transition:'background 0.2s' }} />
              ))}
            </div>
            <p style={{ margin:0, fontSize:10, color: pwStrength.color }}>{pwStrength.label}</p>
          </div>
        )}

        <div style={{ display:'flex', gap:8, paddingTop:2, paddingBottom:4 }}>
          <button type="button" className="g-btn-ghost" onClick={onClose}>Cancel</button>
          <button type="submit" className="g-btn-primary" disabled={loading} style={{ flex:1 }}>
            {loading ? <><Spinner />{mode === 'add' ? 'Creating…' : 'Saving…'}</> : mode === 'add' ? 'Create Admin' : 'Save Changes'}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ── Delete Modal ──────────────────────────────────────────────────────────────
function DeleteModal({ admin, onClose, onSuccess }: { admin: AdminUser; onClose: () => void; onSuccess: () => void }) {
  const [loading, setLoading] = useState(false);
  const [error,   setError]   = useState('');

  const handleDelete = async () => {
    setLoading(true); setError('');
    try {
      const token = localStorage.getItem('admin_token');
      const res   = await fetch(`/api/admin/admins/${admin._id}`, { method: 'DELETE', headers: { Authorization: `Bearer ${token}` } });
      const data  = await res.json();
      if (!data.success) { setError(data.message); setLoading(false); return; }
      onSuccess();
    } catch { setError('Network error. Please try again.'); setLoading(false); }
  };

  return (
    <Modal onClose={onClose}>
      <div style={{ padding:'20px 18px' }}>
        <div style={{ display:'flex', alignItems:'center', gap:12, marginBottom:16 }}>
          <div style={{ width:38, height:38, borderRadius:11, background:'rgba(239,68,68,0.09)', border:'1px solid rgba(239,68,68,0.18)', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <svg width="17" height="17" fill="none" viewBox="0 0 24 24" stroke="#f87171" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
          </div>
          <div style={{ flex:1 }}>
            <p style={{ margin:0, fontSize:14, fontWeight:700, color:'#f1f5f9' }}>Delete Admin</p>
            <p style={{ margin:'2px 0 0', fontSize:11, color:'rgba(248,113,113,0.55)' }}>This action cannot be undone</p>
          </div>
          <button onClick={onClose} style={{ width:28, height:28, borderRadius:8, border:'none', background:'rgba(255,255,255,0.04)', color:'rgba(148,163,184,0.5)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center', flexShrink:0 }}>
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div style={{ display:'flex', alignItems:'center', gap:11, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:11, padding:'11px 13px', marginBottom:14 }}>
          <Avatar name={admin.name} size={36} />
          <div style={{ minWidth:0 }}>
            <p style={{ margin:0, fontSize:13, fontWeight:600, color:'#e2e8f0', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{admin.name}</p>
            <p style={{ margin:'2px 0 0', fontSize:11, color:'rgba(100,116,139,0.65)', overflow:'hidden', textOverflow:'ellipsis', whiteSpace:'nowrap' }}>{admin.email}</p>
          </div>
        </div>

        {error && <div style={{ marginBottom:12 }}><ErrorBanner msg={error} /></div>}

        <p style={{ fontSize:12, color:'rgba(148,163,184,0.65)', lineHeight:1.65, marginBottom:18 }}>
          Permanently delete <strong style={{ color:'#e2e8f0' }}>{admin.name}</strong>? They will lose all access immediately.
        </p>

        <div style={{ display:'flex', gap:10 }}>
          <button onClick={onClose} className="g-btn-ghost" style={{ flex:1 }}>Cancel</button>
          <button onClick={handleDelete} disabled={loading} className="g-btn-primary" style={{ flex:1, background:'linear-gradient(135deg,#ef4444,#dc2626)', boxShadow:'0 4px 14px rgba(239,68,68,0.22)' }}>
            {loading ? <><Spinner />Deleting…</> : 'Delete'}
          </button>
        </div>
      </div>
    </Modal>
  );
}

// ── View Modal ────────────────────────────────────────────────────────────────
function ViewModal({ admin, onClose, onEdit }: { admin: AdminUser; onClose: () => void; onEdit: () => void }) {
  const joined = new Date(admin.createdAt).toLocaleDateString('en-PK', { day:'numeric', month:'long', year:'numeric' });
  return (
    <Modal onClose={onClose}>
      <div style={{ padding:'18px 18px 20px' }}>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:18 }}>
          <p style={{ margin:0, fontSize:14, fontWeight:700, color:'#f1f5f9' }}>Admin Details</p>
          <button onClick={onClose} style={{ width:28, height:28, borderRadius:8, border:'none', background:'rgba(255,255,255,0.04)', color:'rgba(148,163,184,0.5)', cursor:'pointer', display:'flex', alignItems:'center', justifyContent:'center' }}>
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div style={{ display:'flex', flexDirection:'column', alignItems:'center', gap:10, padding:'20px 0', marginBottom:16, background:'rgba(255,255,255,0.02)', borderRadius:14, border:'1px solid rgba(255,255,255,0.05)' }}>
          <Avatar name={admin.name} size={56} />
          <div style={{ textAlign:'center' }}>
            <p style={{ margin:0, fontSize:16, fontWeight:700, color:'#f1f5f9' }}>{admin.name}</p>
            <p style={{ margin:'3px 0 8px', fontSize:12, color:'rgba(148,163,184,0.5)' }}>{admin.email}</p>
            <span className={`g-badge-${admin.role}`} style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'4px 10px', borderRadius:20, fontSize:10, fontWeight:700 }}>
              <span style={{ width:5, height:5, borderRadius:'50%', background:'currentColor', display:'inline-block' }} />
              {admin.role === 'superadmin' ? 'Super Admin' : 'Admin'}
            </span>
          </div>
        </div>

        {[
          { label:'Admin ID', value:`#${admin._id.slice(-8).toUpperCase()}`, mono:true },
          { label:'Joined',   value:joined },
        ].map(row => (
          <div key={row.label} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'10px 14px', borderRadius:10, marginBottom:6, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.04)' }}>
            <span style={{ fontSize:12, color:'rgba(100,116,139,0.7)' }}>{row.label}</span>
            <span style={{ fontSize:12, color:'#e2e8f0', fontWeight:500, fontFamily: row.mono ? 'ui-monospace,monospace' : 'inherit' }}>{row.value}</span>
          </div>
        ))}

        <div style={{ display:'flex', gap:8, marginTop:16 }}>
          <button onClick={onEdit} className="g-btn-primary" style={{ flex:1, background:'linear-gradient(135deg,#8b5cf6,#7c3aed)' }}>
            <svg width="12" height="12" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
            Edit
          </button>
          <button onClick={onClose} className="g-btn-ghost">Close</button>
        </div>
      </div>
    </Modal>
  );
}

// ── Main Page ─────────────────────────────────────────────────────────────────
export default function AdminsPage() {
  const [admins,     setAdmins]     = useState<AdminUser[]>([]);
  const [pagination, setPagination] = useState<Pagination>({ total:0, page:1, limit:10, totalPages:0 });
  const [loading,    setLoading]    = useState(true);
  const [search,     setSearch]     = useState('');

  const [showAdd,    setShowAdd]    = useState(false);
  const [viewAdmin,  setView]       = useState<AdminUser | null>(null);
  const [editAdmin,  setEdit]       = useState<AdminUser | null>(null);
  const [delAdmin,   setDel]        = useState<AdminUser | null>(null);

  const fetchAdmins = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const token  = localStorage.getItem('admin_token');
      const params = new URLSearchParams({ page: page.toString(), limit:'10', ...(search && { search }) });
      const res    = await fetch(`/api/admin/admins?${params}`, { headers: { Authorization: `Bearer ${token}` } });
      const data   = await res.json();
      if (data.success) { setAdmins(data.data.admins); setPagination(data.data.pagination); }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [search]);

  useEffect(() => {
    const t = setTimeout(() => fetchAdmins(1), 300);
    return () => clearTimeout(t);
  }, [fetchAdmins]);

  const refresh = () => fetchAdmins(pagination.page);

  return (
    <>
      <style>{G}</style>

      {showAdd   && <AdminFormModal mode="add" onClose={() => setShowAdd(false)} onSuccess={() => { setShowAdd(false); fetchAdmins(1); }} />}
      {viewAdmin && <ViewModal admin={viewAdmin} onClose={() => setView(null)} onEdit={() => { setEdit(viewAdmin); setView(null); }} />}
      {editAdmin && <AdminFormModal mode="edit" admin={editAdmin} onClose={() => setEdit(null)} onSuccess={() => { setEdit(null); refresh(); }} />}
      {delAdmin  && <DeleteModal admin={delAdmin} onClose={() => setDel(null)} onSuccess={() => { setDel(null); fetchAdmins(1); }} />}

      <div style={{ display:'flex', flexDirection:'column', gap:18 }}>

        {/* Header */}
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', gap:12, flexWrap:'wrap' }}>
          <div>
            <h1 style={{ margin:0, fontSize:20, fontWeight:700, color:'#f1f5f9', letterSpacing:'-0.02em' }}>Admin Accounts</h1>
            <p style={{ margin:'3px 0 0', fontSize:12, color:'rgba(100,116,139,0.65)' }}>
              {pagination.total} {pagination.total === 1 ? 'admin' : 'admins'} registered
            </p>
          </div>
          <button onClick={() => setShowAdd(true)} className="g-btn-primary" style={{ fontSize:13, padding:'10px 16px' }}>
            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}><path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" /></svg>
            Add Admin
          </button>
        </div>

        {/* Search */}
        <div style={{ position:'relative', maxWidth:360 }}>
          <svg style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }} width="14" height="14" fill="none" viewBox="0 0 24 24" stroke="rgba(100,116,139,0.45)" strokeWidth={2}>
            <path strokeLinecap="round" strokeLinejoin="round" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
          </svg>
          <input type="text" value={search} onChange={e => setSearch(e.target.value)} placeholder="Search by name or email…" className="g-inp" style={{ paddingLeft:36 }} />
        </div>

        {/* Table */}
        <div style={{ background:'rgba(255,255,255,0.02)', border:'1px solid rgba(255,255,255,0.06)', borderRadius:16, overflow:'hidden' }}>
          {loading ? (
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', gap:12, padding:'60px 24px', color:'rgba(100,116,139,0.55)' }}>
              <div style={{ position:'relative', width:28, height:28 }}>
                <div style={{ position:'absolute', inset:0, borderRadius:'50%', border:'2px solid rgba(255,255,255,0.05)' }} />
                <div style={{ position:'absolute', inset:0, borderRadius:'50%', border:'2px solid transparent', borderTopColor:'#6366f1' }} className="g-spin" />
              </div>
              <span style={{ fontSize:13 }}>Loading admins…</span>
            </div>
          ) : admins.length === 0 ? (
            <div style={{ display:'flex', flexDirection:'column', alignItems:'center', justifyContent:'center', padding:'60px 24px', gap:10 }}>
              <div style={{ width:48, height:48, borderRadius:14, background:'rgba(255,255,255,0.03)', border:'1px solid rgba(255,255,255,0.06)', display:'flex', alignItems:'center', justifyContent:'center' }}>
                <svg width="20" height="20" fill="none" viewBox="0 0 24 24" stroke="rgba(100,116,139,0.3)" strokeWidth={1.5}><path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m5.618-4.016A11.955 11.955 0 0112 2.944a11.955 11.955 0 01-8.618 3.04A12.02 12.02 0 003 9c0 5.591 3.824 10.29 9 11.622 5.176-1.332 9-6.03 9-11.622 0-1.042-.133-2.052-.382-3.016z" /></svg>
              </div>
              <p style={{ margin:0, fontSize:13, color:'rgba(148,163,184,0.5)', fontWeight:500 }}>No admins found</p>
              {!search && (
                <button onClick={() => setShowAdd(true)} style={{ fontSize:12, color:'#818cf8', background:'none', border:'none', cursor:'pointer', textDecoration:'underline', textUnderlineOffset:3 }}>
                  Add your first admin →
                </button>
              )}
            </div>
          ) : (
            <div style={{ overflowX:'auto' }}>
              <table style={{ width:'100%', borderCollapse:'collapse', minWidth:500 }}>
                <thead>
                  <tr style={{ borderBottom:'1px solid rgba(255,255,255,0.05)' }}>
                    {['Admin', 'Email', 'Role', 'Joined', ''].map(h => (
                      <th key={h} style={{ padding:'11px 16px', textAlign:'left', fontSize:9, fontWeight:700, color:'rgba(100,116,139,0.45)', textTransform:'uppercase', letterSpacing:'0.08em', whiteSpace:'nowrap' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {admins.map((a, i) => (
                    <tr key={a._id} className="g-row" style={{ borderBottom: i < admins.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none' }}>
                      <td style={{ padding:'12px 16px' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                          <Avatar name={a.name} size={32} />
                          <p style={{ margin:0, fontSize:13, fontWeight:600, color:'#e2e8f0' }}>{a.name}</p>
                        </div>
                      </td>
                      <td style={{ padding:'12px 16px' }}>
                        <span style={{ fontSize:12, color:'rgba(148,163,184,0.6)' }}>{a.email}</span>
                      </td>
                      <td style={{ padding:'12px 16px' }}>
                        <span className={`g-badge-${a.role}`} style={{ display:'inline-flex', alignItems:'center', gap:5, padding:'3px 9px', borderRadius:20, fontSize:10, fontWeight:700 }}>
                          <span style={{ width:4, height:4, borderRadius:'50%', background:'currentColor', display:'inline-block' }} />
                          {a.role === 'superadmin' ? 'Super Admin' : 'Admin'}
                        </span>
                      </td>
                      <td style={{ padding:'12px 16px' }}>
                        <span style={{ fontSize:11, color:'rgba(100,116,139,0.45)' }}>
                          {new Date(a.createdAt).toLocaleDateString('en-PK', { day:'2-digit', month:'short', year:'numeric' })}
                        </span>
                      </td>
                      <td style={{ padding:'12px 16px 12px 8px' }}>
                        <div style={{ display:'flex', alignItems:'center', justifyContent:'flex-end', gap:2 }}>
                          {/* View */}
                          <button onClick={() => setView(a)} title="View"
                            style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:30, height:30, borderRadius:8, border:'none', background:'transparent', cursor:'pointer', color:'rgba(100,116,139,0.55)', transition:'all .12s' }}
                            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background='rgba(59,130,246,0.1)'; (e.currentTarget as HTMLButtonElement).style.color='#60a5fa'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background='transparent'; (e.currentTarget as HTMLButtonElement).style.color='rgba(100,116,139,0.55)'; }}>
                            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" /><path strokeLinecap="round" strokeLinejoin="round" d="M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" /></svg>
                          </button>
                          {/* Edit */}
                          <button onClick={() => setEdit(a)} title="Edit"
                            style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:30, height:30, borderRadius:8, border:'none', background:'transparent', cursor:'pointer', color:'rgba(100,116,139,0.55)', transition:'all .12s' }}
                            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background='rgba(139,92,246,0.1)'; (e.currentTarget as HTMLButtonElement).style.color='#a78bfa'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background='transparent'; (e.currentTarget as HTMLButtonElement).style.color='rgba(100,116,139,0.55)'; }}>
                            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" /></svg>
                          </button>
                          {/* Delete */}
                          <button onClick={() => setDel(a)} title="Delete"
                            style={{ display:'inline-flex', alignItems:'center', justifyContent:'center', width:30, height:30, borderRadius:8, border:'none', background:'transparent', cursor:'pointer', color:'rgba(100,116,139,0.55)', transition:'all .12s' }}
                            onMouseEnter={e => { (e.currentTarget as HTMLButtonElement).style.background='rgba(239,68,68,0.09)'; (e.currentTarget as HTMLButtonElement).style.color='#f87171'; }}
                            onMouseLeave={e => { (e.currentTarget as HTMLButtonElement).style.background='transparent'; (e.currentTarget as HTMLButtonElement).style.color='rgba(100,116,139,0.55)'; }}>
                            <svg width="13" height="13" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" /></svg>
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}

          {/* Pagination */}
          {!loading && pagination.totalPages > 1 && (
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 16px', borderTop:'1px solid rgba(255,255,255,0.04)', flexWrap:'wrap', gap:10 }}>
              <span style={{ fontSize:11, color:'rgba(100,116,139,0.45)' }}>
                {((pagination.page-1)*pagination.limit)+1}–{Math.min(pagination.page*pagination.limit, pagination.total)} of {pagination.total}
              </span>
              <div style={{ display:'flex', gap:6, alignItems:'center' }}>
                <button onClick={() => fetchAdmins(pagination.page-1)} disabled={pagination.page===1} className="g-btn-ghost" style={{ padding:'6px 12px', fontSize:11, opacity: pagination.page===1 ? 0.3 : 1 }}>← Prev</button>
                <span style={{ display:'flex', alignItems:'center', justifyContent:'center', width:30, height:30, borderRadius:8, background:'linear-gradient(135deg,#6366f1,#4f46e5)', color:'#fff', fontSize:12, fontWeight:700 }}>{pagination.page}</span>
                <button onClick={() => fetchAdmins(pagination.page+1)} disabled={pagination.page===pagination.totalPages} className="g-btn-ghost" style={{ padding:'6px 12px', fontSize:11, opacity: pagination.page===pagination.totalPages ? 0.3 : 1 }}>Next →</button>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}