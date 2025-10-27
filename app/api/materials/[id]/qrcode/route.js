import { NextResponse } from 'next/server';
import QRCode from 'qrcode';
import { query } from '@/lib/db';
import { verifyToken } from '@/lib/auth';

export async function GET(request, { params }) {
  try {
    const token = request.headers.get('authorization')?.split(' ')[1];
    
    if (!token || !verifyToken(token)) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const materialId = params.id;

    // ดึงข้อมูลวัสดุ
    const materials = await query(
      'SELECT * FROM materials WHERE material_id = ?',
      [materialId]
    );

    if (materials.length === 0) {
      return NextResponse.json({ error: 'Material not found' }, { status: 404 });
    }

    const material = materials[0];

    // สร้าง QR Code data
    const qrData = {
      material_id: material.material_id,
      part_code: material.part_code,
      material_name: material.material_name,
      url: `${process.env.NEXT_PUBLIC_API_URL}/materials/${material.material_id}`
    };

    // Generate QR Code
    const qrCodeDataURL = await QRCode.toDataURL(JSON.stringify(qrData), {
      width: 300,
      margin: 2,
      color: {
        dark: '#000000',
        light: '#FFFFFF'
      }
    });

    // บันทึก QR Code ลง database
    await query(
      'UPDATE materials SET qr_code = ? WHERE material_id = ?',
      [qrCodeDataURL, materialId]
    );

    return NextResponse.json({
      material_id: material.material_id,
      qr_code: qrCodeDataURL
    });

  } catch (error) {
    console.error('Generate QR Code error:', error);
    return NextResponse.json({ error: 'Internal server error' }, { status: 500 });
  }
}