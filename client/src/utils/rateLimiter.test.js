import { describe, it, expect } from 'vitest'
import { createRateLimiter } from './rateLimiter'

describe('createRateLimiter', () => {
  it('chan khi vuot gioi han trong cua so, mo lai khi het cua so', () => {
    let now = 0
    const limiter = createRateLimiter(3, 60000, () => now)
    expect([limiter.tryConsume(), limiter.tryConsume(), limiter.tryConsume()]).toEqual([true, true, true])
    expect(limiter.tryConsume()).toBe(false)
    now = 59999
    expect(limiter.tryConsume()).toBe(false)
    now = 60000
    expect(limiter.tryConsume()).toBe(true)
  })
})
