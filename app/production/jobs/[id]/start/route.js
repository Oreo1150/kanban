import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function POST(request, { params }) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const jobId = params.id;
    const body = await request.json();
    const { actual_start_date, notes, team_size, shift } = body;

    // Update job status to in_progress
    await query(
      `UPDATE production_jobs 
       SET status = 'in_progress', 
           actual_start_date = ?,
           notes = CONCAT(COALESCE(notes, ''), '\n[เริ่มงาน] ', ?),
           updated_at = NOW()
       WHERE job_id = ?`,
      [actual_start_date, notes || '', jobId]
    );

    // Log audit
    await query(
      `INSERT INTO audit_logs (user_id, action, table_name, record_id, changes)
       VALUES (?, 'start_job', 'production_jobs', ?, ?)`,
      [decoded.user_id, jobId, JSON.stringify({ team_size, shift, notes })]
    );

    return NextResponse.json({ 
      message: 'Job started successfully',
      job_id: jobId
    });

  } catch (error) {
    console.error('Start job error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}