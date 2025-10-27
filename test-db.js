const mysql = require('mysql2/promise');

async function testConnection() {
  try {
    console.log('🔍 กำลังทดสอบการเชื่อมต่อ MySQL...\n');
    
    // ตั้งค่าการเชื่อมต่อ (แก้ตรงนี้ถ้าต้องการ)
    const config = {
      host: 'localhost',
      port: 3306,
      user: 'root',
      password: '',  // ใส่รหัสผ่านถ้ามี
      database: 'kanban_system'
    };
    
    console.log('📝 ข้อมูลการเชื่อมต่อ:');
    console.log('Host:', config.host);
    console.log('Port:', config.port);
    console.log('User:', config.user);
    console.log('Database:', config.database);
    console.log('Password:', config.password ? '***' : '(ไม่มี)');
    console.log('');

    console.log('🔌 กำลังเชื่อมต่อ...');
    const connection = await mysql.createConnection(config);

    console.log('✅ เชื่อมต่อ MySQL สำเร็จ!\n');

    // ทดสอบดึงข้อมูล
    console.log('📊 กำลังดึงข้อมูล...');
    
    try {
      const [users] = await connection.execute('SELECT COUNT(*) as count FROM users');
      console.log('✓ จำนวนผู้ใช้ในระบบ:', users[0].count);
      
      const [materials] = await connection.execute('SELECT COUNT(*) as count FROM materials');
      console.log('✓ จำนวนวัสดุในระบบ:', materials[0].count);
      
      const [products] = await connection.execute('SELECT COUNT(*) as count FROM products');
      console.log('✓ จำนวนสินค้าในระบบ:', products[0].count);
    } catch (queryError) {
      console.error('⚠️ เกิดข้อผิดพลาดในการดึงข้อมูล:', queryError.message);
    }

    await connection.end();
    console.log('\n✅ ทดสอบสำเร็จทั้งหมด!');
    console.log('💡 ตอนนี้คุณสามารถรัน npm run dev ได้แล้ว\n');
    
  } catch (error) {
    console.error('\n❌ เกิดข้อผิดพลาด:');
    console.error('Error Code:', error.code);
    console.error('Error Message:', error.message);
    console.error('');
    
    if (error.code === 'ECONNREFUSED') {
      console.error('💡 สาเหตุ: MySQL ไม่ได้เปิด หรือ Port ไม่ถูกต้อง\n');
      console.error('วิธีแก้:');
      console.error('1. เปิด XAMPP Control Panel');
      console.error('2. คลิก Start ที่ MySQL');
      console.error('3. รอจน Status เป็น Running (สีเขียว)');
      console.error('4. รันคำสั่งนี้อีกครั้ง: node test-db.js\n');
    } else if (error.code === 'ER_ACCESS_DENIED_ERROR') {
      console.error('💡 สาเหตุ: Username หรือ Password ไม่ถูกต้อง\n');
      console.error('วิธีแก้:');
      console.error('1. แก้ไข user และ password ในไฟล์ test-db.js');
      console.error('2. ตรวจสอบว่าใช้ root และไม่มีรหัสผ่าน (XAMPP ปกติ)\n');
    } else if (error.code === 'ER_BAD_DB_ERROR') {
      console.error('💡 สาเหตุ: ไม่พบ Database "kanban_system"\n');
      console.error('วิธีแก้:');
      console.error('1. เปิด http://localhost/phpmyadmin');
      console.error('2. คลิก "New" เพื่อสร้าง Database');
      console.error('3. ตั้งชื่อ: kanban_system');
      console.error('4. Collation: utf8mb4_unicode_ci');
      console.error('5. คลิก Create');
      console.error('6. คลิก Import');
      console.error('7. เลือกไฟล์ kanban_system.sql');
      console.error('8. คลิก Go\n');
    } else {
      console.error('💡 ข้อผิดพลาดอื่นๆ โปรดตรวจสอบ:\n');
      console.error('- XAMPP MySQL กำลังทำงานอยู่หรือไม่');
      console.error('- Port ถูกต้องหรือไม่ (ดูใน XAMPP)');
      console.error('- Database kanban_system มีอยู่หรือไม่\n');
    }
    
    process.exit(1);
  }
}

console.log('╔════════════════════════════════════════════╗');
console.log('║   ทดสอบการเชื่อมต่อ MySQL - Kanban System ║');
console.log('╚════════════════════════════════════════════╝\n');

testConnection();