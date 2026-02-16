import { NextResponse } from 'next/server'
import { requireRole } from '@/lib/auth'
import { createAdminSupabaseClient } from '@/lib/supabase/admin'
import { getErrorMessage, getErrorStatus } from '@/lib/httpError'

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole('super_admin')
    const { id } = await params
    const body = (await req.json().catch(() => null)) as { title?: string; artist?: string | null } | null
    const title = body?.title?.trim()
    const artist = body?.artist ?? null
    if (!title) return new NextResponse('Bad request', { status: 400 })

    const supabase = createAdminSupabaseClient()
    const { error } = await supabase.from('songs').update({ title, artist }).eq('id', id)
    if (error) return new NextResponse(error.message, { status: 400 })
    return NextResponse.json({ ok: true })
  } catch (err: unknown) {
    return new NextResponse(getErrorMessage(err), { status: getErrorStatus(err) })
  }
}

export async function DELETE(_: Request, { params }: { params: Promise<{ id: string }> }) {
  try {
    await requireRole('super_admin')
    const { id } = await params
    const supabase = createAdminSupabaseClient()

    const { data: song, error: getErr } = await supabase.from('songs').select('mp3_url').eq('id', id).single()
    if (getErr) return new NextResponse(getErr.message, { status: 400 })

    if (song?.mp3_url) {
      const name = new URL(song.mp3_url).pathname.split('/').pop()
      if (name) await supabase.storage.from('songs').remove([name])
    }

    const { error } = await supabase.from('songs').delete().eq('id', id)
    if (error) return new NextResponse(error.message, { status: 400 })
    return NextResponse.json({ ok: true })
  } catch (err: unknown) {
    return new NextResponse(getErrorMessage(err), { status: getErrorStatus(err) })
  }
}
