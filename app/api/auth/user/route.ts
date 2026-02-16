import { NextResponse } from 'next/server'
import { createRouteSupabaseClient } from '@/lib/supabase/route'
import type { Role } from '@/lib/types'
import { SUPER_ADMIN_EMAIL } from '@/lib/config'

export async function GET() {
  const supabase = await createRouteSupabaseClient()
  let user: { id: string; email: string | null } | null = null
  let error: { message: string } | null = null
  try {
    const result = await supabase.auth.getUser()
    user = result.data.user ? { id: result.data.user.id, email: result.data.user.email ?? null } : null
    error = result.error ? { message: result.error.message } : null
  } catch {
    return new NextResponse('Supabase tidak bisa diakses. Cek NEXT_PUBLIC_SUPABASE_URL dan koneksi internet.', { status: 503 })
  }

  if (error) {
    if (error.message === 'Auth session missing!') {
      return NextResponse.json({ user: null, role: null })
    }
    return new NextResponse(error.message, { status: 400 })
  }

  if (!user) return NextResponse.json({ user: null, role: null })

  const isHardcodedSuperAdmin = (user.email ?? '').toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
  if (isHardcodedSuperAdmin) {
    return NextResponse.json({ user, role: 'super_admin' satisfies Role })
  }

  let profile: { role: Role } | null = null
  try {
    const { data, error: profileErr } = await supabase
      .from('profiles')
      .select('role')
      .eq('id', user.id)
      .single()

    if (profileErr) return new NextResponse(profileErr.message, { status: 400 })
    profile = (data as { role: Role } | null) ?? null
  } catch {
    return new NextResponse('Supabase tidak bisa diakses. Cek NEXT_PUBLIC_SUPABASE_URL dan koneksi internet.', { status: 503 })
  }
  return NextResponse.json({ user, role: (profile?.role ?? null) as Role | null })
}
