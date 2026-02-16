import { NextResponse } from 'next/server'
import { requireRole } from '@/lib/auth'
import { createAdminSupabaseClient } from '@/lib/supabase/admin'
import { getErrorMessage, getErrorStatus } from '@/lib/httpError'

export async function GET() {
  try {
    await requireRole('super_admin')
    const supabase = createAdminSupabaseClient()
    const { data, error } = await supabase.from('profiles').select('*').order('created_at', { ascending: false })
    if (error) return new NextResponse(error.message, { status: 400 })
    return NextResponse.json({ users: data ?? [] })
  } catch (err: unknown) {
    return new NextResponse(getErrorMessage(err), { status: getErrorStatus(err) })
  }
}

export async function POST(req: Request) {
  try {
    await requireRole('super_admin')
    const body = (await req.json().catch(() => null)) as { email?: string; password?: string } | null
    const email = body?.email?.trim()
    const password = body?.password
    if (!email || !password) return new NextResponse('Bad request', { status: 400 })

    const supabase = createAdminSupabaseClient()
    const { error } = await supabase.auth.admin.createUser({ email, password, email_confirm: true })
    if (error) return new NextResponse(error.message, { status: 400 })
    return NextResponse.json({ ok: true })
  } catch (err: unknown) {
    return new NextResponse(getErrorMessage(err), { status: getErrorStatus(err) })
  }
}
