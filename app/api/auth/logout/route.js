import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    
    if (!token) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const decoded = verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json(
        { error: 'Invalid token' },
        { status: 401 }
      );
    }

    // บันทึก audit log
    await query(
      `INSERT INTO audit_logs (user_id, action, table_name, record_id, ip_address, user_agent)
       VALUES (?, ?, ?, ?, ?, ?)`,
      [decoded.user_id, 'logout', 'users', decoded.user_id,
       request.headers.get('x-forwarded-for') || '::1',
       request.headers.get('user-agent')]
    );

    return NextResponse.json({ message: 'Logout successful' });

  } catch (error) {
    console.error('Logout error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}