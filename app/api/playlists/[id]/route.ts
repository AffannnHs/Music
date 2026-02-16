import { NextResponse } from 'next/server'
import { requireRole, requireUser } from '@/lib/auth'
import { SUPER_ADMIN_EMAIL } from '@/lib/config'
import { createAdminSupabaseClient } from '@/lib/supabase/admin'
import { createRouteSupabaseClient } from '@/lib/supabase/route'
import { getErrorMessage, getErrorStatus } from '@/lib/httpError'

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole('super_admin')
    const { id } = await params
    const body = (await req.json().catch(() => null)) as { name?: string; songIds?: string[] } | null
    const name = body?.name?.trim()
    const songIds = Array.isArray(body?.songIds) ? body?.songIds : []
    if (!name || !songIds.length) return new NextResponse('Bad request', { status: 400 })

    const supabase = createAdminSupabaseClient()
    const { error } = await supabase.from('playlists').update({ name, song_ids: songIds }).eq('id', id)
    if (error) return new NextResponse(error.message, { status: 400 })
    return NextResponse.json({ ok: true })
  } catch (err: unknown) {
    return new NextResponse(getErrorMessage(err), { status: getErrorStatus(err) })
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    const { id } = await params

    const user = await requireUser()
    const isHardcodedSuperAdmin = (user.email ?? '').toLowerCase() === SUPER_ADMIN_EMAIL.toLowerCase()
    if (isHardcodedSuperAdmin) {
      const supabase = createAdminSupabaseClient()
      const { data, error } = await supabase.from('playlists').delete().eq('id', id).select('id')
      if (error) return new NextResponse(error.message, { status: 400 })
      if (!data?.length) return new NextResponse('Not found', { status: 404 })
      return NextResponse.json({ ok: true })
    }

    let isSuperAdmin = false
    try {
      await requireRole('super_admin')
      isSuperAdmin = true
    } catch {
      isSuperAdmin = false
    }

    const supabase = await createRouteSupabaseClient()
    const query = supabase.from('playlists').delete().eq('id', id)
    const { data, error } = isSuperAdmin
      ? await query.select('id')
      : await query.eq('created_by', user.id).select('id')
    if (error) return new NextResponse(error.message, { status: 400 })
    if (!data?.length) return new NextResponse('Not found', { status: 404 })
    return NextResponse.json({ ok: true })
  } catch (err: unknown) {
    return new NextResponse(getErrorMessage(err), { status: getErrorStatus(err) })
  }
}
