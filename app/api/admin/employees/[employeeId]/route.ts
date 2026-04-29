import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Employee from '@/models/Employee';
import jwt from 'jsonwebtoken';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ employeeId: string }> }
) {
  try {
    await connectDB();

    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json({ success: false, message: 'No token' }, { status: 401 });
    }

    jwt.verify(token, process.env.JWT_SECRET!);

    const { employeeId } = await params;

    // Use employeeId field, not _id
    const employee = await Employee.findOne({ employeeId }).lean();

    if (!employee) {
      return NextResponse.json({ success: false, message: 'Employee not found' }, { status: 404 });
    }

    return NextResponse.json({ success: true, data: { employee } });
  } catch (err) {
    console.error('Employee fetch error:', err);
    return NextResponse.json({ success: false, message: 'Server error' }, { status: 500 });
  }
}