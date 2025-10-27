import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function POST(request, { params }) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    const decoded = verifyToken(token);
    
    if (!decoded || decoded.role !== 'store') {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const requestId = params.id;

    await query('START TRANSACTION');

    try {
      // อนุมัติ request
      await query(
        `UPDATE material_requests 
         SET status = 'approved', approved_by = ?, approved_date = NOW()
         WHERE request_id = ?`,
        [decoded.user_id, requestId]
      );

      // ดึงรายการวัสดุที่ขอเบิก
      const details = await query(
        `SELECT * FROM material_request_details WHERE request_id = ?`,
        [requestId]
      );

      // ตัดสต็อก
      for (const detail of details) {
        await query(
          `UPDATE materials 
           SET current_stock = current_stock - ?
           WHERE material_id = ?`,
          [detail.quantity_requested, detail.material_id]
        );

        // บันทึก transaction
        await query(
          `INSERT INTO inventory_transactions 
           (material_id, transaction_type, quantity, reference_type, reference_id, 
            transaction_by, notes, previous_stock, current_stock)
           SELECT ?, 'out', ?, 'production', ?, ?, 
                  'Material request approved', current_stock, current_stock - ?
           FROM materials WHERE material_id = ?`,
          [
            detail.material_id,
            detail.quantity_requested,
            requestId,
            decoded.user_id,
            detail.quantity_requested,
            detail.material_id
          ]
        );

        // อัพเดท quantity_fulfilled
        await query(
          `UPDATE material_request_details 
           SET quantity_fulfilled = ?
           WHERE request_detail_id = ?`,
          [detail.quantity_requested, detail.request_detail_id]
        );
      }

      await query('COMMIT');

      return NextResponse.json({ message: 'Request approved successfully' });

    } catch (error) {
      await query('ROLLBACK');
      throw error;
    }

  } catch (error) {
    console.error('Approve request error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}