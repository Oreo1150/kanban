import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function POST(request, { params }) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    const decoded = verifyToken(token);
    
    if (!decoded || decoded.role !== 'production') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const jobId = params.id;

    await query(
      `UPDATE production_jobs 
       SET status = 'in_progress' 
       WHERE job_id = ?`,
      [jobId]
    );

    return NextResponse.json({ message: 'Job started successfully' });
  } catch (error) {
    console.error('Start job error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}