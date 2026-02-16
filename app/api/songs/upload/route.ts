import { NextResponse } from 'next/server'
import fs from 'node:fs'
import { requireRole } from '@/lib/auth'
import { createAdminSupabaseClient } from '@/lib/supabase/admin'
import { downloadMp3ToTempFile, getVideoInfo } from '@/lib/ytdlp'
import { getErrorMessage, getErrorStatus } from '@/lib/httpError'

export const runtime = 'nodejs'

type StepKey = 'fetch' | 'convert' | 'upload' | 'save'

function wantsEventStream(req: Request) {
  const accept = req.headers.get('accept') || ''
  return accept.includes('text/event-stream')
}

function sseEvent(encoder: TextEncoder, event: string, data: unknown) {
  return encoder.encode(`event: ${event}\ndata: ${JSON.stringify(data)}\n\n`)
}

export async function POST(req: Request) {
  if (wantsEventStream(req)) {
    const encoder = new TextEncoder()

    const stream = new ReadableStream<Uint8Array>({
      start(controller) {
        ;(async () => {
          let step: StepKey = 'fetch'
          let mp3FilePath: string | null = null

          const sendStep = (payload: { step: StepKey; status: 'pending' | 'active' | 'done' | 'error'; message?: string }) => {
            controller.enqueue(sseEvent(encoder, 'step', payload))
          }

          const sendError = (payload: { step: StepKey; message: string; status: number }) => {
            controller.enqueue(sseEvent(encoder, 'error', payload))
          }

          try {
            await requireRole('super_admin')
            const body = (await req.json().catch(() => null)) as { youtubeUrl?: string } | null
            const youtubeUrl = body?.youtubeUrl?.trim()
            if (!youtubeUrl) {
              sendError({ step: 'fetch', message: 'Bad request', status: 400 })
              controller.close()
              return
            }

            sendStep({ step: 'fetch', status: 'active', message: 'Mengambil info video…' })
            const info = await getVideoInfo(youtubeUrl)
            if (!info.id) {
              sendError({ step: 'fetch', message: 'Invalid video', status: 400 })
              controller.close()
              return
            }
            sendStep({ step: 'fetch', status: 'done' })

            step = 'convert'
            sendStep({ step: 'convert', status: 'active', message: 'Mengonversi audio…' })
            mp3FilePath = await downloadMp3ToTempFile(youtubeUrl, info.id)
            sendStep({ step: 'convert', status: 'done' })

            step = 'upload'
            sendStep({ step: 'upload', status: 'active', message: 'Mengunggah ke storage…' })
            const file = await fs.promises.readFile(mp3FilePath)
            const objectPath = `${info.id}.mp3`

            const supabase = createAdminSupabaseClient()
            const { error: uploadErr } = await supabase.storage.from('songs').upload(objectPath, file, {
              contentType: 'audio/mpeg',
              upsert: true,
            })

            if (uploadErr) {
              sendError({ step: 'upload', message: uploadErr.message, status: 400 })
              controller.close()
              return
            }
            sendStep({ step: 'upload', status: 'done' })

            step = 'save'
            sendStep({ step: 'save', status: 'active', message: 'Menyimpan ke database…' })
            const { data: publicUrl } = supabase.storage.from('songs').getPublicUrl(objectPath)

            const { data: inserted, error: insertErr } = await supabase
              .from('songs')
              .insert({
                title: info.title,
                artist: info.artist,
                youtube_url: youtubeUrl,
                mp3_url: publicUrl.publicUrl,
                thumbnail_url: info.thumbnailUrl,
                duration: info.durationText,
              })
              .select('*')
              .single()

            if (insertErr) {
              sendError({ step: 'save', message: insertErr.message, status: 400 })
              controller.close()
              return
            }

            sendStep({ step: 'save', status: 'done' })
            controller.enqueue(sseEvent(encoder, 'done', { song: inserted }))
            controller.close()
          } catch (err: unknown) {
            sendError({ step, message: getErrorMessage(err), status: getErrorStatus(err) })
            controller.close()
          } finally {
            if (mp3FilePath) {
              await fs.promises.unlink(mp3FilePath).catch(() => {})
            }
          }
        })()
      },
    })

    return new Response(stream, {
      status: 200,
      headers: {
        'Content-Type': 'text/event-stream; charset=utf-8',
        'Cache-Control': 'no-cache, no-transform',
        Connection: 'keep-alive',
      },
    })
  }

  let step: StepKey = 'fetch'
  try {
    await requireRole('super_admin')
    const body = (await req.json().catch(() => null)) as { youtubeUrl?: string } | null
    const youtubeUrl = body?.youtubeUrl?.trim()
    if (!youtubeUrl) return new NextResponse('Bad request', { status: 400 })

    const info = await getVideoInfo(youtubeUrl)
    if (!info.id) return new NextResponse('Invalid video', { status: 400 })

    step = 'convert'
    const mp3FilePath = await downloadMp3ToTempFile(youtubeUrl, info.id)
    const file = await fs.promises.readFile(mp3FilePath)
    const objectPath = `${info.id}.mp3`

    step = 'upload'
    const supabase = createAdminSupabaseClient()
    const { error: uploadErr } = await supabase.storage.from('songs').upload(objectPath, file, {
      contentType: 'audio/mpeg',
      upsert: true,
    })

    await fs.promises.unlink(mp3FilePath).catch(() => {})

    if (uploadErr) return new NextResponse(uploadErr.message, { status: 400 })

    const { data: publicUrl } = supabase.storage.from('songs').getPublicUrl(objectPath)

    step = 'save'
    const { data: inserted, error: insertErr } = await supabase
      .from('songs')
      .insert({
        title: info.title,
        artist: info.artist,
        youtube_url: youtubeUrl,
        mp3_url: publicUrl.publicUrl,
        thumbnail_url: info.thumbnailUrl,
        duration: info.durationText,
      })
      .select('*')
      .single()

    if (insertErr) return new NextResponse(insertErr.message, { status: 400 })
    return NextResponse.json({ song: inserted })
  } catch (err: unknown) {
    const status = getErrorStatus(err)
    const message = getErrorMessage(err)
    return NextResponse.json({ error: message, step: typeof step === 'string' ? step : 'fetch' }, { status })
  }
}
