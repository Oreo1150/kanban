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
    const { quantity_produced, notes, issues } = body;

    // Update job
    await query(
      `UPDATE production_jobs 
       SET quantity_produced = ?,
           notes = CONCAT(COALESCE(notes, ''), '\n[', NOW(), '] ', ?),
           updated_at = NOW()
       WHERE job_id = ?`,
      [quantity_produced, notes || '', jobId]
    );

    // Log issues if any
    if (issues) {
      await query(
        `INSERT INTO production_issues (job_id, issue_description, reported_by, reported_at)
         VALUES (?, ?, ?, NOW())`,
        [jobId, issues, decoded.user_id]
      );
    }

    // Log audit
    await query(
      `INSERT INTO audit_logs (user_id, action, table_name, record_id, changes)
       VALUES (?, 'update_job', 'production_jobs', ?, ?)`,
      [decoded.user_id, jobId, JSON.stringify({ quantity_produced, notes, issues })]
    );

    return NextResponse.json({ 
      message: 'Job updated successfully',
      quantity_produced
    });

  } catch (error) {
    console.error('Update job error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}