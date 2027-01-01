// Goi NVIDIA (API kieu OpenAI): gui cau hoi, chay cac cong cu AI yeu cau, lap den khi co cau tra loi bang chu.
import { env } from '../config/env.js'

const URL = 'https://integrate.api.nvidia.com/v1/chat/completions'
const TIMEOUT_MS = 20000
// Dat lich can toi 4 lan goi cong cu roi moi den cau tra loi
const MAX_ROUNDS = 6
// Qua thoi gian nay thi bo, de chatbot kip tra loi theo luat
const TOTAL_MS = 30000
// Model chinh qua tai hoac het luot thi thu model du phong
const RETRY_STATUS = [404, 429, 500, 502, 503, 504]

async function complete(model, body, deadline) {
  const response = await fetch(URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${env.ai.apiKey}` },
    body: JSON.stringify({ model, ...body }),
    signal: AbortSignal.timeout(Math.max(1, Math.min(TIMEOUT_MS, deadline - Date.now()))),
  })
  if (!response.ok) {
    const error = new Error(`NVIDIA ${model} trả về lỗi ${response.status}`)
    error.status = response.status
    throw error
  }
  return response.json()
}

async function completeWithFallback(body, deadline) {
  try {
    return await complete(env.ai.model, body, deadline)
  } catch (error) {
    const retry = RETRY_STATUS.includes(error.status) || error.name === 'TimeoutError'
    if (!retry || !env.ai.fallbackModel) throw error
    return complete(env.ai.fallbackModel, body, deadline)
  }
}

function parseArgs(text) {
  try {
    return JSON.parse(text || '{}') || {}
  } catch {
    return {}
  }
}

// history: [{ role: 'user' | 'bot', text }]; execute(name, args) tra ve du lieu cho AI
export async function runAssistant({ system, history = [], message, tools, execute }) {
  const messages = [
    { role: 'system', content: system },
    ...history.map((h) => ({ role: h.role === 'user' ? 'user' : 'assistant', content: h.text })),
    { role: 'user', content: message },
  ]
  const definitions = tools.map((t) => ({
    type: 'function',
    function: { name: t.name, description: t.description, parameters: t.parameters || { type: 'object', properties: {} } },
  }))

  const deadline = Date.now() + TOTAL_MS
  for (let round = 0; round < MAX_ROUNDS; round += 1) {
    const data = await completeWithFallback({ messages, tools: definitions, temperature: 0.1, max_tokens: 900, chat_template_kwargs: { enable_thinking: false } }, deadline)
    const reply = data.choices?.[0]?.message
    const calls = reply?.tool_calls || []
    if (!calls.length) {
      // Mot so model kem ca phan suy nghi trong the <think>
      const text = String(reply?.content || '').replace(/<think>[\s\S]*?<\/think>/g, '').trim()
      if (!text) throw new Error('NVIDIA không trả về nội dung')
      return text
    }
    messages.push({ role: 'assistant', content: reply.content || '', tool_calls: calls })
    for (const call of calls) {
      const result = await execute(call.function.name, parseArgs(call.function.arguments))
      messages.push({ role: 'tool', tool_call_id: call.id, content: JSON.stringify(result) })
    }
  }
  throw new Error('NVIDIA gọi công cụ quá nhiều lần')
}
