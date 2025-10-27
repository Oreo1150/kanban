import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function POST(request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const body = await request.json();
    const { job_id, materials, notes } = body;

    // Create material request
    const result = await query(
      `INSERT INTO material_requests (job_id, requested_by, request_date, status, notes)
       VALUES (?, ?, NOW(), 'pending', ?)`,
      [job_id, decoded.user_id, notes || '']
    );

    const requestId = result.insertId;

    // Insert material request items
    for (const material of materials) {
      await query(
        `INSERT INTO material_request_items (request_id, material_id, quantity_requested)
         VALUES (?, ?, ?)`,
        [requestId, material.material_id, material.quantity_requested]
      );
    }

    // Log audit
    await query(
      `INSERT INTO audit_logs (user_id, action, table_name, record_id)
       VALUES (?, 'create_material_request', 'material_requests', ?)`,
      [decoded.user_id, requestId]
    );

    return NextResponse.json({ 
      message: 'Material request created successfully',
      request_id: requestId
    });

  } catch (error) {
    console.error('Create material request error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}

export async function GET(request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    const decoded = verifyToken(token);
    
    if (!decoded) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const status = searchParams.get('status');

    let sql = `
      SELECT 
        mr.*,
        pj.job_number,
        pj.product_id,
        p.product_name,
        u.full_name as requested_by_name
      FROM material_requests mr
      LEFT JOIN production_jobs pj ON mr.job_id = pj.job_id
      LEFT JOIN products p ON pj.product_id = p.product_id
      LEFT JOIN users u ON mr.requested_by = u.user_id
    `;

    const params = [];

    if (status) {
      sql += ' WHERE mr.status = ?';
      params.push(status);
    }

    sql += ' ORDER BY mr.request_date DESC';

    const requests = await query(sql, params);

    return NextResponse.json(requests);

  } catch (error) {
    console.error('Get material requests error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}