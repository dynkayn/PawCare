// Gioi han so lan thao tac trong mot cua so thoi gian truot (vd. 10 tin nhan / 60 giay)
export function createRateLimiter(limit, windowMs, now = () => Date.now()) {
  let times = []
  return {
    tryConsume() {
      const current = now()
      times = times.filter((t) => current - t < windowMs)
      if (times.length >= limit) return false
      times.push(current)
      return true
    },
  }
}
