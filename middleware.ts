import { NextResponse, type NextRequest } from 'next/server'

const ADMIN_COOKIE_NAME = 'amnion_admin_token'

export const config = {
  matcher: ['/admin/:path*'],
}

export function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl

  if (pathname === '/admin/login') {
    return NextResponse.next()
  }

  const token = request.cookies.get(ADMIN_COOKIE_NAME)?.value
  if (!token) {
    const loginUrl = new URL('/admin/login', request.url)
    const redirectTo = pathname + request.nextUrl.search
    if (redirectTo && redirectTo !== '/admin') {
      loginUrl.searchParams.set('next', redirectTo)
    }
    return NextResponse.redirect(loginUrl)
  }

  return NextResponse.next()
}
