import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Attendance from '@/models/Attendance';
import { verifyToken } from '@/lib/jwt';

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) return NextResponse.json({ success: false, message: 'Unauthorized.' }, { status: 401 });
    verifyToken(token);

    const { id } = await params;

    const { status } = await req.json();
    const validStatuses = ['present', 'late', 'absent', 'half-day', 'off'];
    if (!validStatuses.includes(status)) {
      return NextResponse.json({ success: false, message: 'Invalid status value.' }, { status: 400 });
    }

    const record = await Attendance.findByIdAndUpdate(
      id,
      { status, adminUpdated: true },
      { returnDocument: 'after' }
    );

    if (!record) {
      return NextResponse.json({ success: false, message: 'Record not found.' }, { status: 404 });
    }

    return NextResponse.json({ success: true, message: 'Status updated successfully.', data: { record } });
  } catch (error) {
    console.error('Status update error:', error);
    return NextResponse.json({ success: false, message: 'Server error. Please try again.' }, { status: 500 });
  }
}