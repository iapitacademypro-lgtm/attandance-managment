import { NextRequest, NextResponse } from 'next/server';
import connectDB from '@/lib/mongodb';
import Employee from '@/models/Employee';
import jwt from 'jsonwebtoken';

export async function POST(req: NextRequest) {
  try {
    await connectDB();

    const { email, password } = await req.json();

    // Validation
    if (!email || !password) {
      return NextResponse.json(
        { success: false, message: 'Email and password are required.' },
        { status: 400 }
      );
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { success: false, message: 'Please enter a valid email address.' },
        { status: 400 }
      );
    }

    if (password.length < 6) {
      return NextResponse.json(
        { success: false, message: 'Password must be at least 6 characters.' },
        { status: 400 }
      );
    }

    // Find employee
    const employee = await Employee.findOne({
      email: email.toLowerCase().trim(),
    });

    if (!employee) {
      return NextResponse.json(
        { success: false, message: 'No account found with this email address.' },
        { status: 401 }
      );
    }

    // Check password
    const isMatch = await employee.comparePassword(password);
    if (!isMatch) {
      return NextResponse.json(
        { success: false, message: 'Incorrect password. Please try again.' },
        { status: 401 }
      );
    }

    // Block inactive users
    if (!employee.isActive) {
      return NextResponse.json(
        { success: false, message: 'Your account has been deactivated. Please contact your administrator.' },
        { status: 403 }
      );
    }

    // Generate JWT token
    const token = jwt.sign(
      {
        id: employee._id,
        employeeId: employee.employeeId,
        email: employee.email,
      },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    // Remove sensitive data
    const employeeData = employee.toObject();
    delete employeeData.password;
    delete employeeData.plainPassword;

    return NextResponse.json({
      success: true,
      message: 'Signed in successfully.',
      data: { token, employee: employeeData },
    });
  } catch (error) {
    console.error('Auth error:', error);
    return NextResponse.json(
      { success: false, message: 'Server error. Please try again.' },
      { status: 500 }
    );
  }
}