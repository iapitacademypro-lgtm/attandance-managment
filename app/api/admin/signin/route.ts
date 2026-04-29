import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Admin from '@/models/Admin';
import { signToken } from '@/lib/jwt';

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const body = await req.json();
    const { email, password } = body;

    console.log("📩 SIGNIN ATTEMPT:");
    console.log("Email:", email);
    console.log("Password Entered:", password);

    // Validation
    if (!email || !password) {
      console.log("❌ Missing email/password");
      return NextResponse.json(
        { success: false, message: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      console.log("❌ Invalid email format");
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    // ⚠️ IMPORTANT: password length check NOT needed for signin
    // (user might have old password < 6)
    // ❌ REMOVE THIS BLOCK
    /*
    if (password.length < 6) {
      return NextResponse.json(...)
    }
    */

    const admin = await Admin.findOne({ email: email.toLowerCase().trim() });

    if (!admin) {
      console.log("❌ Admin not found in DB");
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    console.log("📦 DB ADMIN FOUND:");
    console.log("Email:", admin.email);
    console.log("Stored Hash:", admin.password);

    const isMatch = await admin.comparePassword(password);

    console.log("🔍 PASSWORD MATCH RESULT:", isMatch);

    if (!isMatch) {
      console.log("❌ PASSWORD DOES NOT MATCH");
      return NextResponse.json(
        { success: false, message: 'Invalid email or password.' },
        { status: 401 }
      );
    }

    const token = signToken({
      id: admin._id.toString(),
      email: admin.email,
      role: admin.role,
    });

    console.log("✅ LOGIN SUCCESS");

    const response = NextResponse.json(
      {
        success: true,
        message: 'Signed in successfully.',
        data: {
          admin: {
            id: admin._id,
            name: admin.name,
            email: admin.email,
            role: admin.role,
          },
          token,
        },
      },
      { status: 200 }
    );

    response.cookies.set('admin_token', token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'lax',
      maxAge: 60 * 60 * 24 * 7,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error("🔥 SIGNIN ERROR:", error);
    return NextResponse.json(
      { success: false, message: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}