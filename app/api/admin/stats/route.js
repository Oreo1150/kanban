import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    const decoded = verifyToken(token);
    
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const [users] = await query('SELECT COUNT(*) as count FROM users');
    const [materials] = await query('SELECT COUNT(*) as count FROM materials');
    const [products] = await query('SELECT COUNT(*) as count FROM products');
    const [jobs] = await query('SELECT COUNT(*) as count FROM production_jobs');

    return NextResponse.json({
      totalUsers: users.count,
      totalMaterials: materials.count,
      totalProducts: products.count,
      totalJobs: jobs.count
    });
  } catch (error) {
    console.error('Get stats error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}