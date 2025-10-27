import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// GET - ดึงข้อมูล Production Jobs
export async function GET(request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    let jobs;
    
    // กรองตาม role
    if (decoded.role === 'planning' || decoded.role === 'admin' || decoded.role === 'management') {
      jobs = await query(
        `SELECT pj.*, p.product_name, p.product_code,
                u1.full_name as creator_name,
                u2.full_name as assignee_name
         FROM production_jobs pj
         LEFT JOIN products p ON pj.product_id = p.product_id
         LEFT JOIN users u1 ON pj.created_by = u1.user_id
         LEFT JOIN users u2 ON pj.assigned_to = u2.user_id
         ORDER BY pj.created_at DESC`
      );
    } else if (decoded.role === 'production') {
      jobs = await query(
        `SELECT pj.*, p.product_name, p.product_code,
                u1.full_name as creator_name,
                u2.full_name as assignee_name
         FROM production_jobs pj
         LEFT JOIN products p ON pj.product_id = p.product_id
         LEFT JOIN users u1 ON pj.created_by = u1.user_id
         LEFT JOIN users u2 ON pj.assigned_to = u2.user_id
         WHERE pj.assigned_to = ? OR pj.status IN ('pending', 'in_progress')
         ORDER BY pj.created_at DESC`,
        [decoded.user_id]
      );
    } else {
      jobs = [];
    }

    return NextResponse.json(jobs);

  } catch (error) {
    console.error('Get jobs error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - สร้าง Production Job ใหม่
export async function POST(request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    const decoded = verifyToken(token);
    
    if (!decoded || decoded.role !== 'planning') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const data = await request.json();
    
    // สร้าง job_number
    const jobNumber = `JOB-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
    
    const result = await query(
      `INSERT INTO production_jobs 
       (job_number, product_id, quantity_planned, start_date, end_date, status, created_by, assigned_to, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        jobNumber,
        data.product_id,
        data.quantity_planned,
        data.start_date || null,
        data.end_date || null,
        'pending',
        decoded.user_id,
        data.assigned_to || null,
        data.notes || null
      ]
    );

    return NextResponse.json({
      message: 'Production job created successfully',
      job_id: result.insertId,
      job_number: jobNumber
    });

  } catch (error) {
    console.error('Create job error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}