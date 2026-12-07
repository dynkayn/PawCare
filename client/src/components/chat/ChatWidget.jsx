import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MessageCircle,
  X,
  Send,
  Trash2,
  Minimize2,
  RotateCcw,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { sendMessage } from '../../api/chat.api'
import Button from '../ui/Button'
import { CHAT_MAX_LENGTH, CHAT_RATE_LIMIT_PER_MIN, ROUTES } from '../../utils/constants'
import { formatTime } from '../../utils/format'
import ChatBlocks from './ChatBlocks'

const STORAGE_KEY = 'pawcare.chat.v1'
const SUGGESTIONS = ['Bảng giá dịch vụ', 'Giờ mở cửa', 'Đặt lịch', 'Gợi ý sản phẩm']

function loadHistory() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

export default function ChatWidget() {
  const [open, setOpen] = useState(false)
  const [minimized, setMinimized] = useState(false)
  const [messages, setMessages] = useState(() => loadHistory()?.messages || [])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [error, setError] = useState('')
  const [rateLimited, setRateLimited] = useState(false)
  const [sessionId, setSessionId] = useState(() => loadHistory()?.sessionId || `sess-${Date.now()}`)
  const [sentTimes, setSentTimes] = useState([])
  const bodyRef = useRef(null)
  const inputRef = useRef(null)

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ messages, sessionId })
      )
    } catch {
      // Bo qua loi luu session
    }
  }, [messages, sessionId])

  useEffect(() => {
    if (bodyRef.current) {
      bodyRef.current.scrollTop = bodyRef.current.scrollHeight
    }
  }, [messages, typing])

  useEffect(() => {
    if (open && !minimized) inputRef.current?.focus()
  }, [open, minimized])

  function checkRateLimit() {
    const now = Date.now()
    const recent = sentTimes.filter((t) => now - t < 60000)
    if (recent.length >= CHAT_RATE_LIMIT_PER_MIN) {
      setRateLimited(true)
      return false
    }
    setSentTimes([...recent, now])
    return true
  }

  async function pushMessage(role, content, blocks = []) {
    setMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, role, content, blocks, time: new Date().toISOString() },
    ])
  }

  async function handleSend(text, action) {
    const content = (text ?? input).trim()
    if (!content && !action) return
    if (content.length > CHAT_MAX_LENGTH) {
      toast.error(`Tin nhắn tối đa ${CHAT_MAX_LENGTH} ký tự`)
      return
    }
    if (!checkRateLimit()) {
      toast.error('Bạn đang gửi tin quá nhanh, vui lòng chậm lại')
      return
    }
    setError('')
    setRateLimited(false)
    setInput('')
    await pushMessage('user', content)
    setTyping(true)
    try {
      const data = await sendMessage({ message: content, sessionId, action })
      setSessionId(data.sessionId || sessionId)
      const textBlocks = (data.blocks || []).filter((b) => b.type === 'text')
      const textContent = textBlocks.map((b) => b.text).join('\n')
      await pushMessage('bot', textContent, data.blocks || [])
    } catch (err) {
      setError(err.message || 'Chatbot đang bận')
      toast.error('Không gửi được tin nhắn, vui lòng thử lại')
    } finally {
      setTyping(false)
    }
  }

  function handleKeyDown(event) {
    if (event.key === 'Enter' && !event.shiftKey) {
      event.preventDefault()
      handleSend()
    }
  }

  function handleClear() {
    setMessages([])
    setSessionId(`sess-${Date.now()}`)
    window.sessionStorage.removeItem(STORAGE_KEY)
    toast.success('Đã xóa cuộc trò chuyện')
  }

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen((v) => !v)}
        aria-label={open ? 'Đóng khung chat' : 'Mở khung chat PawCare'}
        className="fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-primary-500 text-white shadow-lg transition hover:bg-primary-600 md:bottom-6 md:right-6"
      >
        {open ? (
          <X className="h-6 w-6" aria-hidden="true" />
        ) : (
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        )}
      </button>

      {open && (
        <div className="fixed inset-x-0 bottom-0 top-0 z-40 flex flex-col bg-white md:inset-auto md:bottom-6 md:right-6 md:h-[560px] md:w-[380px] md:rounded-2xl md:border md:border-neutral-200 md:shadow-xl">
          <div className="flex items-center gap-3 border-b border-neutral-200 bg-primary-500 px-4 py-3 text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-white/20">
              <MessageCircle className="h-5 w-5" aria-hidden="true" />
            </span>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-bold">Trợ lý PawCare</p>
              <p className="text-[11px] opacity-90">
                {typing ? 'Đang trả lời...' : 'Luôn sẵn sàng hỗ trợ bạn'}
              </p>
            </div>
            <button
              type="button"
              onClick={handleClear}
              aria-label="Xóa cuộc trò chuyện"
              className="rounded-lg p-1.5 transition hover:bg-white/20"
            >
              <Trash2 className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setMinimized((v) => !v)}
              aria-label="Thu nhỏ khung chat"
              className="rounded-lg p-1.5 transition hover:bg-white/20 md:hidden"
            >
              <Minimize2 className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {!minimized && (
            <>
              <div ref={bodyRef} className="flex-1 space-y-3 overflow-y-auto bg-neutral-50 p-3">
                {messages.length === 0 && (
                  <div className="rounded-lg bg-white p-3 shadow-sm">
                    <p className="text-sm text-neutral-700">
                      Xin chào! Mình là trợ lý ảo của PawCare. Bạn có thể hỏi mình về bảng giá, giờ mở
                      cửa, đặt lịch hoặc gợi ý sản phẩm nhé!
                    </p>
                    <div className="mt-3 flex flex-wrap gap-1.5">
                      {SUGGESTIONS.map((item) => (
                        <button
                          key={item}
                          type="button"
                          onClick={() => handleSend(item)}
                          className="rounded-full border border-primary-300 bg-primary-50 px-2.5 py-1 text-xs font-medium text-primary-700 transition hover:bg-primary-100"
                        >
                          {item}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {messages.map((msg) => (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`max-w-[85%] rounded-2xl px-3 py-2 text-sm shadow-sm ${
                        msg.role === 'user'
                          ? 'rounded-br-sm bg-primary-500 text-white'
                          : 'rounded-bl-sm bg-white text-neutral-800'
                      }`}
                    >
                      {msg.content && <p className="whitespace-pre-line">{msg.content}</p>}
                      {msg.role === 'bot' && (
                        <ChatBlocks blocks={msg.blocks} onAction={handleSend} />
                      )}
                    </div>
                    <span className="mt-1 px-1 text-[10px] text-neutral-400">
                      {formatTime(msg.time)}
                    </span>
                  </div>
                ))}

                {typing && (
                  <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm bg-white px-3 py-2.5 shadow-sm">
                    {[0, 1, 2].map((i) => (
                      <span
                        key={i}
                        className="h-2 w-2 animate-typing-bounce rounded-full bg-neutral-400"
                        style={{ animationDelay: `${i * 0.15}s` }}
                      />
                    ))}
                    <span className="sr-only">Bot đang trả lời</span>
                  </div>
                )}

                {rateLimited && (
                  <div className="rounded-lg border border-amber-200 bg-amber-50 p-3">
                    <p className="text-sm text-amber-700">
                      Bạn đang gửi tin quá nhanh. Vui lòng chậm lại trước khi gửi tiếp.
                    </p>
                  </div>
                )}

                {error && (
                  <div className="rounded-lg border border-red-200 bg-red-50 p-3">
                    <p className="text-sm text-red-700">{error}</p>
                    <div className="mt-2 flex gap-2">
                      <Button size="sm" variant="outline" onClick={() => handleSend()}>
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Gửi lại
                      </Button>
                      <Link to={ROUTES.booking}>
                        <Button size="sm">Đặt lịch ngay</Button>
                      </Link>
                    </div>
                  </div>
                )}
              </div>

              <div className="border-t border-neutral-200 bg-white p-3">
                <div className="flex items-end gap-2">
                  <textarea
                    ref={inputRef}
                    rows={1}
                    value={input}
                    maxLength={CHAT_MAX_LENGTH}
                    onChange={(e) => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Nhập tin nhắn..."
                    aria-label="Nội dung tin nhắn"
                    className="max-h-28 min-h-[42px] flex-1 resize-none rounded-lg border border-neutral-300 px-3 py-2 text-sm focus:border-primary-500 focus:outline-none focus:ring-2 focus:ring-primary-500/20"
                  />
                  <button
                    type="button"
                    onClick={() => handleSend()}
                    disabled={!input.trim() || typing}
                    aria-label="Gửi tin nhắn"
                    className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg bg-primary-500 text-white transition hover:bg-primary-600 disabled:opacity-40"
                  >
                    <Send className="h-4 w-4" aria-hidden="true" />
                  </button>
                </div>
                <div className="mt-1.5 flex items-center justify-between text-[11px] text-neutral-400">
                  <span>Enter để gửi, Shift+Enter để xuống dòng</span>
                  <span className={input.length > CHAT_MAX_LENGTH - 50 ? 'text-amber-600' : ''}>
                    {input.length}/{CHAT_MAX_LENGTH}
                  </span>
                </div>
              </div>
            </>
          )}
        </div>
      )}
    </>
  )
}