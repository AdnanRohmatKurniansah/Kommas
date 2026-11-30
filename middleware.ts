import { NextResponse } from 'next/server'
import type { NextRequest } from 'next/server'

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl
  const sessionCookie = request.cookies.get('kommas_session')?.value

  const isAuthPage = pathname === '/login'
  const isProtectedPage =
    pathname.startsWith('/dashboard') ||
    pathname.startsWith('/map') ||
    pathname.startsWith('/history') ||
    pathname.startsWith('/devices') ||
    pathname.startsWith('/geofence') ||
    pathname.startsWith('/users')

  if (isProtectedPage && !sessionCookie) {
    const url = request.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (isAuthPage && sessionCookie) {
    const url = request.nextUrl.clone()
    url.pathname = '/dashboard'
    return NextResponse.redirect(url)
  }

  return NextResponse.next()
}

export const config = {
  matcher: [
    '/dashboard/:path*',
    '/map/:path*',
    '/history/:path*',
    '/devices/:path*',
    '/geofence/:path*',
    '/users/:path*',
    '/login',
  ],
}
