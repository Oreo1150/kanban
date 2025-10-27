import { NextResponse } from 'next/server';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

// GET - ดึงข้อมูลวัสดุทั้งหมด
export async function GET(request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    
    if (!token || !verifyToken(token)) {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const materials = await query(
      `SELECT * FROM materials WHERE status = 'active' ORDER BY material_name`
    );

    return NextResponse.json(materials);

  } catch (error) {
    console.error('Get materials error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}

// POST - เพิ่มวัสดุใหม่
export async function POST(request) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    const decoded = verifyToken(token);
    
    if (!decoded || decoded.role !== 'admin') {
      return NextResponse.json(
        { error: 'Unauthorized' },
        { status: 401 }
      );
    }

    const data = await request.json();
    
    const result = await query(
      `INSERT INTO materials 
       (part_code, material_name, description, unit, min_stock, max_stock, current_stock, location, status)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        data.part_code,
        data.material_name,
        data.description || null,
        data.unit,
        data.min_stock || 0,
        data.max_stock || 0,
        data.current_stock || 0,
        data.location || null,
        'active'
      ]
    );

    return NextResponse.json({
      message: 'Material created successfully',
      material_id: result.insertId
    });

  } catch (error) {
    console.error('Create material error:', error);
    return NextResponse.json(
      { error: 'Internal server error' },
      { status: 500 }
    );
  }
}