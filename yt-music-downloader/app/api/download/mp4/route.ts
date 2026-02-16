import { NextResponse } from 'next/server'
import fs from 'node:fs'
import { Readable } from 'node:stream'
import { requireUser } from '@/lib/auth'
import { downloadMp4ToTempFile, getVideoInfo } from '@/lib/ytdlp'
import { getErrorMessage, getErrorStatus } from '@/lib/httpError'

export const runtime = 'nodejs'

export async function POST(req: Request) {
  try {
    await requireUser()
    const body = (await req.json().catch(() => null)) as { youtubeUrl?: string; resolution?: number } | null
    const youtubeUrl = body?.youtubeUrl?.trim()
    const resolution = Number(body?.resolution ?? 720)
    if (!youtubeUrl || ![360, 480, 720, 1080].includes(resolution)) {
      return new NextResponse('Bad request', { status: 400 })
    }

    const info = await getVideoInfo(youtubeUrl)
    if (!info.id) return new NextResponse('Invalid video', { status: 400 })

    const mp4Path = await downloadMp4ToTempFile(youtubeUrl, info.id, resolution)
    const nodeStream = fs.createReadStream(mp4Path)
    nodeStream.on('close', () => {
      void fs.promises.unlink(mp4Path).catch(() => {})
    })

    const stream = Readable.toWeb(nodeStream) as unknown as ReadableStream
    return new Response(stream, {
      headers: {
        'Content-Type': 'video/mp4',
        'Content-Disposition': `attachment; filename="${encodeURIComponent(info.title)}-${resolution}p.mp4"`,
      },
    })
  } catch (err: unknown) {
    return new NextResponse(getErrorMessage(err), { status: getErrorStatus(err) })
  }
}
