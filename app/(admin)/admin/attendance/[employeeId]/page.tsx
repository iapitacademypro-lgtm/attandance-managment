'use client';
// app/(admin)/admin/attendance/[employeeId]/page.tsx
import { useState, useEffect, useCallback } from 'react';
import { useParams, useRouter } from 'next/navigation';
import * as XLSX from 'xlsx';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface AttendanceRecord {
  _id?: string;
  date: string;
  checkIn?: string;
  checkOut?: string;
  status: 'present' | 'late' | 'absent' | 'half-day' | 'off';
  location?: string;
}

interface Employee {
  _id: string;
  employeeId: string;
  name: string;
  email: string;
  department?: string;
  designation?: string;
  isActive: boolean;
}

interface Pagination {
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

const formatPKTime = (d?: string) => {
  if (!d) return '—';
  return new Date(d).toLocaleTimeString('en-PK', { timeZone: 'Asia/Karachi', hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: true }).toLowerCase();
};
const formatDate = (s: string) => new Date(s + 'T12:00:00Z').toLocaleDateString('en-PK', { timeZone: 'UTC', day: '2-digit', month: 'short', year: 'numeric' });
const formatWeekday = (s: string) => new Date(s + 'T12:00:00Z').toLocaleDateString('en-PK', { timeZone: 'UTC', weekday: 'short' });
const calcHours = (ci?: string, co?: string) => {
  if (!ci || !co) return '—';
  return `${((new Date(co).getTime() - new Date(ci).getTime()) / (1000 * 60 * 60)).toFixed(2)}h`;
};

const STATUS_CONFIG = {
  present:    { badge: 'bg-green-500/10 text-green-400 border-green-500/20',    dot: 'bg-green-400',  label: 'Present'  },
  late:       { badge: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20', dot: 'bg-yellow-400', label: 'Late'     },
  absent:     { badge: 'bg-red-500/10 text-red-400 border-red-500/20',          dot: 'bg-red-400',    label: 'Absent'   },
  'half-day': { badge: 'bg-orange-500/10 text-orange-400 border-orange-500/20', dot: 'bg-orange-400', label: 'Half Day' },
  off:        { badge: 'bg-slate-500/10 text-slate-400 border-slate-600/30',    dot: 'bg-slate-500',  label: 'Off'      },
};

const STATUS_OPTIONS = ['present', 'late', 'absent', 'half-day', 'off'] as const;

// ── Status Modal ──────────────────────────────────────────────────────────────
function StatusModal({
  record, onClose, onSave,
}: {
  record: AttendanceRecord;
  onClose: () => void;
  onSave: (id: string, status: string) => Promise<void>;
}) {
  const [selected, setSelected] = useState(record.status);
  const [saving, setSaving] = useState(false);

  const handleSave = async () => {
    setSaving(true);
    await onSave(record._id!, selected);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(6px)' }}>
      <div className="w-full max-w-sm rounded-2xl p-6 space-y-4" style={{ background: '#0d1117', border: '1px solid rgba(99,102,241,0.2)' }}>
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-white font-bold text-base">Update Status</h2>
            <p className="text-slate-500 text-xs mt-0.5">{formatDate(record.date)}</p>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-lg text-slate-500 hover:text-white" style={{ background: 'rgba(255,255,255,0.05)' }}>
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M6 18L18 6M6 6l12 12" /></svg>
          </button>
        </div>

        <div className="grid grid-cols-1 gap-2">
          {STATUS_OPTIONS.map(opt => {
            const s = STATUS_CONFIG[opt];
            const active = selected === opt;
            return (
              <button
                key={opt}
                onClick={() => setSelected(opt)}
                className={`flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all ${active ? 'border-indigo-500/50 bg-indigo-500/10' : 'border-white/6 bg-white/2 hover:border-white/12'}`}
              >
                <span className={`w-2.5 h-2.5 rounded-full flex-shrink-0 ${s.dot}`} />
                <span className={`text-sm font-medium ${active ? 'text-white' : 'text-slate-400'}`}>{s.label}</span>
                {active && (
                  <svg className="w-4 h-4 text-indigo-400 ml-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                    <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                  </svg>
                )}
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 pt-1">
          <button onClick={onClose} className="flex-1 py-2.5 rounded-xl text-sm font-medium text-slate-400" style={{ background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)' }}>Cancel</button>
          <button onClick={handleSave} disabled={saving || selected === record.status} className="flex-1 py-2.5 rounded-xl text-sm font-bold text-white disabled:opacity-40" style={{ background: 'linear-gradient(135deg,#4f46e5,#7c3aed)' }}>
            {saving ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  );
}

// ── Export helpers ─────────────────────────────────────────────────────────────
function exportEmployeeExcel(records: AttendanceRecord[], employee: Employee, month: string) {
  const rows = records.map(r => ({
    'Date':         formatDate(r.date),
    'Day':          formatWeekday(r.date),
    'Check In':     formatPKTime(r.checkIn),
    'Check Out':    formatPKTime(r.checkOut),
    'Hours Worked': calcHours(r.checkIn, r.checkOut),
    'Status':       STATUS_CONFIG[r.status]?.label ?? r.status,
    'Location':     r.location ?? '—',
  }));

  // Summary rows at the top
  const present  = records.filter(r => r.status === 'present').length;
  const late     = records.filter(r => r.status === 'late').length;
  const absent   = records.filter(r => r.status === 'absent').length;
  const halfDay  = records.filter(r => r.status === 'half-day').length;
  const totalH   = records.reduce((acc, r) => {
    if (!r.checkIn || !r.checkOut) return acc;
    return acc + (new Date(r.checkOut).getTime() - new Date(r.checkIn).getTime()) / (1000 * 60 * 60);
  }, 0);

  const wb = XLSX.utils.book_new();

  // Info sheet
  const infoData = [
    ['Employee Report'],
    [''],
    ['Name',        employee.name],
    ['Employee ID', employee.employeeId],
    ['Department',  employee.department ?? '—'],
    ['Designation', employee.designation ?? '—'],
    ['Month',       month],
    ['Status',      employee.isActive ? 'Active' : 'Inactive'],
    [''],
    ['Summary'],
    ['Present',   present],
    ['Late',      late],
    ['Absent',    absent],
    ['Half Day',  halfDay],
    ['Total Hours', `${totalH.toFixed(2)}h`],
  ];
  const wsInfo = XLSX.utils.aoa_to_sheet(infoData);
  wsInfo['!cols'] = [{ wch: 18 }, { wch: 28 }];
  XLSX.utils.book_append_sheet(wb, wsInfo, 'Summary');

  // Attendance sheet
  const ws = XLSX.utils.json_to_sheet(rows);
  ws['!cols'] = [{ wch: 14 }, { wch: 8 }, { wch: 12 }, { wch: 12 }, { wch: 12 }, { wch: 10 }, { wch: 22 }];
  XLSX.utils.book_append_sheet(wb, ws, 'Attendance');

  XLSX.writeFile(wb, `${employee.name.replace(/\s+/g, '_')}_Attendance_${month}.xlsx`);
}

function exportEmployeePDF(records: AttendanceRecord[], employee: Employee, month: string) {
  const doc = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' });

  // Dark background
  doc.setFillColor(10, 15, 30);
  doc.rect(0, 0, 210, 297, 'F');

  // Header band
  doc.setFillColor(30, 41, 59);
  doc.rect(0, 0, 210, 44, 'F');

  doc.setFontSize(20);
  doc.setTextColor(255, 255, 255);
  doc.setFont('helvetica', 'bold');
  doc.text('Attendance Report', 14, 16);

  doc.setFontSize(8.5);
  doc.setFont('helvetica', 'normal');
  doc.setTextColor(148, 163, 184);
  doc.text(`${employee.name}  ·  ${employee.employeeId}`, 14, 24);
  doc.text(`${employee.department ?? ''}${employee.designation ? '  ·  ' + employee.designation : ''}`, 14, 31);
  doc.text(`Period: ${month}  ·  Generated: ${new Date().toLocaleDateString('en-PK', { day: '2-digit', month: 'short', year: 'numeric' })}`, 14, 38);

  // Status badge
  const statusColor: [number, number, number] = employee.isActive ? [52, 211, 153] : [248, 113, 113];
  doc.setFillColor(...statusColor);
  doc.roundedRect(170, 10, 26, 10, 3, 3, 'F');
  doc.setFontSize(8);
  doc.setFont('helvetica', 'bold');
  doc.setTextColor(10, 15, 30);
  doc.text(employee.isActive ? 'Active' : 'Inactive', 183, 16.5, { align: 'center' });

  // Summary cards
  const present  = records.filter(r => r.status === 'present').length;
  const late     = records.filter(r => r.status === 'late').length;
  const absent   = records.filter(r => r.status === 'absent').length;
  const halfDay  = records.filter(r => r.status === 'half-day').length;
  const totalH   = records.reduce((acc, r) => {
    if (!r.checkIn || !r.checkOut) return acc;
    return acc + (new Date(r.checkOut).getTime() - new Date(r.checkIn).getTime()) / (1000 * 60 * 60);
  }, 0);

  const summaryItems: [string, string, [number, number, number]][] = [
    ['Present',    String(present),           [52, 211, 153]],
    ['Late',       String(late),              [251, 191, 36]],
    ['Absent',     String(absent),            [248, 113, 113]],
    ['Half Day',   String(halfDay),           [251, 146, 60]],
    ['Total Hours',`${totalH.toFixed(1)}h`,  [99, 102, 241]],
  ];

  const cardW = 34, cardH = 20, gap = 4, startX = 14, startY = 50;
  summaryItems.forEach(([label2, val, color], i) => {
    const x = startX + i * (cardW + gap);
    doc.setFillColor(color[0], color[1], color[2], 0.12);
    doc.roundedRect(x, startY, cardW, cardH, 3, 3, 'F');
    doc.setFontSize(14);
    doc.setFont('helvetica', 'bold');
    doc.setTextColor(...color);
    doc.text(val, x + cardW / 2, startY + 11, { align: 'center' });
    doc.setFontSize(6.5);
    doc.setFont('helvetica', 'normal');
    doc.setTextColor(100, 116, 139);
    doc.text(label2, x + cardW / 2, startY + 17, { align: 'center' });
  });

  // Table
  autoTable(doc, {
    startY: 78,
    head: [['Date', 'Day', 'Check In', 'Check Out', 'Hours', 'Status', 'Location']],
    body: records.map(r => [
      formatDate(r.date),
      formatWeekday(r.date),
      formatPKTime(r.checkIn),
      formatPKTime(r.checkOut),
      calcHours(r.checkIn, r.checkOut),
      STATUS_CONFIG[r.status]?.label ?? r.status,
      r.location ?? '—',
    ]),
    styles: {
      fontSize: 8,
      cellPadding: 4,
      textColor: [203, 213, 225],
      lineColor: [30, 41, 59],
      lineWidth: 0.3,
    },
    headStyles: {
      fillColor: [30, 41, 59],
      textColor: [148, 163, 184],
      fontStyle: 'bold',
      fontSize: 7,
    },
    alternateRowStyles: { fillColor: [15, 23, 42] },
    bodyStyles: { fillColor: [10, 15, 30] },
    columnStyles: {
      0: { cellWidth: 24 }, 1: { cellWidth: 14 }, 2: { cellWidth: 24 },
      3: { cellWidth: 24 }, 4: { cellWidth: 18 }, 5: { cellWidth: 20 }, 6: { cellWidth: 'auto' },
    },
    foot: [[`${records.length} days`, '', '', '', `${totalH.toFixed(2)}h`, `${present + late} attended`, '']],
    footStyles: {
      fillColor: [30, 41, 59],
      textColor: [99, 102, 241],
      fontStyle: 'bold',
      fontSize: 7.5,
    },
    margin: { left: 14, right: 14 },
  });

  // Footer
  const pageCount = (doc as any).internal.getNumberOfPages();
  for (let i = 1; i <= pageCount; i++) {
    doc.setPage(i);
    doc.setFontSize(7);
    doc.setTextColor(51, 65, 85);
    doc.text(`Page ${i} of ${pageCount}  ·  ${employee.name}  ·  Confidential`, 14, 291);
  }

  doc.save(`${employee.name.replace(/\s+/g, '_')}_Attendance_${month}.pdf`);
}

// ── Stat Card ──────────────────────────────────────────────────────────────────
function StatCard({ label, count, color, bg, border }: { label: string; count: number; color: string; bg: string; border: string }) {
  return (
    <div className={`${bg} border ${border} rounded-2xl p-4 text-center`}>
      <p className={`text-2xl font-bold tabular-nums ${color}`}>{count}</p>
      <p className="text-slate-400 text-xs mt-0.5">{label}</p>
    </div>
  );
}

// ──────────────────────────────────────────────────────────────────────────────

export default function AdminEmployeeHistoryPage() {
  const params = useParams();
  const router = useRouter();
  const empId  = params?.employeeId as string;

  const [employee, setEmployee]       = useState<Employee | null>(null);
  const [records, setRecords]         = useState<AttendanceRecord[]>([]);
  const [pagination, setPagination]   = useState<Pagination>({ total: 0, page: 1, limit: 20, totalPages: 0 });
  const [loading, setLoading]         = useState(true);
  const [empLoading, setEmpLoading]   = useState(true);
  const [editingRecord, setEditing]   = useState<AttendanceRecord | null>(null);
  const [exportLoading, setExportLoading] = useState<'excel' | 'pdf' | null>(null);

  const pkToday = new Date(new Date().getTime() + 5 * 60 * 60 * 1000).toISOString().split('T')[0];
  const [month, setMonth]               = useState(pkToday.slice(0, 7));
  const [statusFilter, setStatusFilter] = useState('');

  useEffect(() => {
    const fetchEmployee = async () => {
      setEmpLoading(true);
      try {
        const token = localStorage.getItem('admin_token');
        const res   = await fetch(`/api/admin/employees/${empId}`, { headers: { Authorization: `Bearer ${token}` } });
        const data  = await res.json();
        if (data.success) setEmployee(data.data.employee);
      } catch (err) { console.error(err); }
      finally { setEmpLoading(false); }
    };
    if (empId) fetchEmployee();
  }, [empId]);

  const fetchRecords = useCallback(async (page = 1) => {
    setLoading(true);
    try {
      const token = localStorage.getItem('admin_token');
      const qp    = new URLSearchParams({ employeeId: empId, month, page: page.toString(), limit: '20', ...(statusFilter && { status: statusFilter }) });
      const res   = await fetch(`/api/admin/attendance/history?${qp}`, { headers: { Authorization: `Bearer ${token}` } });
      const data  = await res.json();
      if (data.success) { setRecords(data.data.records); setPagination(data.data.pagination); }
    } catch (err) { console.error(err); }
    finally { setLoading(false); }
  }, [empId, month, statusFilter]);

  useEffect(() => { fetchRecords(1); }, [fetchRecords]);

  const pkNow  = new Date(new Date().getTime() + 5 * 60 * 60 * 1000);
  const selectedMonthIsCurrentMonth = month === pkToday.slice(0, 7);
  const visibleRecords = selectedMonthIsCurrentMonth ? records.filter(r => r.date <= pkToday) : records;

  const stats = {
    present: visibleRecords.filter(r => r.status === 'present').length,
    late:    visibleRecords.filter(r => r.status === 'late').length,
    absent:  visibleRecords.filter(r => r.status === 'absent').length,
    halfDay: visibleRecords.filter(r => r.status === 'half-day').length,
    off:     visibleRecords.filter(r => r.status === 'off').length,
  };

  const totalHours = visibleRecords.reduce((acc, r) => {
    if (!r.checkIn || !r.checkOut) return acc;
    return acc + (new Date(r.checkOut).getTime() - new Date(r.checkIn).getTime()) / (1000 * 60 * 60);
  }, 0);

  // ── Status update ──
  const handleStatusSave = async (id: string, status: string) => {
    try {
      const token = localStorage.getItem('admin_token');
      const res   = await fetch(`/api/admin/attendance/${id}/status`, {
        method:  'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body:    JSON.stringify({ status }),
      });
      if (res.ok) {
        setRecords(prev => prev.map(r => r._id === id ? { ...r, status: status as AttendanceRecord['status'] } : r));
      }
    } catch (err) { console.error(err); }
  };

  // ── Export (fetches all pages) ──
  const handleExport = async (type: 'excel' | 'pdf') => {
    if (!employee) return;
    setExportLoading(type);
    try {
      const token = localStorage.getItem('admin_token');
      const qp    = new URLSearchParams({ employeeId: empId, month, page: '1', limit: '9999' });
      const res   = await fetch(`/api/admin/attendance/history?${qp}`, { headers: { Authorization: `Bearer ${token}` } });
      const data  = await res.json();
      const all: AttendanceRecord[] = data?.data?.records ?? [];
      const monthVisible = selectedMonthIsCurrentMonth ? all.filter(r => r.date <= pkToday) : all;
      if (type === 'excel') exportEmployeeExcel(monthVisible, employee, month);
      else exportEmployeePDF(monthVisible, employee, month);
    } catch (err) { console.error(err); }
    finally { setExportLoading(null); }
  };

  return (
    <div className="space-y-6">
      <style>{`
        @keyframes fadeIn { from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:translateY(0)} }
        .fade-in { animation:fadeIn 0.3s ease both; }
      `}</style>

      {editingRecord && (
        <StatusModal
          record={editingRecord}
          onClose={() => setEditing(null)}
          onSave={handleStatusSave}
        />
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 fade-in">
        <div className="flex items-center gap-4">
          <button onClick={() => router.back()} className="p-2 rounded-xl text-slate-400 hover:text-white transition-all" style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.08)' }}>
            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
          </button>
          {empLoading ? (
            <div className="h-12 w-48 rounded-xl animate-pulse" style={{ background: 'rgba(255,255,255,0.05)' }} />
          ) : employee ? (
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-indigo-600 flex items-center justify-center flex-shrink-0 shadow-lg shadow-blue-500/20">
                <span className="text-white text-base font-bold">{employee.name.charAt(0).toUpperCase()}</span>
              </div>
              <div>
                <div className="flex items-center gap-2 flex-wrap">
                  <h1 className="text-xl font-bold text-white">{employee.name}</h1>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${employee.isActive ? 'bg-green-500/10 text-green-400' : 'bg-red-500/10 text-red-400'}`}>
                    {employee.isActive ? '● Active' : '● Inactive'}
                  </span>
                </div>
                <p className="text-slate-400 text-sm">
                  <code className="text-blue-400/75">{employee.employeeId}</code>
                  {employee.department  && <span> · {employee.department}</span>}
                  {employee.designation && <span> · {employee.designation}</span>}
                </p>
              </div>
            </div>
          ) : (
            <h1 className="text-xl font-bold text-white">Employee Attendance</h1>
          )}
        </div>

        <div className="flex items-center gap-2 flex-wrap">
          {!loading && (
            <div className="px-4 py-2 text-center rounded-xl" style={{ background: 'rgba(59,130,246,0.08)', border: '1px solid rgba(59,130,246,0.18)' }}>
              <p className="text-blue-400 text-xl font-bold tabular-nums">{totalHours.toFixed(1)}h</p>
              <p className="text-slate-400 text-xs">Total this month</p>
            </div>
          )}

          {/* Export buttons */}
          
          <button
            onClick={() => handleExport('pdf')}
            disabled={exportLoading !== null || !employee}
            className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-sm font-medium text-rose-300 disabled:opacity-50 transition-all hover:scale-[1.03] active:scale-95"
            style={{ background: 'rgba(248,113,113,0.08)', border: '1px solid rgba(248,113,113,0.2)' }}
          >
            {exportLoading === 'pdf'
              ? <div className="w-3.5 h-3.5 border-2 border-rose-400/30 border-t-rose-400 rounded-full animate-spin" />
              : <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}><path strokeLinecap="round" strokeLinejoin="round" d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m2.25 0H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"/></svg>}
            PDF
          </button>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-wrap gap-3">
        <input type="month" value={month} onChange={e => setMonth(e.target.value)}
          className="bg-white/3 border border-white/7 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-sm" />
        <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
          className="bg-white/3 border border-white/7 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-blue-500/30 text-sm appearance-none">
          <option value="">All Status</option>
          <option value="present">Present</option>
          <option value="late">Late</option>
          <option value="absent">Absent</option>
          <option value="half-day">Half Day</option>
          <option value="off">Off</option>
        </select>
      </div>

      {/* Stats */}
      {!loading && (
        <div className="grid grid-cols-3 sm:grid-cols-5 gap-3">
          <StatCard label="Present"  count={stats.present}  color="text-green-400"  bg="bg-green-500/8"  border="border-green-500/18" />
          <StatCard label="Late"     count={stats.late}     color="text-yellow-400" bg="bg-yellow-500/8" border="border-yellow-500/18" />
          <StatCard label="Absent"   count={stats.absent}   color="text-red-400"    bg="bg-red-500/8"    border="border-red-500/18" />
          <StatCard label="Half Day" count={stats.halfDay}  color="text-orange-400" bg="bg-orange-500/8" border="border-orange-500/18" />
          <StatCard label="Off"      count={stats.off}      color="text-slate-400"  bg="bg-white/3"      border="border-white/6" />
        </div>
      )}

      {/* Table */}
      <div className="rounded-2xl overflow-hidden" style={{ background: 'rgba(255,255,255,0.02)', border: '1px solid rgba(99,102,241,0.08)' }}>
        {loading ? (
          <div className="flex items-center justify-center py-20 text-slate-400 gap-3 text-sm">
            <div className="relative w-7 h-7">
              <div className="absolute inset-0 rounded-full border-2 border-slate-800" />
              <div className="absolute inset-0 rounded-full border-2 border-t-blue-500 animate-spin" />
            </div>
            Loading...
          </div>
        ) : visibleRecords.length === 0 ? (
          <div className="flex flex-col items-center justify-center py-20 text-slate-500">
            <svg className="w-12 h-12 mb-3 opacity-20" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
            </svg>
            <p className="font-medium text-slate-400">No records for this month</p>
          </div>
        ) : (
          <>
            {/* Desktop */}
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.05)', background: 'rgba(255,255,255,0.015)' }}>
                    {['Date', 'Day', 'Check In', 'Check Out', 'Hours Worked', 'Status', 'Location', ''].map(h => (
                      <th key={h} className="px-5 py-3 text-left text-[9px] font-bold text-slate-600 uppercase tracking-wider">{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {visibleRecords.map((rec, idx) => {
                    const s = STATUS_CONFIG[rec.status] ?? STATUS_CONFIG.off;
                    return (
                      <tr key={rec._id || idx} className={`transition-colors ${rec.status === 'off' ? 'opacity-40' : 'hover:bg-white/[0.02]'}`}
                        style={{ borderBottom: idx < visibleRecords.length - 1 ? '1px solid rgba(255,255,255,0.03)' : 'none' }}>
                        <td className="px-5 py-4 text-white text-sm">{formatDate(rec.date)}</td>
                        <td className="px-5 py-4 text-slate-400 text-sm">{formatWeekday(rec.date)}</td>
                        <td className="px-5 py-4 font-mono text-sm text-slate-300">{formatPKTime(rec.checkIn)}</td>
                        <td className="px-5 py-4 font-mono text-sm text-slate-300">{formatPKTime(rec.checkOut)}</td>
                        <td className="px-5 py-4 font-mono text-sm text-slate-300">{calcHours(rec.checkIn, rec.checkOut)}</td>
                        <td className="px-5 py-4">
                          <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 text-[10px] rounded-full font-semibold border ${s.badge}`}>
                            <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />{s.label}
                          </span>
                        </td>
                        <td className="px-5 py-4 text-slate-400 text-xs max-w-[120px] truncate">{rec.location || '—'}</td>
                        <td className="px-5 py-4">
                          {rec._id && (
                            <button
                              onClick={() => setEditing(rec)}
                              className="p-1.5 rounded-lg text-slate-600 hover:text-indigo-400 hover:bg-indigo-500/8 transition-all"
                              title="Edit Status"
                            >
                              <svg className="w-3.5 h-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931zm0 0L19.5 7.125" />
                              </svg>
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
                <tfoot>
                  <tr style={{ borderTop: '1px solid rgba(255,255,255,0.06)', background: 'rgba(255,255,255,0.02)' }}>
                    <td colSpan={4} className="px-5 py-3 text-slate-400 text-xs font-medium">
                      {visibleRecords.length} days · {stats.present + stats.late} attended · {stats.absent} absent
                    </td>
                    <td className="px-5 py-3 font-mono text-blue-400 text-sm font-bold">{totalHours.toFixed(2)}h</td>
                    <td colSpan={3} />
                  </tr>
                </tfoot>
              </table>
            </div>

            {/* Mobile */}
            <div className="md:hidden divide-y divide-white/[0.04]">
              {visibleRecords.map((rec, idx) => {
                const s = STATUS_CONFIG[rec.status] ?? STATUS_CONFIG.off;
                return (
                  <div key={rec._id || idx} className={`p-4 ${rec.status === 'off' ? 'opacity-40' : ''}`}>
                    <div className="flex items-center justify-between mb-1.5">
                      <div>
                        <p className="text-white text-sm font-medium">{formatDate(rec.date)}</p>
                        <p className="text-slate-500 text-xs">{formatWeekday(rec.date)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 text-[10px] rounded-full font-semibold border ${s.badge}`}>
                          <span className={`w-1.5 h-1.5 rounded-full ${s.dot}`} />{s.label}
                        </span>
                        {rec._id && (
                          <button
                            onClick={() => setEditing(rec)}
                            className="p-1.5 rounded-lg text-slate-600 hover:text-indigo-400 transition-colors"
                            style={{ background: 'rgba(99,102,241,0.08)', border: '1px solid rgba(99,102,241,0.15)' }}
                          >
                            <svg className="w-3 h-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                              <path strokeLinecap="round" strokeLinejoin="round" d="M16.862 4.487l1.687-1.688a1.875 1.875 0 112.652 2.652L10.582 16.07a4.5 4.5 0 01-1.897 1.13L6 18l.8-2.685a4.5 4.5 0 011.13-1.897l8.932-8.931z" />
                            </svg>
                          </button>
                        )}
                      </div>
                    </div>
                    {rec.status !== 'off' && (
                      <div className="flex flex-wrap gap-3 text-xs mt-1">
                        <span className="text-slate-500">In: <span className="text-slate-300 font-mono">{formatPKTime(rec.checkIn)}</span></span>
                        <span className="text-slate-500">Out: <span className="text-slate-300 font-mono">{formatPKTime(rec.checkOut)}</span></span>
                        <span className="text-slate-500">Hours: <span className="text-slate-300 font-mono">{calcHours(rec.checkIn, rec.checkOut)}</span></span>
                        {rec.location && <span className="text-slate-500">📍 {rec.location}</span>}
                      </div>
                    )}
                  </div>
                );
              })}
              <div className="p-4 flex items-center justify-between" style={{ background: 'rgba(255,255,255,0.02)' }}>
                <p className="text-slate-400 text-xs">{stats.present + stats.late} attended · {stats.absent} absent</p>
                <p className="text-blue-400 font-mono font-bold text-sm">{totalHours.toFixed(2)}h total</p>
              </div>
            </div>
          </>
        )}
      </div>

      {/* Pagination */}
      {pagination.totalPages > 1 && (
        <div className="flex items-center justify-between pt-2">
          <p className="text-slate-500 text-xs">Page {pagination.page} of {pagination.totalPages}</p>
          <div className="flex gap-2">
            <button onClick={() => fetchRecords(pagination.page - 1)} disabled={pagination.page <= 1}
              className="px-3 py-1.5 text-xs rounded-lg text-slate-300 disabled:opacity-40 hover:opacity-80 transition-colors"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}>Previous</button>
            <span className="px-3 py-1.5 text-xs rounded-lg bg-gradient-to-r from-blue-600 to-indigo-600 text-white font-medium">{pagination.page}</span>
            <button onClick={() => fetchRecords(pagination.page + 1)} disabled={pagination.page >= pagination.totalPages}
              className="px-3 py-1.5 text-xs rounded-lg text-slate-300 disabled:opacity-40 hover:opacity-80 transition-colors"
              style={{ background: 'rgba(255,255,255,0.05)', border: '1px solid rgba(255,255,255,0.07)' }}>Next</button>
          </div>
        </div>
      )}
    </div>
  );
}