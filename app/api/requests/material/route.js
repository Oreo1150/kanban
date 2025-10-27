import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// GET - ดึงข้อมูลคำขอเบิกวัสดุ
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

    let requests;
    
    if (decoded.role === 'store' || decoded.role === 'admin') {
      // Store เห็นทั้งหมด
      requests = await query(
        `SELECT mr.*, pj.job_number, u1.full_name as requester_name, u2.full_name as approver_name
         FROM material_requests mr
         LEFT JOIN production_jobs pj ON mr.job_id = pj.job_id
         LEFT JOIN users u1 ON mr.requested_by = u1.user_id
         LEFT JOIN users u2 ON mr.approved_by = u2.user_id
         ORDER BY mr.request_date DESC`
      );
    } else {
      // Production/Planning เห็นเฉพาะของตัวเอง
      requests = await query(
        `SELECT mr.*, pj.job_number, u1.full_name as requester_name, u2.full_name as approver_name
         FROM material_requests mr
         LEFT JOIN production_jobs pj ON mr.job_id = pj.job_id
         LEFT JOIN users u1 ON mr.requested_by = u1.user_id
         LEFT JOIN users u2 ON mr.approved_by = u2.user_id
         WHERE mr.requested_by = ?
         ORDER BY mr.request_date DESC`,
        [decoded.user_id]
      );
    }

    return NextResponse.json(requests);

  } catch (error) {
    console.error('Get requests error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - สร้างคำขอเบิกวัสดุ
export async function POST(request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    const decoded = verifyToken(token);
    
    if (!decoded || (decoded.role !== 'production' && decoded.role !== 'planning')) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const data = await request.json();
    const pool = await query('SELECT 1'); // Get connection
    
    // เริ่ม transaction
    await query('START TRANSACTION');

    try {
      // สร้าง request_number
      const requestNumber = `REQ-${new Date().getFullYear()}-${String(Date.now()).slice(-6)}`;
      
      // Insert header
      const headerResult = await query(
        `INSERT INTO material_requests 
         (request_number, job_id, requested_by, status, notes)
         VALUES (?, ?, ?, ?, ?)`,
        [
          requestNumber,
          data.job_id,
          decoded.user_id,
          'pending',
          data.notes || null
        ]
      );

      const requestId = headerResult.insertId;

      // Insert details
      for (const item of data.materials) {
        await query(
          `INSERT INTO material_request_details 
           (request_id, material_id, quantity_requested)
           VALUES (?, ?, ?)`,
          [requestId, item.material_id, item.quantity_requested]
        );
      }

      await query('COMMIT');

      return NextResponse.json({
        message: 'Material request created successfully',
        request_id: requestId,
        request_number: requestNumber
      });

    } catch (error) {
      await query('ROLLBACK');
      throw error;
    }

  } catch (error) {
    console.error('Create request error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}