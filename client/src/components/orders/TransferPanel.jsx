import { useEffect, useRef, useState } from 'react'
import toast from 'react-hot-toast'
import { CheckCircle2, Copy, Download, Hourglass } from 'lucide-react'
import Button from '../ui/Button'
import { getOrder, reportTransfer } from '../../api/orders.api'
import { useSettings } from '../../context/SettingsContext'
import { formatPrice } from '../../utils/format'
import { awaitsTransfer, isTransfer } from '../../utils/payment'
import { bankName, buildVietQr, transferContent } from '../../utils/vietqr'

const POLL_MS = 10000

async function copy(label, value) {
  try {
    await navigator.clipboard.writeText(value)
    toast.success(`Đã sao chép ${label}`)
  } catch {
    toast.error('Trình duyệt không cho sao chép, bạn nhập tay giúp nhé')
  }
}

function Row({ label, value, copyValue }) {
  return (
    <div className="flex items-center justify-between gap-3 py-2">
      <dt className="shrink-0 text-ink-600">{label}</dt>
      <dd className="flex min-w-0 items-center gap-1.5 text-right font-semibold text-ink-900">
        <span className="break-words">{value}</span>
        {copyValue && (
          <button
            type="button"
            onClick={() => copy(label.toLowerCase(), copyValue)}
            aria-label={`Sao chép ${label.toLowerCase()}`}
            className="shrink-0 rounded-md p-1.5 text-brand-600 transition hover:bg-brand-50"
          >
            <Copy className="h-4 w-4" aria-hidden="true" />
          </button>
        )}
      </dd>
    </div>
  )
}

// Ma QR + thong tin chuyen khoan cua mot don. `onChange(order)` khi don co thay doi.
export default function TransferPanel({ order, onChange }) {
  const { settings } = useSettings()
  const [qr, setQr] = useState('')
  const [sending, setSending] = useState(false)
  const waiting = awaitsTransfer(order)
  const { bankBin, bankAccount, bankHolder } = settings
  const content = transferContent(order.id)

  useEffect(() => {
    if (!waiting || !bankAccount) return undefined
    let cancelled = false
    import('qrcode')
      .then(({ default: QRCode }) =>
        QRCode.toDataURL(
          buildVietQr({ bin: bankBin, account: bankAccount, amount: order.totalPrice, content }),
          { width: 480, margin: 2, errorCorrectionLevel: 'M' }
        )
      )
      .then((url) => !cancelled && setQr(url))
      .catch(() => {})
    return () => {
      cancelled = true
    }
  }, [waiting, bankBin, bankAccount, order.totalPrice, content])

  // Cua hang bam "Da nhan tien" thi trang cua khach tu cap nhat
  const onChangeRef = useRef(onChange)
  useEffect(() => {
    onChangeRef.current = onChange
  })
  useEffect(() => {
    if (!waiting) return undefined
    const timer = window.setInterval(() => {
      if (document.hidden) return
      getOrder(order.id)
        .then((next) => {
          if (next.paymentStatus !== order.paymentStatus || next.status !== order.status) {
            onChangeRef.current?.(next)
          }
        })
        .catch(() => {})
    }, POLL_MS)
    return () => window.clearInterval(timer)
  }, [waiting, order.id, order.paymentStatus, order.status])

  async function handleReport() {
    setSending(true)
    try {
      onChange?.(await reportTransfer(order.id))
      toast.success('Đã báo cho cửa hàng. PawCare sẽ kiểm tra và xác nhận sớm.')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSending(false)
    }
  }

  if (!isTransfer(order)) return null
  if (order.paymentStatus === 'paid' && order.status !== 'cancelled') {
    return (
      <p role="status" className="flex items-center gap-2 rounded-xl bg-emerald-50 p-4 text-left text-sm font-semibold text-emerald-800">
        <CheckCircle2 className="h-5 w-5 shrink-0" aria-hidden="true" />
        PawCare đã nhận được tiền chuyển khoản của bạn.
      </p>
    )
  }
  if (!waiting) return null
  if (!bankAccount) {
    return (
      <p className="rounded-xl bg-amber-50 p-4 text-left text-sm text-amber-800">
        Cửa hàng đang cập nhật tài khoản nhận tiền. Bạn gọi {settings.phone} để được hướng dẫn nhé.
      </p>
    )
  }

  return (
    <section className="rounded-xl border border-brand-200 bg-white p-4 text-left">
      <h2 className="text-base font-bold text-ink-900">Quét mã để chuyển khoản</h2>
      <p className="mt-1 text-xs text-ink-600">
        Mở ứng dụng ngân hàng và quét mã. Số tiền và nội dung đã được điền sẵn.
      </p>
      <div className="mx-auto mt-3 aspect-square w-full max-w-60">
        {qr ? (
          <img src={qr} alt={`Mã VietQR chuyển ${formatPrice(order.totalPrice)} cho đơn ${order.id}`} className="h-full w-full" />
        ) : (
          <div className="h-full w-full animate-pulse rounded-lg bg-ink-100" />
        )}
      </div>
      {qr && (
        <a
          href={qr}
          download={`pawcare-${order.id}.png`}
          className="mx-auto mt-1 flex w-fit items-center gap-1.5 rounded-md px-2 py-1 text-xs font-semibold text-brand-700 transition hover:bg-brand-50"
        >
          <Download className="h-3.5 w-3.5" aria-hidden="true" />
          Tải mã QR
        </a>
      )}

      <dl className="mt-3 divide-y divide-ink-100 border-y border-ink-100 text-sm">
        <Row label="Ngân hàng" value={bankName(bankBin)} />
        <Row label="Số tài khoản" value={bankAccount} copyValue={bankAccount} />
        <Row label="Chủ tài khoản" value={bankHolder} />
        <Row label="Số tiền" value={formatPrice(order.totalPrice)} copyValue={String(order.totalPrice)} />
        <Row label="Nội dung" value={content} copyValue={content} />
      </dl>
      <p className="mt-3 text-xs text-ink-600">
        Giữ đúng nội dung chuyển khoản để cửa hàng tìm được đơn của bạn.
      </p>

      {order.transferReportedAt ? (
        <p role="status" className="mt-4 flex items-start gap-2 rounded-lg bg-brand-50 p-3 text-sm text-ink-800">
          <Hourglass className="mt-0.5 h-4 w-4 shrink-0 text-brand-600" aria-hidden="true" />
          Bạn đã báo chuyển khoản. PawCare đang kiểm tra, trang sẽ tự cập nhật khi nhận được tiền.
        </p>
      ) : (
        <Button className="mt-4 w-full" onClick={handleReport} loading={sending}>
          Tôi đã chuyển khoản
        </Button>
      )}
    </section>
  )
}
