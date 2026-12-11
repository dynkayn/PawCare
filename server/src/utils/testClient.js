// Tien ich test tay: khoi dong app tren cong ngau nhien va goi API bang fetch
import { connectDb } from '../config/db.js'
import { createApp } from '../app.js'

export async function withServer(fn) {
  await connectDb()
  const app = createApp()
  const server = app.listen(0)
  const { port } = server.address()
  const base = `http://127.0.0.1:${port}/api`

  const request = async (method, path, { body, token } = {}) => {
    const res = await fetch(base + path, {
      method,
      headers: {
        'Content-Type': 'application/json',
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      body: body ? JSON.stringify(body) : undefined,
    })
    let data = null
    try {
      data = await res.json()
    } catch {
      data = null
    }
    return { status: res.status, data }
  }

  try {
    await fn(request)
  } finally {
    server.close()
  }
}
