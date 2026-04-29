import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Attendance from '@/models/Attendance';
import Employee from '@/models/Employee';
import jwt from 'jsonwebtoken';

// =====================
// GET ATTENDANCE
// =====================
export async function GET(req: NextRequest) {
  try {
    await connectDB();

    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) return NextResponse.json({ success: false, message: 'No token' }, { status: 401 });

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);
    const employeeId = decoded.id;

    const { searchParams } = new URL(req.url);
    const page  = parseInt(searchParams.get('page')  || '1');
    const limit = parseInt(searchParams.get('limit') || '15');

    // Current time in PKT (UTC+5)
    const nowUTC  = new Date();
    const pkNow   = new Date(nowUTC.getTime() + 5 * 60 * 60 * 1000);
    const pkToday = pkNow.toISOString().split('T')[0];

    // ── Fetch employee to get createdAt ──
    const employee = await Employee.findById(employeeId).select('createdAt qrToken');
    if (!employee) {
      return NextResponse.json({ success: false, message: 'Employee not found' }, { status: 404 });
    }

    // Convert employee createdAt to PKT date string (account creation date)
    const createdAtPK     = new Date(new Date(employee.createdAt).getTime() + 5 * 60 * 60 * 1000);
    const accountStartStr = createdAtPK.toISOString().split('T')[0]; // e.g. "2025-04-15"

    // ── Resolve year/month from ?month=YYYY-MM or fall back to current ──
    const monthParam = searchParams.get('month');
    let year: number;
    let month: number;

    if (monthParam && /^\d{4}-\d{2}$/.test(monthParam)) {
      const [y, m] = monthParam.split('-').map(Number);
      year  = y;
      month = m - 1;
    } else {
      year  = pkNow.getUTCFullYear();
      month = pkNow.getUTCMonth();
    }

    const startOfMonth = new Date(Date.UTC(year, month, 1));
    const endOfMonth   = new Date(Date.UTC(year, month + 1, 0));
    const totalDays    = endOfMonth.getUTCDate();

    const startStr = startOfMonth.toISOString().split('T')[0];
    const endStr   = endOfMonth.toISOString().split('T')[0];

    const currentMonthStr   = `${pkNow.getUTCFullYear()}-${String(pkNow.getUTCMonth() + 1).padStart(2, '0')}`;
    const requestedMonthStr = `${year}-${String(month + 1).padStart(2, '0')}`;

    // Block future months
    if (requestedMonthStr > currentMonthStr) {
      return NextResponse.json({
        success: true,
        data: { records: [], pagination: { total: 0, page, limit, totalPages: 0 } },
      });
    }

    // Block months entirely before account creation
    if (endStr < accountStartStr) {
      return NextResponse.json({
        success: true,
        data: { records: [], pagination: { total: 0, page, limit, totalPages: 0 } },
      });
    }

    // Fetch DB records for the requested month
    const records = await Attendance.find({
      employeeId,
      date: { $gte: startStr, $lte: endStr },
    }).sort({ date: -1 });

    // =====================
    // AUTO CHECKOUT LOGIC
    // =====================
    const eightPMTodayUTC = new Date(Date.UTC(
      pkNow.getUTCFullYear(), pkNow.getUTCMonth(), pkNow.getUTCDate(), 15, 0, 0, 0
    ));
    const isPast8PMToday = nowUTC >= eightPMTodayUTC;

    const autoCheckoutPromises: Promise<any>[] = [];

    for (const rec of records) {
      const isPastDay = rec.date < pkToday;
      const isToday   = rec.date === pkToday;

      const shouldAutoCheckout =
        rec.checkIn &&
        !rec.checkOut &&
        (isPastDay || (isToday && isPast8PMToday));

      if (shouldAutoCheckout) {
        const [recYear, recMonth, recDay] = rec.date.split('-').map(Number);
        const autoCheckoutUTC = new Date(Date.UTC(recYear, recMonth - 1, recDay, 15, 0, 0, 0));

        const diff        = autoCheckoutUTC.getTime() - new Date(rec.checkIn).getTime();
        const workedHours = diff / (1000 * 60 * 60);

        rec.checkOut = autoCheckoutUTC;
        if (workedHours < 8) rec.status = 'half-day';

        autoCheckoutPromises.push(rec.save());
      }
    }

    if (autoCheckoutPromises.length > 0) await Promise.all(autoCheckoutPromises);

    // Map by date string
    const attendanceMap: Record<string, any> = {};
    records.forEach((rec: any) => { attendanceMap[rec.date] = rec; });

    // Build full month grid
    const finalData: any[] = [];

    for (let day = 1; day <= totalDays; day++) {
      const currentDate = new Date(Date.UTC(year, month, day));
      const date        = currentDate.toISOString().split('T')[0];
      const dayOfWeek   = currentDate.getUTCDay();

      // Skip days before account was created
      if (date < accountStartStr) continue;

      // Skip future dates
      if (date > pkToday) continue;

      if (dayOfWeek === 0 || dayOfWeek === 6) {
        // Show weekends only if they fall on or after account creation
        finalData.push({ employeeId, date, status: 'off' });
      } else if (attendanceMap[date]) {
        finalData.push(attendanceMap[date]);
      } else if (date === pkToday) {
        // Today with no check-in yet
        finalData.push({ employeeId, date, status: 'absent' });
      } else {
        // Past weekday with no record after account creation = absent
        finalData.push({ employeeId, date, status: 'absent' });
      }
    }

    // Sort descending
    finalData.sort((a, b) => (a.date < b.date ? 1 : -1));

    const total         = finalData.length;
    const paginatedData = finalData.slice((page - 1) * limit, page * limit);

    return NextResponse.json({
      success: true,
      data: {
        records: paginatedData,
        pagination: { total, page, limit, totalPages: Math.ceil(total / limit) },
      },
    });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}

// =====================
// POST ATTENDANCE
// =====================
export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) return NextResponse.json({ success: false, message: 'No token' }, { status: 401 });

    const decoded: any = jwt.verify(token, process.env.JWT_SECRET!);
    const employeeId = decoded.id;

    const { location } = await req.json();

    const nowUTC    = new Date();
    const pkNow     = new Date(nowUTC.getTime() + 5 * 60 * 60 * 1000);
    const today     = pkNow.toISOString().split('T')[0];
    const dayOfWeek = pkNow.getUTCDay();

    if (dayOfWeek === 0 || dayOfWeek === 6) {
      return NextResponse.json({ success: false, message: 'Cannot mark attendance on weekends' }, { status: 400 });
    }

    const eightPMTodayUTC = new Date(Date.UTC(
      pkNow.getUTCFullYear(), pkNow.getUTCMonth(), pkNow.getUTCDate(), 15, 0, 0, 0
    ));

    const employee = await Employee.findById(employeeId).select('qrToken createdAt');
    if (!employee) return NextResponse.json({ success: false, message: 'Employee not found' }, { status: 404 });

    // Block attendance before account creation date
    const createdAtPK     = new Date(new Date(employee.createdAt).getTime() + 5 * 60 * 60 * 1000);
    const accountStartStr = createdAtPK.toISOString().split('T')[0];
    if (today < accountStartStr) {
      return NextResponse.json({ success: false, message: 'Attendance not available before account creation date.' }, { status: 400 });
    }

    let attendance = await Attendance.findOne({ employeeId, date: today });

    // CHECK-IN
    if (!attendance) {
      if (nowUTC >= eightPMTodayUTC) {
        return NextResponse.json({ success: false, message: 'Check-in not allowed after 8:00 PM' }, { status: 400 });
      }

      const lateThresholdUTC = new Date(Date.UTC(
        pkNow.getUTCFullYear(), pkNow.getUTCMonth(), pkNow.getUTCDate(), 5, 45, 0, 0
      ));

      const status: 'present' | 'late' = nowUTC > lateThresholdUTC ? 'late' : 'present';

      attendance = await Attendance.create({
        employeeId,
        checkIn: nowUTC,
        date: today,
        status,
        location: location || '',
        qrTokenUsed: employee.qrToken,
      });

      return NextResponse.json({ success: true, message: 'Check-in marked', data: attendance });
    }

    // CHECK-OUT
    if (!attendance.checkOut) {
      attendance.checkOut = nowUTC;

      const diff        = nowUTC.getTime() - new Date(attendance.checkIn).getTime();
      const workedHours = diff / (1000 * 60 * 60);

      if (workedHours < 8) attendance.status = 'half-day';

      await attendance.save();
      return NextResponse.json({ success: true, message: 'Check-out marked', data: attendance });
    }

    return NextResponse.json({ success: false, message: 'Already marked today' }, { status: 400 });
  } catch (error) {
    console.error(error);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}