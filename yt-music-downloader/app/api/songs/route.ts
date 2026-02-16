import { NextResponse } from 'next/server'
import { createPublicSupabaseClient } from '@/lib/supabase/public'

export async function GET() {
  const supabase = createPublicSupabaseClient()
  const { data, error } = await supabase.from('songs').select('*').order('created_at', { ascending: false })
  if (error) return new NextResponse(error.message, { status: 400 })
  return NextResponse.json({ songs: data ?? [] })
}

