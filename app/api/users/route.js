import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const role = searchParams.get('role');

    let users;
    if (role) {
      users = await query(
        `SELECT user_id, username, full_name, email, role, phone, status 
         FROM users WHERE role = ? AND status = 'active'
         ORDER BY full_name`,
        [role]
      );
    } else {
      users = await query(
        `SELECT user_id, username, full_name, email, role, phone, status 
         FROM users WHERE status = 'active'
         ORDER BY full_name`
      );
    }

    return NextResponse.json(users);
  } catch (error) {
    console.error('Get users error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}