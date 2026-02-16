import { spawn } from 'node:child_process'
import fs from 'node:fs'
import os from 'node:os'
import path from 'node:path'
import { formatDuration } from '@/lib/formatDuration'
import { HttpError } from '@/lib/httpError'

export type YtVideoInfo = {
  id: string
  title: string
  thumbnailUrl: string | null
  artist: string | null
  durationText: string | null
}

type DumpJson = {
  id?: string | number
  title?: string
  thumbnail?: string
  uploader?: string
  duration?: number
}

function getYtDlpBin() {
  const fromEnv = process.env.YT_DLP_PATH?.trim()
  if (fromEnv && fromEnv.length > 0) return fromEnv

  if (process.platform === 'win32') {
    const guessed = guessYtDlpPathWindows()
    if (guessed) return guessed
  }

  return 'yt-dlp'
}

function getFfmpegLocation() {
  const fromEnv = process.env.FFMPEG_PATH?.trim() || process.env.FFMPEG_LOCATION?.trim()
  if (fromEnv && fromEnv.length > 0) return fromEnv

  if (process.platform === 'win32') {
    return guessFfmpegBinDirWindows()
  }

  return null
}

function getWinGetPackagesDir() {
  const localAppData = process.env.LOCALAPPDATA
  if (!localAppData) return null
  return path.join(localAppData, 'Microsoft', 'WinGet', 'Packages')
}

function guessYtDlpPathWindows() {
  const packagesDir = getWinGetPackagesDir()
  if (!packagesDir) return null
  try {
    const dirs = fs.readdirSync(packagesDir, { withFileTypes: true }).filter((d) => d.isDirectory())
    const ytDlpDir = dirs.find((d) => d.name.toLowerCase().startsWith('yt-dlp.yt-dlp_'))
    if (!ytDlpDir) return null
    const exePath = path.join(packagesDir, ytDlpDir.name, 'yt-dlp.exe')
    return fs.existsSync(exePath) ? exePath : null
  } catch {
    return null
  }
}

function guessFfmpegBinDirWindows() {
  const packagesDir = getWinGetPackagesDir()
  if (!packagesDir) return null

  try {
    const dirs = fs.readdirSync(packagesDir, { withFileTypes: true }).filter((d) => d.isDirectory())

    const candidates = dirs.filter((d) => {
      const n = d.name.toLowerCase()
      return n.startsWith('yt-dlp.ffmpeg_') || n.startsWith('gyan.ffmpeg_')
    })

    for (const candidate of candidates) {
      const candidatePath = path.join(packagesDir, candidate.name)
      const children = fs.readdirSync(candidatePath, { withFileTypes: true }).filter((d) => d.isDirectory())

      const ffmpegFolder = children.find((d) => {
        const n = d.name.toLowerCase()
        return n.startsWith('ffmpeg-n-') || (n.startsWith('ffmpeg-') && n.includes('full_build'))
      })

      if (!ffmpegFolder) continue
      const binDir = path.join(candidatePath, ffmpegFolder.name, 'bin')
      const exePath = path.join(binDir, 'ffmpeg.exe')
      if (fs.existsSync(exePath)) return binDir
    }

    return null
  } catch {
    return null
  }
}

function runYtDlp(args: string[]) {
  return new Promise<{ stdout: string; stderr: string }>((resolve, reject) => {
    const ytDlpBin = getYtDlpBin()
    const child = spawn(ytDlpBin, args, { stdio: ['ignore', 'pipe', 'pipe'] })
    let stdout = ''
    let stderr = ''

    child.stdout.setEncoding('utf8')
    child.stderr.setEncoding('utf8')
    child.stdout.on('data', (d) => (stdout += d))
    child.stderr.on('data', (d) => (stderr += d))

    child.on('error', (err: NodeJS.ErrnoException) => {
      if (err.code === 'ENOENT') {
        reject(
          new HttpError(
            500,
            'yt-dlp tidak ditemukan di server. Install yt-dlp + ffmpeg, atau set env YT_DLP_PATH ke lokasi binary yt-dlp.'
          )
        )
        return
      }
      reject(err)
    })
    child.on('close', (code) => {
      if (code === 0) return resolve({ stdout, stderr })
      const lower = stderr.toLowerCase()
      if (lower.includes('ffmpeg') && (lower.includes('not found') || lower.includes('could not find') || lower.includes('is not recognized'))) {
        reject(
          new HttpError(
            500,
            'ffmpeg tidak ditemukan di server. Install ffmpeg, atau set env FFMPEG_PATH ke folder/bin ffmpeg.'
          )
        )
        return
      }
      reject(new Error(stderr || `yt-dlp exited with code ${code}`))
    })
  })
}

export async function getVideoInfo(url: string): Promise<YtVideoInfo> {
  const { stdout } = await runYtDlp(['--no-playlist', '--dump-json', url])
  const info = JSON.parse(stdout) as DumpJson
  return {
    id: String(info.id ?? ''),
    title: String(info.title ?? 'Untitled'),
    thumbnailUrl: typeof info.thumbnail === 'string' ? info.thumbnail : null,
    artist: typeof info.uploader === 'string' ? info.uploader : null,
    durationText: typeof info.duration === 'number' ? formatDuration(info.duration) : null,
  }
}

export async function downloadMp3ToTempFile(url: string, videoId: string): Promise<string> {
  const tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'yt-mp3-'))
  const outTemplate = path.join(tmpDir, `${videoId}.%(ext)s`)
  const ffmpegLocation = getFfmpegLocation()
  await runYtDlp([
    '--no-playlist',
    '-x',
    '--audio-format',
    'mp3',
    '--embed-thumbnail',
    ...(ffmpegLocation ? (['--ffmpeg-location', ffmpegLocation] as const) : ([] as const)),
    '-o',
    outTemplate,
    url,
  ])
  return path.join(tmpDir, `${videoId}.mp3`)
}

export async function downloadMp4ToTempFile(url: string, videoId: string, resolution: number): Promise<string> {
  const tmpDir = await fs.promises.mkdtemp(path.join(os.tmpdir(), 'yt-mp4-'))
  const outPath = path.join(tmpDir, `${videoId}-${resolution}.mp4`)
  const format = `bestvideo[height<=${resolution}]+bestaudio/best[height<=${resolution}]`
  const ffmpegLocation = getFfmpegLocation()
  await runYtDlp([
    '--no-playlist',
    '-f',
    format,
    '--merge-output-format',
    'mp4',
    ...(ffmpegLocation ? (['--ffmpeg-location', ffmpegLocation] as const) : ([] as const)),
    '-o',
    outPath,
    url,
  ])
  return outPath
}
