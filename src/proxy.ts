import { NextRequest, NextResponse } from 'next/server';

import { i18nMiddleware } from './middleware/i18n.mw';
import { authMiddleware } from './middleware/authentication.mw';



export default async function proxy(request: NextRequest) {
  console.log(request.nextUrl.pathname);

  const i18nResponse = await i18nMiddleware(request);
  if (i18nResponse.headers.has('location')) {
    return i18nResponse;
  }

  const authResponse = await authMiddleware(request);
  if (authResponse.headers.has('location')) {
    return authResponse;
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!api|_next|_vercel|.*\\..*).*)'],
};