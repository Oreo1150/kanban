import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    
    if (!token || !verifyToken(token)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const jobId = params.id;

    // ดึงข้อมูล job
    const jobs = await query(
      'SELECT * FROM production_jobs WHERE job_id = ?',
      [jobId]
    );

    if (jobs.length === 0) {
      return NextResponse.json(
        { error: 'Job not found' },
        { status: 404 }
      );
    }

    const job = jobs[0];

    // ดึง BOM
    const bomHeader = await query(
      `SELECT * FROM bom_header 
       WHERE product_id = ? AND status = 'active'`,
      [job.product_id]
    );

    if (bomHeader.length === 0) {
      return NextResponse.json(
        { error: 'BOM not found for this product' },
        { status: 404 }
      );
    }

    // ดึงรายละเอียด BOM
    const bomDetails = await query(
      `SELECT bd.*, m.material_name, m.part_code, m.unit, m.current_stock
       FROM bom_detail bd
       JOIN materials m ON bd.material_id = m.material_id
       WHERE bd.bom_id = ?`,
      [bomHeader[0].bom_id]
    );

    // คำนวณวัสดุที่ต้องใช้
    const calculatedMaterials = bomDetails.map(item => ({
      material_id: item.material_id,
      part_code: item.part_code,
      material_name: item.material_name,
      quantity_per_unit: item.quantity_per_unit,
      required_quantity: Math.ceil(item.quantity_per_unit * job.quantity_planned),
      unit: item.unit,
      current_stock: item.current_stock,
      is_sufficient: item.current_stock >= Math.ceil(item.quantity_per_unit * job.quantity_planned)
    }));

    return NextResponse.json({
      job: job,
      bom: bomHeader[0],
      materials: calculatedMaterials,
      total_items: calculatedMaterials.length,
      all_sufficient: calculatedMaterials.every(m => m.is_sufficient)
    });

  } catch (error) {
    console.error('Calculate materials error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}