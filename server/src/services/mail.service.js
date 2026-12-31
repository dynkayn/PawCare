import nodemailer from 'nodemailer'
import { env, isDev } from '../config/env.js'
import { TZ, toLocal } from '../utils/datetime.js'

// ---------------------------------------------------------------------------
// Thiet lap transport
// - driver 'log'  : khong gui that, chi log noi dung mail ra console (mac dinh khi dev)
// - driver 'smtp' : gui that qua SMTP
// ---------------------------------------------------------------------------
let transporter = null

function getTransporter() {
  if (transporter) return transporter

  if (env.mail.driver === 'smtp' && env.mail.host) {
    transporter = nodemailer.createTransport({
      host: env.mail.host,
      port: env.mail.port,
      secure: env.mail.secure,
      auth: env.mail.user
        ? { user: env.mail.user, pass: env.mail.pass }
        : undefined,
    })
  } else {
    // jsonTransport: render mail nhung khong gui di
    transporter = nodemailer.createTransport({ jsonTransport: true })
  }
  return transporter
}

// ---------------------------------------------------------------------------
// Tien ich dinh dang
// ---------------------------------------------------------------------------
const currency = new Intl.NumberFormat('vi-VN', {
  style: 'currency',
  currency: 'VND',
  maximumFractionDigits: 0,
})

export function formatVnd(value) {
  const amount = Number(value) || 0
  return `${currency.format(amount).replace(/\u00a0/g, ' ').replace(/\s*₫$/, '').trim()} đ`
}

const WEEKDAYS = ['Chủ nhật', 'Thứ hai', 'Thứ ba', 'Thứ tư', 'Thứ năm', 'Thứ sáu', 'Thứ bảy']

// 'Thứ bảy, 12/12/2026 luc 14:30'
export function formatDateTimeVi(value) {
  if (!value) return ''
  const l = toLocal(value)
  const weekday = WEEKDAYS[new Date(Date.UTC(l.year, l.month - 1, l.day)).getUTCDay()]
  return `${weekday}, ${String(l.day).padStart(2, '0')}/${String(l.month).padStart(2, '0')}/${l.year} lúc ${l.timeKey}`
}

// '14:30'
export function formatTimeVi(value) {
  if (!value) return ''
  return toLocal(value).timeKey
}

// Escape HTML de tranh injection khi chen du lieu nguoi dung vao mail
export function escapeHtml(value) {
  return String(value ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

// Alias noi bo cho gon
const esc = escapeHtml

// ---------------------------------------------------------------------------
// Khung HTML dung chung (email client can table + inline style)
// ---------------------------------------------------------------------------
const BRAND = {
  primary: '#FF5C1A',
  ink: '#1C1917',
  muted: '#78716C',
  line: '#E7E5E4',
  surface: '#FAFAF9',
}

function layout({ heading, intro, body, cta }) {
  // heading/intro duoc coi la DA escape san (cac builder da goi esc()).
  // Rieng the <title> dung ban tho da escape, khong boc esc() lan nua.
  return `<!doctype html>
<html lang="vi">
  <head>
    <meta charset="utf-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1" />
    <title>${heading}</title>
  </head>
  <body style="margin:0;padding:0;background:${BRAND.surface};font-family:'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;color:${BRAND.ink};">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:${BRAND.surface};padding:24px 12px;">
      <tr>
        <td align="center">
          <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#fff;border-radius:16px;overflow:hidden;border:1px solid ${BRAND.line};">
            <tr>
              <td style="background:linear-gradient(135deg,${BRAND.primary},#F43F5E);padding:22px 28px;">
                <span style="font-size:20px;font-weight:800;color:#fff;letter-spacing:-0.02em;">🐾 PawCare</span>
              </td>
            </tr>
            <tr>
              <td style="padding:28px;">
                <h1 style="margin:0 0 10px;font-size:20px;line-height:1.35;font-weight:800;color:${BRAND.ink};">${heading}</h1>
                <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:${BRAND.muted};">${intro}</p>
                ${body}
                ${
                  cta
                    ? `<div style="margin-top:24px;"><a href="${cta.url}" style="display:inline-block;background:${BRAND.primary};color:#fff;text-decoration:none;font-size:14px;font-weight:700;padding:12px 22px;border-radius:10px;">${esc(cta.label)}</a></div>`
                    : ''
                }
              </td>
            </tr>
            <tr>
              <td style="padding:18px 28px;border-top:1px solid ${BRAND.line};background:${BRAND.surface};">
                <p style="margin:0;font-size:12px;line-height:1.6;color:${BRAND.muted};">
                  Email này được gửi tự động từ PawCare. Nếu bạn cần hỗ trợ, hãy phản hồi email hoặc gọi hotline của cửa hàng.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>
  </body>
</html>`
}

// Bang thong tin 2 cot
function infoRows(rows) {
  const cells = rows
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:9px 0;font-size:13px;color:${BRAND.muted};width:42%;vertical-align:top;">${esc(label)}</td>
          <td style="padding:9px 0;font-size:13px;color:${BRAND.ink};font-weight:600;">${value}</td>
        </tr>`
    )
    .join('')

  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${BRAND.line};border-bottom:1px solid ${BRAND.line};margin:4px 0 8px;">
    ${cells}
  </table>`
}

// Loai bo ky tu xuong dong khoi subject de chong header injection
function safeSubject(value) {
  return String(value ?? '').replace(/[\r\n]+/g, ' ').slice(0, 200)
}

// ---------------------------------------------------------------------------
// Gui mail - KHONG BAO GIO throw ra ngoai.
// Loi gui mail khong duoc lam hong nghiep vu dat lich / dat hang.
// ---------------------------------------------------------------------------
export async function sendMail({ to, subject, html, text, replyTo }) {
  const recipient = env.mail.overrideTo || to

  if (!recipient) {
    console.warn('[mail] Bo qua: khong co dia chi nhan')
    return { sent: false, reason: 'no-recipient' }
  }

  const safe = safeSubject(subject)

  try {
    const info = await getTransporter().sendMail({
      from: env.mail.from,
      to: recipient,
      subject: safe,
      html,
      text: text || html.replace(/<[^>]+>/g, ' ').replace(/\s+/g, ' ').trim(),
      ...(replyTo ? { replyTo } : {}),
    })

    // Khi chay test tu dong thi khong in mail de log de doc
    if (env.mail.driver !== 'smtp' && isDev && env.nodeEnv !== 'test') {
      console.info(`\n[mail:log] ── ${safe} ──> ${recipient}`)
      console.info(info.message?.toString?.() ?? '(rendered)')
      console.info('[mail:log] ─────────────────────────────\n')
    }

    return { sent: true, to: recipient }
  } catch (error) {
    console.error('[mail] Gửi email thất bại:', error.message)
    return { sent: false, reason: error.message }
  }
}

// ---------------------------------------------------------------------------
// Template: xac nhan dat lich
// ---------------------------------------------------------------------------
export function buildAppointmentMail({ customerName, petName, serviceName, startTime, totalPrice, appointmentId }) {
  const detailUrl = `${env.clientUrl}/tai-khoan/lich-hen`

  const body = infoRows([
    ['Mã lịch hẹn', esc(appointmentId)],
    ['Dịch vụ', esc(serviceName)],
    ['Bé cưng', esc(petName)],
    ['Thời gian', esc(formatDateTimeVi(startTime))],
    ['Tạm tính', esc(formatVnd(totalPrice))],
    ['Trạng thái', 'Chờ cửa hàng xác nhận'],
  ])

  return {
    subject: safeSubject(`PawCare xác nhận lịch hẹn cho ${petName}`),
    html: layout({
      heading: `Đã đặt lịch cho ${esc(petName)} 🐾`,
      intro: `Chào ${esc(customerName)}, PawCare đã nhận được yêu cầu đặt lịch của bạn. Chúng tôi sẽ xác nhận trong thời gian sớm nhất.`,
      body,
      cta: { url: detailUrl, label: 'Xem lịch hẹn của tôi' },
    }),
  }
}

// ---------------------------------------------------------------------------
// Template: xac nhan don hang
// ---------------------------------------------------------------------------
export function buildOrderMail({ customerName, order, bank = {} }) {
  const transfer = order.paymentMethod === 'bank_transfer'
  const items = (order.items || [])
    .map(
      (item) => `
        <tr>
          <td style="padding:9px 0;font-size:13px;color:${BRAND.ink};">${esc(item.name)} <span style="color:${BRAND.muted};">× ${item.qty}</span></td>
          <td style="padding:9px 0;font-size:13px;color:${BRAND.ink};text-align:right;white-space:nowrap;font-weight:600;">${esc(formatVnd(item.price * item.qty))}</td>
        </tr>`
    )
    .join('')

  const body = `
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid ${BRAND.line};">
      ${items}
      <tr>
        <td style="padding:12px 0 4px;border-top:1px solid ${BRAND.line};font-size:14px;font-weight:800;color:${BRAND.ink};">Tổng cộng</td>
        <td style="padding:12px 0 4px;border-top:1px solid ${BRAND.line};font-size:14px;font-weight:800;color:${BRAND.primary};text-align:right;white-space:nowrap;">${esc(formatVnd(order.totalPrice))}</td>
      </tr>
    </table>
    ${infoRows([
      ['Mã đơn hàng', esc(order.id)],
      ['Người nhận', esc(order.name)],
      ['Điện thoại', esc(order.phone)],
      ['Địa chỉ', esc(order.address)],
      ['Thanh toán', transfer ? 'Chuyển khoản ngân hàng' : 'Khi nhận hàng (COD)'],
      ...(transfer
        ? [
            ['Số tài khoản', esc(bank.bankAccount)],
            ['Chủ tài khoản', esc(bank.bankHolder)],
            ['Nội dung', esc(`PAWCARE ${order.id.replace(/[^a-z0-9]/gi, '').toUpperCase()}`)],
          ]
        : []),
      ['Trạng thái', transfer ? 'Chờ chuyển khoản' : 'Chờ xác nhận'],
    ])}
  `

  return {
    subject: safeSubject(`PawCare xác nhận đơn hàng #${order.id}`),
    html: layout({
      heading: 'Đơn hàng của bạn đã được ghi nhận 🛍️',
      intro: `Chào ${esc(customerName)}, cảm ơn bạn đã mua sắm tại PawCare. Chúng tôi sẽ liên hệ để xác nhận và giao hàng sớm nhất.`,
      body,
      cta: { url: `${env.clientUrl}/tai-khoan/don-hang/${order.id}`, label: transfer ? 'Xem mã QR chuyển khoản' : 'Theo dõi đơn hàng' },
    }),
  }
}

// ---------------------------------------------------------------------------
// Template: cap nhat trang thai lich hen
// ---------------------------------------------------------------------------
const APPOINTMENT_STATUS_TEXT = {
  pending: 'đang chờ xác nhận',
  confirmed: 'đã được xác nhận',
  completed: 'đã hoàn thành',
  cancelled: 'đã bị hủy',
}

export function buildAppointmentStatusMail({ customerName, petName, serviceName, startTime, status }) {
  const text = APPOINTMENT_STATUS_TEXT[status] || status

  return {
    subject: safeSubject(`Lịch hẹn của ${petName} ${text}`),
    html: layout({
      heading: `Lịch hẹn ${text}`,
      intro: `Chào ${esc(customerName)}, trạng thái lịch hẹn của ${esc(petName)} vừa được cập nhật.`,
      body: infoRows([
        ['Dịch vụ', esc(serviceName)],
        ['Bé cưng', esc(petName)],
        ['Thời gian', esc(formatDateTimeVi(startTime))],
        ['Trạng thái mới', esc(text)],
      ]),
      cta: { url: `${env.clientUrl}/tai-khoan/lich-hen`, label: 'Xem chi tiết' },
    }),
  }
}

// ---------------------------------------------------------------------------
// Template: cap nhat trang thai don hang
// ---------------------------------------------------------------------------
const ORDER_STATUS_TEXT = {
  pending: 'đang chờ xử lý',
  shipping: 'đang được giao',
  completed: 'đã giao thành công',
  cancelled: 'đã bị hủy',
}

export function buildOrderStatusMail({ customerName, order, status }) {
  const text = ORDER_STATUS_TEXT[status] || status

  return {
    subject: safeSubject(`Đơn hàng #${order.id} ${text}`),
    html: layout({
      heading: `Đơn hàng ${text}`,
      intro: `Chào ${esc(customerName)}, đơn hàng #${esc(order.id)} của bạn vừa được cập nhật trạng thái.`,
      body: infoRows([
        ['Mã đơn hàng', esc(order.id)],
        ['Tổng tiền', esc(formatVnd(order.totalPrice))],
        ['Trạng thái mới', esc(text)],
        ['Người nhận', esc(order.name)],
      ]),
      cta: { url: `${env.clientUrl}/tai-khoan/don-hang/${order.id}`, label: 'Xem chi tiết đơn hàng' },
    }),
  }
}

// ---------------------------------------------------------------------------
// Template: chao mung
// ---------------------------------------------------------------------------
export function buildWelcomeMail({ customerName }) {
  return {
    subject: 'Chào mừng bạn đến với PawCare 🐾',
    html: layout({
      heading: `Chào ${esc(customerName)}, rất vui được gặp bạn!`,
      intro:
        'Tài khoản PawCare của bạn đã được tạo thành công. Từ giờ bạn có thể đặt lịch spa, theo dõi sức khỏe bé cưng và nhận ưu đãi dành riêng cho thành viên.',
      body: infoRows([
        ['Đặt lịch trực tuyến', 'Chọn dịch vụ và khung giờ phù hợp'],
        ['Quản lý thú cưng', 'Lưu thông tin cân nặng, giống loài'],
        ['Theo dõi đơn hàng', 'Xem lại lịch sử mua sắm bất cứ lúc nào'],
      ]),
      cta: { url: `${env.clientUrl}/dat-lich`, label: 'Đặt lịch đầu tiên' },
    }),
  }
}

export { layout as mailLayout, esc, TZ }
