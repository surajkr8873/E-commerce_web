import { NextResponse, type NextRequest } from 'next/server';

const SESSION_COOKIE = 'velmax_session';
const CART_COOKIE = 'velmax_cart';

export function middleware(request: NextRequest) {
  const response = NextResponse.next({ request });
  if (!request.cookies.get(CART_COOKIE)) {
    response.cookies.set(CART_COOKIE, crypto.randomUUID(), {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      path: '/',
      maxAge: 60 * 60 * 24 * 90,
    });
  }

  const path = request.nextUrl.pathname;
  const protectedPath =
    path.startsWith('/account') || path.startsWith('/checkout') || path.startsWith('/wishlist');
  if (protectedPath && !request.cookies.get(SESSION_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth/login';
    url.searchParams.set('redirect', path);
    return NextResponse.redirect(url);
  }
  if (path.startsWith('/admin') && !request.cookies.get(SESSION_COOKIE)) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth/login';
    url.searchParams.set('redirect', path);
    return NextResponse.redirect(url);
  }
  return response;
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico)$).*)'],
};
