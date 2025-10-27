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
    const { final_quantity, notes } = body;

    // Update job status to completed
    await query(
      `UPDATE production_jobs 
       SET status = 'completed',
           quantity_produced = ?,
           actual_end_date = NOW(),
           notes = CONCAT(COALESCE(notes, ''), '\n[ปิดงาน] ', ?),
           updated_at = NOW()
       WHERE job_id = ?`,
      [final_quantity, notes || '', jobId]
    );

    // Log audit
    await query(
      `INSERT INTO audit_logs (user_id, action, table_name, record_id, changes)
       VALUES (?, 'complete_job', 'production_jobs', ?, ?)`,
      [decoded.user_id, jobId, JSON.stringify({ final_quantity, notes })]
    );

    return NextResponse.json({ 
      message: 'Job completed successfully',
      job_id: jobId
    });

  } catch (error) {
    console.error('Complete job error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}