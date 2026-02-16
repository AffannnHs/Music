import { NextResponse } from 'next/server'
import { requireUser, requireRole } from '@/lib/auth'
import { createAdminSupabaseClient } from '@/lib/supabase/admin'
import { createRouteSupabaseClient } from '@/lib/supabase/route'
import { getErrorMessage, getErrorStatus } from '@/lib/httpError'

export async function GET() {
  try {
    await requireUser()
    const supabase = await createRouteSupabaseClient()
    const { data, error } = await supabase
      .from('playlists')
      .select('*')
      .order('created_at', { ascending: false })
    if (error) return new NextResponse(error.message, { status: 400 })
    return NextResponse.json({ playlists: data ?? [] })
  } catch (err: unknown) {
    return new NextResponse(getErrorMessage(err), { status: getErrorStatus(err) })
  }
}

export async function POST(req: Request) {
  try {
    const { user } = await requireRole('super_admin')
    const body = (await req.json().catch(() => null)) as { name?: string; songIds?: string[] } | null
    const name = body?.name?.trim()
    const songIds = Array.isArray(body?.songIds) ? body?.songIds : []
    if (!name || !songIds.length) return new NextResponse('Bad request', { status: 400 })

    const supabase = createAdminSupabaseClient()
    const { data, error } = await supabase
      .from('playlists')
      .insert({ name, song_ids: songIds, created_by: user.id })
      .select('*')
      .single()

    if (error) return new NextResponse(error.message, { status: 400 })
    return NextResponse.json({ playlist: data })
  } catch (err: unknown) {
    return new NextResponse(getErrorMessage(err), { status: getErrorStatus(err) })
  }
}
