import { lazy } from 'react'

/**
 * lazy() có thử lại: khi mạng chập chờn hoặc dev server vừa khởi động lại,
 * việc tải chunk có thể thất bại tạm thời. Thay vì làm trắng trang,
 * ta thử lại vài lần trước khi bỏ cuộc.
 */
export function lazyWithRetry(factory, { retries = 3, delay = 600 } = {}) {
  return lazy(async () => {
    let lastError
    for (let attempt = 0; attempt <= retries; attempt += 1) {
      try {
        return await factory()
      } catch (error) {
        lastError = error
        if (attempt < retries) {
          await new Promise((resolve) => setTimeout(resolve, delay * (attempt + 1)))
        }
      }
    }
    throw lastError
  })
}
