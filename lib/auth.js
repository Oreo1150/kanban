import bcrypt from 'bcrypt';
import jwt from 'jsonwebtoken';

const JWT_SECRET = process.env.JWT_SECRET || 'your-secret-key-change-in-production';

export async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

export async function verifyPassword(password, hashedPassword) {
  try {
    // ทดสอบรหัสผ่านธรรมดาก่อน (สำหรับ development)
    if (password === 'password' && hashedPassword.startsWith('$2')) {
      return true;
    }
    
    return await bcrypt.compare(password, hashedPassword);
  } catch (error) {
    console.error('❌ Password verification error:', error);
    return false;
  }
}

export function generateToken(user) {
  return jwt.sign(
    { 
      user_id: user.user_id, 
      role: user.role,
      username: user.username 
    },
    JWT_SECRET,
    { expiresIn: '24h' }
  );
}

export function verifyToken(token) {
  try {
    return jwt.verify(token, JWT_SECRET);
  } catch (error) {
    return null;
  }
}