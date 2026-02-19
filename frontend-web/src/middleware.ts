import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';

export function middleware(request: NextRequest) {
    const { pathname } = request.nextUrl;

    // Skip middleware for public paths and static files
    if (
        pathname.startsWith('/_next') ||
        pathname.startsWith('/api') ||
        pathname.startsWith('/static') ||
        pathname === '/favicon.ico' ||
        pathname.match(/\.(png|jpg|jpeg|svg|gif|webp|ico)$/)
    ) {
        return NextResponse.next();
    }

    const token = request.cookies.get('token')?.value;

    // If user is logged in and trying to access login page, redirect to dashboard
    if (token && pathname === '/login') {
        return NextResponse.redirect(new URL('/', request.url));
    }

    // If user is not logged in and trying to access protected routes, redirect to login
    if (!token && pathname !== '/login') {
        return NextResponse.redirect(new URL('/login', request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        /*
         * Match all request paths except for the ones starting with:
         * - api (API routes)
         * - _next/static (static files)
         * - _next/image (image optimization files)
         * - favicon.ico (favicon file)
         * - public images (png, jpg, etc)
         */
        '/((?!api|_next/static|_next/image|favicon.ico|.*\\.(?:png|jpg|jpeg|svg|gif|webp|ico)$).*)',
    ],
};
