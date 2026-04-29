import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Admin from '@/models/Admin';
import { verifyToken } from '@/lib/jwt';
import bcrypt from 'bcryptjs';

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized.' },
        { status: 401 }
      );
    }

    verifyToken(token);

    const { id } = await params;

    const admin = await Admin.findById(id).select('-password');

    if (!admin) {
      return NextResponse.json(
        { success: false, message: 'Admin not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      data: { admin },
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: 'Server error.' },
      { status: 500 }
    );
  }
}

export async function PUT(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized.' },
        { status: 401 }
      );
    }

    verifyToken(token);

    const { id } = await params;
    const { name, email, role, newPassword } = await req.json();

    console.log("📩 UPDATE REQUEST:", { id, name, email, role });

    const admin = await Admin.findById(id);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: 'Admin not found.' },
        { status: 404 }
      );
    }

    console.log("📦 BEFORE UPDATE HASH:", admin.password);

    // updates
    if (name) admin.name = name.trim();
    if (email) admin.email = email.toLowerCase().trim();
    if (role) admin.role = role;

    // 🔥 PASSWORD FIX (IMPORTANT)
    if (newPassword && newPassword.trim() !== '') {
      if (newPassword.length < 6) {
        return NextResponse.json(
          { success: false, message: 'Password must be at least 6 characters.' },
          { status: 400 }
        );
      }

      console.log("🔐 NEW RAW PASSWORD:", newPassword);

      admin.password = newPassword; 
      // 👉 ONLY RAW PASSWORD (NO bcrypt here)
    }

    await admin.save();

    console.log("✅ AFTER SAVE HASH:", admin.password);

    return NextResponse.json({
      success: true,
      message: 'Admin updated successfully.',
      data: {
        admin: {
          _id: admin._id,
          name: admin.name,
          email: admin.email,
          role: admin.role,
          createdAt: admin.createdAt,
        },
      },
    });

  } catch (error) {
    console.error("🔥 UPDATE ERROR:", error);
    return NextResponse.json(
      { success: false, message: 'Server error.' },
      { status: 500 }
    );
  }
}
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    await connectDB();

    const token = req.headers.get('authorization')?.split(' ')[1];
    if (!token) {
      return NextResponse.json(
        { success: false, message: 'Unauthorized.' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token) as { id: string };

    const { id } = await params;

    if (decoded.id === id) {
      return NextResponse.json(
        {
          success: false,
          message: 'You cannot delete your own account.',
        },
        { status: 400 }
      );
    }

    const admin = await Admin.findByIdAndDelete(id);

    if (!admin) {
      return NextResponse.json(
        { success: false, message: 'Admin not found.' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      message: 'Admin deleted successfully.',
    });
  } catch (error) {
    console.error(error);
    return NextResponse.json(
      { success: false, message: 'Server error.' },
      { status: 500 }
    );
  }
}