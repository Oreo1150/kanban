import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const jobId = params.id;

    // Get job details
    const jobs = await query(
      'SELECT * FROM production_jobs WHERE job_id = ?',
      [jobId]
    );

    if (jobs.length === 0) {
      return NextResponse.json({ error: 'Job not found' }, { status: 404 });
    }

    const job = jobs[0];

    // Get BOM materials for this product
    const bomMaterials = await query(
      `SELECT 
        b.bom_id,
        b.material_id,
        m.material_name,
        m.part_code,
        m.unit,
        b.quantity_per_unit,
        b.quantity_per_unit * ? as required_quantity,
        m.quantity_in_stock as current_stock,
        (m.quantity_in_stock >= (b.quantity_per_unit * ?)) as is_sufficient
       FROM bom b
       JOIN materials m ON b.material_id = m.material_id
       WHERE b.product_id = ? AND b.status = 'active'`,
      [job.quantity_planned, job.quantity_planned, job.product_id]
    );

    return NextResponse.json(bomMaterials);

  } catch (error) {
    console.error('Get materials error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}