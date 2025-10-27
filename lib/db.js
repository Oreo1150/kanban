import mysql from 'mysql2/promise';

let pool;

export function getPool() {
  if (!pool) {
    try {
      pool = mysql.createPool({
        host: process.env.DB_HOST || 'localhost',
        port: process.env.DB_PORT || 3306,
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        database: process.env.DB_NAME || 'kanban_system',
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0,
        enableKeepAlive: true,
        keepAliveInitialDelay: 0
      });

      console.log('✅ MySQL Connection Pool Created');
    } catch (error) {
      console.error('❌ MySQL Connection Error:', error);
      throw error;
    }
  }
  return pool;
}

export async function query(sql, params) {
  try {
    const pool = getPool();
    const [results] = await pool.execute(sql, params);
    return results;
  } catch (error) {
    console.error('❌ Query Error:', error);
    console.error('SQL:', sql);
    console.error('Params:', params);
    throw error;
  }
}

// ทดสอบการเชื่อมต่อ
export async function testConnection() {
  try {
    const pool = getPool();
    const connection = await pool.getConnection();
    console.log('✅ MySQL Connected Successfully');
    connection.release();
    return true;
  } catch (error) {
    console.error('❌ MySQL Connection Failed:', error.message);
    return false;
  }
}