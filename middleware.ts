import { createServerClient, type CookieOptions } from '@supabase/ssr';
import { NextResponse, type NextRequest } from 'next/server';

const PUBLIC_PREFIXES = ['/auth/', '/landing'];

function isPublicPath(pathname: string) {
    if (pathname === '/landing') return true;
    return PUBLIC_PREFIXES.some((p) => pathname.startsWith(p));
}

export async function middleware(request: NextRequest) {
    let response = NextResponse.next({
        request: {
            headers: request.headers
        }
    });

    const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const key = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

    if (!url || !key) {
        return response;
    }

    const supabase = createServerClient(url, key, {
        cookies: {
            get(name: string) {
                return request.cookies.get(name)?.value;
            },
            set(name: string, value: string, options: CookieOptions) {
                request.cookies.set({ name, value, ...options });
                response = NextResponse.next({
                    request: { headers: request.headers }
                });
                response.cookies.set({ name, value, ...options });
            },
            remove(name: string, options: CookieOptions) {
                request.cookies.set({ name, value: '', ...options });
                response = NextResponse.next({
                    request: { headers: request.headers }
                });
                response.cookies.set({ name, value: '', ...options });
            }
        }
    });

    const {
        data: { user }
    } = await supabase.auth.getUser();

    const pathname = request.nextUrl.pathname;

    if (!user && !isPublicPath(pathname)) {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = '/auth/login';
        redirectUrl.searchParams.set('next', pathname);
        return NextResponse.redirect(redirectUrl);
    }

    // Si la ruta es /register, redirigir a /login o al inicio
    if (pathname === '/auth/register') {
        const redirectUrl = request.nextUrl.clone();
        redirectUrl.pathname = '/auth/login';
        return NextResponse.redirect(redirectUrl);
    }

    if (user && (pathname === '/auth/login' || pathname === '/auth/register')) {
        return NextResponse.redirect(new URL('/', request.url));
    }

    return response;
}

export const config = {
    matcher: ['/((?!_next/static|_next/image|favicon.ico|themes|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)']
};
