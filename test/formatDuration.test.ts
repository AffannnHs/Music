import { describe, expect, it } from 'vitest'
import { formatDuration } from '@/lib/formatDuration'

describe('formatDuration', () => {
  it('formats seconds to m:ss', () => {
    expect(formatDuration(0)).toBe('0:00')
    expect(formatDuration(5)).toBe('0:05')
    expect(formatDuration(65)).toBe('1:05')
  })
})

