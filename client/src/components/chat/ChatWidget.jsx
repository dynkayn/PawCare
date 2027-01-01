import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  MessageCircle,
  X,
  Send,
  Trash2,
  RotateCcw,
} from 'lucide-react'
import toast from 'react-hot-toast'
import { sendMessage } from '../../api/chat.api'
import Button from '../ui/Button'
import { CHAT_MAX_LENGTH, CHAT_RATE_LIMIT_PER_MIN, ROUTES } from '../../utils/constants'
import { formatTime } from '../../utils/format'
import { createRateLimiter } from '../../utils/rateLimiter'
import { CHAT_KEY as STORAGE_KEY, useAuth } from '../../context/AuthContext'
import ChatBlocks from './ChatBlocks'

const SUGGESTIONS = [
  'Chăm sóc thú cưng',
  'Dấu hiệu bệnh thường gặp',
  'Tính khẩu phần ăn',
  'Chó không được ăn gì?',
  'Xử lý khẩn cấp',
  'Còn lịch trống không?',
  'Đặt lịch',
  'Bảng giá dịch vụ',
  'Giờ mở cửa',
  'Gợi ý sản phẩm',
]

function loadHistory() {
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

// Dang xuat hoac doi tai khoan thi mo khung chat moi.
// Khach vua dang nhap thi giu nguyen de noi tiep cuoc tro chuyen.
export default function ChatWidget() {
  const { user } = useAuth()
  const userId = user?.id
  const [chat, setChat] = useState({ userId, key: 0 })
  if (chat.userId !== userId) {
    setChat({ userId, key: chat.userId ? chat.key + 1 : chat.key })
  }
  return <ChatPanel key={chat.key} />
}

function ChatPanel() {
  const [open, setOpen] = useState(false)
  const [messages, setMessages] = useState(() => loadHistory()?.messages || [])
  const [input, setInput] = useState('')
  const [typing, setTyping] = useState(false)
  const [error, setError] = useState('')
  // Tin gui loi, de nut "Gui lai" gui dung noi dung cu
  const [failed, setFailed] = useState(null)
  // Chu de cua cau tra loi truoc, de bot hieu cau hoi noi tiep
  const [context, setContext] = useState(() => loadHistory()?.context || null)
  const [rateLimited, setRateLimited] = useState(false)
  const [sessionId, setSessionId] = useState(() => loadHistory()?.sessionId || `sess-${Date.now()}`)
  const rateLimiterRef = useRef(null)
  if (rateLimiterRef.current === null) {
    rateLimiterRef.current = createRateLimiter(CHAT_RATE_LIMIT_PER_MIN, 60000)
  }
  const bodyRef = useRef(null)
  const inputRef = useRef(null)
  const lastRef = useRef(null)

  useEffect(() => {
    try {
      window.sessionStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ messages, sessionId, context })
      )
    } catch {
      // Bo qua loi luu session
    }
  }, [messages, sessionId, context])

  useEffect(() => {
    const body = bodyRef.current
    if (!body) return
    const last = messages[messages.length - 1]
    const bubble = lastRef.current
    // Cau tra loi dai: dung o dau cau tra loi de doc tu tren xuong, khong nhay xuong cuoi
    if (last?.role === 'bot' && !typing && bubble) {
      body.scrollTop += bubble.getBoundingClientRect().top - body.getBoundingClientRect().top - 12
    } else {
      body.scrollTop = body.scrollHeight
    }
  }, [messages, typing, open, error])

  useEffect(() => {
    if (open) inputRef.current?.focus()
  }, [open])

  function checkRateLimit() {
    if (rateLimiterRef.current.tryConsume()) return true
    setRateLimited(true)
    return false
  }

  async function pushMessage(role, content, blocks = []) {
    setMessages((prev) => [
      ...prev,
      { id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`, role, content, blocks, time: new Date().toISOString() },
    ])
  }

  async function handleSend(text, action, isRetry = false) {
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
    // Chi xoa o nhap khi gui tu o nhap (bam chip/nut thi giu nguyen noi dung dang go)
    if (text == null) setInput('')
    setFailed(null)
    if (content && !isRetry) await pushMessage('user', content)
    setTyping(true)
    try {
      // Vai tin gan nhat de tro ly hieu cau hoi noi tiep
      const history = messages
        .filter((m) => m.content)
        .slice(-8)
        .map((m) => ({ role: m.role, text: m.content.slice(0, 2000) }))
      const data = await sendMessage({ message: content, sessionId, action, context, history })
      setContext(data.context || null)
      setSessionId(data.sessionId || sessionId)
      const textBlocks = (data.blocks || []).filter((b) => b.type === 'text')
      const textContent = textBlocks.map((b) => b.text).join('\n')
      await pushMessage('bot', textContent, data.blocks || [])
    } catch (err) {
      setError(err.message || 'Chatbot đang bận')
      setFailed({ content, action })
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

  // Dien thoai: khung chat phu kin man hinh, bam link thi dong lai de thay trang vua mo
  function handleBodyClick(event) {
    if (event.target.closest('a[href^="/"]') && window.innerWidth < 768) setOpen(false)
  }

  function handleClear() {
    setMessages([])
    setContext(null)
    setError('')
    setFailed(null)
    setSessionId(`sess-${Date.now()}`)
    window.sessionStorage.removeItem(STORAGE_KEY)
    toast.success('Đã xóa cuộc trò chuyện')
  }

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={() => setOpen(true)}
          aria-label="Mở khung chat PawCare"
          className="fixed bottom-24 right-4 z-40 flex h-14 w-14 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg transition hover:bg-brand-600 md:bottom-6 md:right-6"
        >
          <MessageCircle className="h-6 w-6" aria-hidden="true" />
        </button>
      )}

      {open && (
        <div className="fixed inset-x-0 bottom-0 top-0 z-40 flex flex-col bg-white md:inset-auto md:bottom-6 md:right-6 md:h-[560px] md:w-[380px] md:rounded-2xl md:border md:border-ink-200 md:shadow-xl">
          <div className="flex items-center gap-3 border-b border-ink-200 bg-brand-500 px-4 py-3 text-white">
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
              onClick={() => setOpen(false)}
              aria-label="Đóng khung chat"
              className="rounded-lg p-1.5 transition hover:bg-white/20"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>
          </div>

          <div ref={bodyRef} className="flex-1 space-y-3 overflow-y-auto bg-ink-50 p-3" onClick={handleBodyClick}>
            {messages.length === 0 && (
              <div className="rounded-lg bg-white p-3 shadow-sm">
                <p className="text-sm text-ink-700">
                  Xin chào! Mình là trợ lý ảo của PawCare. Bạn hỏi mình về cách chăm sóc chó mèo, dấu
                  hiệu bệnh, đồ ăn, sơ cứu, bảng giá hoặc đặt lịch nhé! Ví dụ: “mèo rụng lông nhiều phải
                  làm sao?”
                </p>
                <div className="mt-3 flex flex-wrap gap-1.5">
                  {SUGGESTIONS.map((item) => (
                    <button
                      key={item}
                      type="button"
                      onClick={() => handleSend(item)}
                      className="rounded-full border border-brand-300 bg-brand-50 px-2.5 py-1 text-xs font-medium text-brand-700 transition hover:bg-brand-100"
                    >
                      {item}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {messages.map((msg, i) => (
              <div
                key={msg.id}
                ref={i === messages.length - 1 ? lastRef : undefined}
                className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
              >
                <div
                  className={`${msg.blocks?.length ? 'max-w-[94%]' : 'max-w-[85%]'} rounded-2xl px-3 py-2 text-sm shadow-sm ${
                    msg.role === 'user'
                      ? 'rounded-br-sm bg-brand-500 text-white'
                      : 'rounded-bl-sm bg-white text-ink-800'
                  }`}
                >
                  {msg.content && <p className="whitespace-pre-line">{msg.content}</p>}
                  {msg.role === 'bot' && (
                    <ChatBlocks
                      blocks={msg.blocks}
                      // Hien nhan cua chip/nut lam tin nhan cua khach, gui kem action
                      onAction={(action, label) => handleSend(label || '', action)}
                    />
                  )}
                </div>
                <span className="mt-1 px-1 text-[10px] text-ink-500">
                  {formatTime(msg.time)}
                </span>
              </div>
            ))}

            {typing && (
              <div className="flex items-center gap-1.5 rounded-2xl rounded-bl-sm bg-white px-3 py-2.5 shadow-sm">
                {[0, 1, 2].map((i) => (
                  <span
                    key={i}
                    className="h-2 w-2 animate-typing-bounce rounded-full bg-ink-400"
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
                  <Button size="sm" variant="outline" onClick={() => failed && handleSend(failed.content, failed.action, true)}>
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

          <div className="border-t border-ink-200 bg-white p-3">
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
                className="max-h-28 min-h-[42px] flex-1 resize-none rounded-lg border border-ink-300 px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              />
              <button
                type="button"
                onClick={() => handleSend()}
                disabled={!input.trim() || typing}
                aria-label="Gửi tin nhắn"
                className="flex h-[42px] w-[42px] shrink-0 items-center justify-center rounded-lg bg-brand-500 text-white transition hover:bg-brand-600 disabled:opacity-40"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>
            <div className="mt-1.5 flex items-center justify-between text-[11px] text-ink-500">
              <span>Enter để gửi, Shift+Enter để xuống dòng</span>
              <span className={input.length > CHAT_MAX_LENGTH - 50 ? 'text-amber-600' : ''}>
                {input.length}/{CHAT_MAX_LENGTH}
              </span>
            </div>
          </div>
        </div>
      )}
    </>
  )
}