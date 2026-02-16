import { NextResponse } from 'next/server'
import { createPublicSupabaseClient } from '@/lib/supabase/public'

export async function GET(req: Request) {
  const { searchParams } = new URL(req.url)
  const q = (searchParams.get('q') ?? '').trim()

  const supabase = createPublicSupabaseClient()
  if (!q) {
    const { data, error } = await supabase.from('songs').select('*').order('created_at', { ascending: false })
    if (error) return new NextResponse(error.message, { status: 400 })
    return NextResponse.json({ songs: data ?? [] })
  }

  const { data, error } = await supabase
    .from('songs')
    .select('*')
    .ilike('title', `%${q}%`)
    .order('created_at', { ascending: false })

  if (error) return new NextResponse(error.message, { status: 400 })
  return NextResponse.json({ songs: data ?? [] })
}

