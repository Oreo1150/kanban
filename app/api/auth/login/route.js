import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyPassword, generateToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const { username, password } = await request.json();

    // ดึงข้อมูลผู้ใช้
    const users = await query(
      'SELECT * FROM users WHERE username = ? AND status = ?',
      [username, 'active']
    );

    if (users.length === 0) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    const user = users[0];

    // ตรวจสอบรหัสผ่าน
    const isValid = await verifyPassword(password, user.password);
    
    if (!isValid) {
      return NextResponse.json(
        { error: 'Invalid credentials' },
        { status: 401 }
      );
    }

    // บันทึก audit log
    await query(
      `INSERT INTO audit_logs (user_id, action, table_name, record_id, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [user.user_id, 'login', 'users', user.user_id, 
       request.headers.get('x-forwarded-for') || '::1',
       request.headers.get('user-agent')]
    );

    // สร้าง token
    const token = generateToken(user);

    return NextResponse.json({
      token,
      user: {
        user_id: user.user_id,
        username: user.username,
        full_name: user.full_name,
        role: user.role,
        email: user.email
      }
    });

  } catch (error) {
    console.error('Login error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}