import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Admin from '@/models/Admin';
import { verifyToken } from '@/lib/jwt';

export async function PATCH(req: NextRequest) {
  try {
    await connectDB();

    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) return NextResponse.json({ success: false, message: 'Unauthorized.' }, { status: 401 });

    const decoded = verifyToken(token) as { id: string };
    const { currentPassword, newPassword } = await req.json();

    if (!currentPassword || !newPassword) {
      return NextResponse.json({ success: false, message: 'All fields are required.' }, { status: 400 });
    }
    if (newPassword.length < 6) {
      return NextResponse.json({ success: false, message: 'New password must be at least 6 characters.' }, { status: 400 });
    }

    const admin = await Admin.findById(decoded.id);
    if (!admin) return NextResponse.json({ success: false, message: 'Admin not found.' }, { status: 404 });

    const isMatch = await admin.comparePassword(currentPassword);
    if (!isMatch) return NextResponse.json({ success: false, message: 'Current password is incorrect.' }, { status: 400 });

    admin.password = newPassword;
    await admin.save();

    return NextResponse.json({ success: true, message: 'Password changed successfully.' });
  } catch (err) {
    console.error('Change password error:', err);
    return NextResponse.json({ success: false, message: 'Server error. Please try again.' }, { status: 500 });
  }
}