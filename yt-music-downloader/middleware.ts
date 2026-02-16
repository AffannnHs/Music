import { NextResponse, type NextRequest } from 'next/server'
import { createMiddlewareSupabaseClient } from '@/lib/supabase/middleware'
import { SUPER_ADMIN_EMAIL } from '@/lib/config'

function isPublicPath(pathname: string) {
  return pathname === '/login' || pathname === '/register'
}

export async function middleware(req: NextRequest) {
  const pathname = req.nextUrl.pathname
  const res = NextResponse.next()
  const supabase = createMiddlewareSupabaseClient(req, res)
  let user: { id: string; email: string | null } | null = null
  let error: { message: string } | null = null
  try {
    const result = await supabase.auth.getUser()
    user = result.data.user ? { id: result.data.user.id, email: result.data.user.email ?? null } : null
    error = result.error ? { message: result.error.message } : null
  } catch {
    user = null
    error = { message: 'Auth fetch failed' }
  }

  if (isPublicPath(pathname)) {
    if (user && !error) {
      const url = req.nextUrl.clone()
      url.pathname = '/'
      return NextResponse.redirect(url)
    }
    return res
  }

  if (!user || (error && error.message === 'Auth session missing!')) {
    const url = req.nextUrl.clone()
    url.pathname = '/login'
    return NextResponse.redirect(url)
  }

  if (pathname.startsWith('/dashboard')) {
    const { data: profile } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    const isHardcodedSuperAdmin = (user.email ?? '').toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
    if ((!profile || profile.role !== 'super_admin') && !isHardcodedSuperAdmin) {
      const url = req.nextUrl.clone()
      url.pathname = '/'
      return NextResponse.redirect(url)
    }
  }

  return res
}

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico).*)'],
}
