import { describe, expect, it } from 'vitest'
import { formatBytes } from '../src/bytes.ts'

describe('formatBytes', () => {
  it('speaks in megabytes from one and in kilobytes below', () => {
    expect(formatBytes(5_000_000)).toBe('5 MB')
    expect(formatBytes(2_500_000)).toBe('2.5 MB')
    expect(formatBytes(300_001)).toBe('301 KB')
  })
})
