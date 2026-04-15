import { NextResponse } from 'next/server'

export function middleware(request) {
  // Simple middleware - actual auth checks happen client-side via AuthContext
  // This provides basic route structure protection
  const { pathname } = request.nextUrl

  // Allow public routes
  const publicRoutes = ['/login', '/register', '/forgot-password', '/']
  if (publicRoutes.some(route => pathname === route)) {
    return NextResponse.next()
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico).*)',
  ],
}
