import { NextResponse, type NextRequest } from 'next/server'
import { hasAuthSessionCookie, shouldRedirectToDashboard, shouldRedirectToLogin } from './lib/auth'

export function middleware(request: NextRequest) {
  const pathname = request.nextUrl.pathname
  const cookieHeader = request.headers.get('cookie')
  const hasSession = hasAuthSessionCookie(cookieHeader)

  if (shouldRedirectToLogin(pathname, hasSession)) {
    return NextResponse.redirect(new URL('/login', request.url))
  }

  if (shouldRedirectToDashboard(pathname, hasSession)) {
    return NextResponse.redirect(new URL('/dashboard', request.url))
  }

  return NextResponse.next()
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
}
