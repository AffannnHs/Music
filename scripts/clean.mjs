import fs from 'node:fs/promises'
import path from 'node:path'

const root = process.cwd()

const targets = [
  '.next',
  '.turbo',
  'out',
  'coverage',
  path.join('node_modules', '.cache'),
]

const removed = []
const missing = []
const failed = []

for (const target of targets) {
  const abs = path.join(root, target)
  try {
    await fs.rm(abs, { recursive: true, force: true })
    removed.push(target)
  } catch (err) {
    if (err && typeof err === 'object' && 'code' in err && err.code === 'ENOENT') {
      missing.push(target)
      continue
    }
    failed.push({ target, error: String(err) })
  }
}

if (removed.length > 0) console.log(`Removed: ${removed.join(', ')}`)
if (missing.length > 0) console.log(`Missing: ${missing.join(', ')}`)
if (failed.length > 0) {
  console.error('Failed:')
  for (const f of failed) console.error(`- ${f.target}: ${f.error}`)
  process.exitCode = 1
}
