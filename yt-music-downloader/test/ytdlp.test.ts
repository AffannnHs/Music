import { PassThrough } from 'node:stream'
import { EventEmitter } from 'node:events'
import { describe, expect, it, vi } from 'vitest'

type MockChild = EventEmitter & {
  stdout: PassThrough
  stderr: PassThrough
}

function makeChild() {
  const child = new EventEmitter() as unknown as MockChild
  child.stdout = new PassThrough()
  child.stderr = new PassThrough()
  return child
}

describe('ytdlp', () => {
  it('returns friendly error when yt-dlp is missing', async () => {
    vi.resetModules()
    vi.doMock('node:child_process', () => {
      return {
        spawn: () => {
          const child = makeChild()
          queueMicrotask(() => {
            const err = Object.assign(new Error('spawn yt-dlp ENOENT'), {
              code: 'ENOENT',
            }) as NodeJS.ErrnoException
            child.emit('error', err)
          })
          return child
        },
      }
    })

    const { getVideoInfo } = await import('@/lib/ytdlp')
    await expect(getVideoInfo('https://youtu.be/dQw4w9WgXcQ')).rejects.toThrow(
      /yt-dlp tidak ditemukan/i
    )
  })

  it('returns friendly error when ffmpeg is missing', async () => {
    vi.resetModules()
    vi.doMock('node:child_process', () => {
      return {
        spawn: () => {
          const child = makeChild()
          queueMicrotask(() => {
            child.stderr.write('ffmpeg not found')
            child.emit('close', 1)
          })
          return child
        },
      }
    })

    const { downloadMp3ToTempFile } = await import('@/lib/ytdlp')
    await expect(downloadMp3ToTempFile('https://youtu.be/dQw4w9WgXcQ', 'x')).rejects.toThrow(
      /ffmpeg tidak ditemukan/i
    )
  })
})

