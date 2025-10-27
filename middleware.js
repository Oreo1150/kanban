import { NextResponse } from 'next/server';

export function middleware(request) {
  const path = request.nextUrl.pathname;

  console.log('🛡️ Middleware:', path);

  // Public paths ที่ไม่ต้อง login
  const publicPaths = ['/login', '/', '/api'];
  
  // ถ้าเป็น API route ให้ผ่านเลย
  if (path.startsWith('/api')) {
    return NextResponse.next();
  }

  // ถ้าเป็น public path ให้ผ่านเลย
  if (publicPaths.includes(path)) {
    return NextResponse.next();
  }

  // ตรวจสอบ token (แต่ไม่บล็อก เพราะเราจะตรวจที่ client side)
  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.png$|.*\\.jpg$|.*\\.jpeg$|.*\\.gif$|.*\\.svg$).*)',
  ],
};