import { NextResponse } from 'next/server'
import { createRouteSupabaseClient } from '@/lib/supabase/route'

export async function POST(req: Request) {
  const body = (await req.json().catch(() => null)) as { email?: string; password?: string } | null
  const email = body?.email?.trim()
  const password = body?.password
  if (!email || !password) return new NextResponse('Bad request', { status: 400 })

  const supabase = await createRouteSupabaseClient()
  try {
    const { error } = await supabase.auth.signInWithPassword({ email, password })
    if (error) return new NextResponse(error.message, { status: 400 })
  } catch {
    return new NextResponse('Supabase tidak bisa diakses. Cek NEXT_PUBLIC_SUPABASE_URL dan koneksi internet.', { status: 503 })
  }
  return NextResponse.json({ ok: true })
}
