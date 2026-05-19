import { NextRequest, NextResponse } from 'next/server'
import { verifyToken } from '@/lib/auth'

const PUBLIC_ROUTES = ['/login', '/register', '/api/auth/login', '/api/auth/register']

export function proxy(req: NextRequest) {
  const { pathname } = req.nextUrl

  if (PUBLIC_ROUTES.some((route) => pathname.startsWith(route))) {
    return NextResponse.next()
  }

  const token =
    req.cookies.get('token')?.value ??
    req.headers.get('authorization')?.replace('Bearer ', '')

  if (!token) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { message: 'Unauthorized. Please login.' },
        { status: 401 }
      )
    }
    return NextResponse.redirect(new URL('/login', req.url))
  }

  const decoded = verifyToken(token)
  if (!decoded) {
    if (pathname.startsWith('/api/')) {
      return NextResponse.json(
        { message: 'Invalid or expired token.' },
        { status: 401 }
      )
    }
    return NextResponse.redirect(new URL('/login', req.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/leads', '/leads/:path*', '/api/leads', '/api/leads/:path*'],
}
