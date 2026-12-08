import { NextRequest, NextResponse } from 'next/server';



const authorizedUrls = ['/receipts'];

export function authMiddleware(request: NextRequest) {
  const token = request.cookies.get('token')?.value;
  const pathName = request.nextUrl.pathname;

  if (authorizedUrls.some(url => pathName.includes(url)) && !token) {
    const loginUrl = new URL('/authentication', request.url);
    loginUrl.searchParams.set('callbackUrl', request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  return NextResponse.next();
}
