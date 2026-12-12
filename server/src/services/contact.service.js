import { ContactRequest } from '../models/ContactRequest.js'
import { NewsletterSubscriber } from '../models/NewsletterSubscriber.js'
import { ApiError } from '../utils/ApiError.js'
import { idOf } from '../utils/ids.js'
import { sendMail, escapeHtml } from './mail.service.js'
import { getSettings } from './settings.service.js'

function serializeContact(doc) {
  const c = typeof doc.toObject === 'function' ? doc.toObject() : doc
  return {
    id: idOf(c),
    name: c.name,
    phone: c.phone,
    email: c.email || '',
    message: c.message,
    status: c.status,
    note: c.note || '',
    source: c.source || 'website',
    handledAt: c.handledAt ? new Date(c.handledAt).toISOString() : null,
    createdAt: new Date(c.createdAt).toISOString(),
  }
}

function serializeSubscriber(doc) {
  const s = typeof doc.toObject === 'function' ? doc.toObject() : doc
  return {
    id: idOf(s),
    email: s.email,
    status: s.status,
    createdAt: new Date(s.createdAt).toISOString(),
    unsubscribedAt: s.unsubscribedAt ? new Date(s.unsubscribedAt).toISOString() : null,
  }
}

// Mail bao cho cua hang khi co yeu cau tu van moi
function buildContactNotificationMail({ contact, storeName, storeEmail }) {
  const rows = [
    ['Họ tên', contact.name],
    ['Điện thoại', contact.phone],
    ['Email', contact.email || '(không cung cấp)'],
  ]
    .map(
      ([label, value]) => `
        <tr>
          <td style="padding:8px 0;font-size:13px;color:#78716C;width:38%;">${escapeHtml(label)}</td>
          <td style="padding:8px 0;font-size:13px;color:#1C1917;font-weight:600;">${escapeHtml(value)}</td>
        </tr>`
    )
    .join('')

  return {
    subject: `[${storeName}] Yêu cầu tư vấn mới từ ${contact.name}`,
    html: `<!doctype html>
<html lang="vi"><head><meta charset="utf-8" /><title>Yêu cầu tư vấn mới</title></head>
<body style="margin:0;padding:24px 12px;background:#FAFAF9;font-family:'Segoe UI',Roboto,Arial,sans-serif;color:#1C1917;">
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;margin:0 auto;background:#fff;border:1px solid #E7E5E4;border-radius:16px;overflow:hidden;">
    <tr><td style="background:linear-gradient(135deg,#FF5C1A,#F43F5E);padding:20px 26px;">
      <span style="font-size:18px;font-weight:800;color:#fff;">🐾 ${escapeHtml(storeName)} · Yêu cầu tư vấn mới</span>
    </td></tr>
    <tr><td style="padding:24px 26px;">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="border-top:1px solid #E7E5E4;border-bottom:1px solid #E7E5E4;">${rows}</table>
      <p style="margin:16px 0 6px;font-size:13px;color:#78716C;">Lời nhắn:</p>
      <p style="margin:0;padding:14px;background:#FAFAF9;border-radius:10px;font-size:14px;line-height:1.6;color:#1C1917;white-space:pre-wrap;">${escapeHtml(contact.message)}</p>
    </td></tr>
    <tr><td style="padding:16px 26px;border-top:1px solid #E7E5E4;background:#FAFAF9;">
      <p style="margin:0;font-size:12px;color:#78716C;">Xem và xử lý trong trang quản trị PawCare.</p>
    </td></tr>
  </table>
</body></html>`,
    // Tra loi vao mail nay se di thang toi khach neu co email
    replyTo: contact.email || undefined,
    to: storeEmail,
  }
}

// ---------------------------------------------------------------------------
// Contact
// ---------------------------------------------------------------------------
export async function createContactRequest(payload, meta = {}) {
  const created = await ContactRequest.create({
    name: payload.name,
    phone: payload.phone,
    email: payload.email || '',
    message: payload.message,
    status: 'new',
    source: meta.source || 'website',
  })

  const contact = serializeContact(created)

  // Gui mail bao cho cua hang - fire and forget, khong lam hong request
  void notifyStore(contact)

  return contact
}

async function notifyStore(contact) {
  try {
    const settings = await getSettings()
    const storeEmail = settings?.email
    if (!storeEmail) return

    const mail = buildContactNotificationMail({
      contact,
      storeName: settings.storeName || 'PawCare',
      storeEmail,
    })

    await sendMail({
      to: mail.to,
      subject: mail.subject,
      html: mail.html,
      replyTo: mail.replyTo,
    })
  } catch (error) {
    console.error('[mail] Không gửi được mail thông báo liên hệ:', error.message)
  }
}

export async function listContactRequests({ status, search, page = 1, pageSize = 10 } = {}) {
  const match = {}
  if (status && status !== 'all') match.status = status
  if (search) {
    const rx = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    match.$or = [{ name: rx }, { phone: rx }, { email: rx }]
  }

  const p = Math.max(1, Number(page) || 1)
  const size = Math.max(1, Number(pageSize) || 10)

  const [items, total, newCount] = await Promise.all([
    ContactRequest.find(match).sort({ createdAt: -1 }).skip((p - 1) * size).limit(size),
    ContactRequest.countDocuments(match),
    ContactRequest.countDocuments({ status: 'new' }),
  ])

  return {
    items: items.map(serializeContact),
    total,
    newCount,
    page: p,
    pageSize: size,
  }
}

export async function updateContactStatus(id, { status, note }) {
  const doc = await ContactRequest.findById(id)
  if (!doc) throw ApiError.notFound('Không tìm thấy yêu cầu tư vấn')

  doc.status = status
  if (note !== undefined) doc.note = note
  doc.handledAt = status === 'done' ? new Date() : null
  await doc.save()

  return serializeContact(doc)
}

export async function deleteContactRequest(id) {
  const doc = await ContactRequest.findByIdAndDelete(id)
  if (!doc) throw ApiError.notFound('Không tìm thấy yêu cầu tư vấn')
  return { message: 'Đã xóa yêu cầu tư vấn' }
}

// ---------------------------------------------------------------------------
// Newsletter
// ---------------------------------------------------------------------------
export async function subscribeNewsletter({ email }) {
  const normalized = String(email).trim().toLowerCase()
  const existing = await NewsletterSubscriber.findOne({ email: normalized })

  if (existing) {
    // Dang ky lai sau khi da huy -> kich hoat lai, khong bao loi
    if (existing.status === 'unsubscribed') {
      existing.status = 'active'
      existing.unsubscribedAt = null
      await existing.save()
      return { ...serializeSubscriber(existing), reactivated: true }
    }
    // Da dang ky roi -> tra ve idempotent, khong lam kho chiu nguoi dung
    return { ...serializeSubscriber(existing), alreadySubscribed: true }
  }

  const created = await NewsletterSubscriber.create({ email: normalized })
  return serializeSubscriber(created)
}

export async function listSubscribers({ status, search, page = 1, pageSize = 20 } = {}) {
  const match = {}
  if (status && status !== 'all') match.status = status
  if (search) {
    const rx = new RegExp(String(search).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
    match.email = rx
  }

  const p = Math.max(1, Number(page) || 1)
  const size = Math.max(1, Number(pageSize) || 20)

  const [items, total, activeCount] = await Promise.all([
    NewsletterSubscriber.find(match).sort({ createdAt: -1 }).skip((p - 1) * size).limit(size),
    NewsletterSubscriber.countDocuments(match),
    NewsletterSubscriber.countDocuments({ status: 'active' }),
  ])

  return {
    items: items.map(serializeSubscriber),
    total,
    activeCount,
    page: p,
    pageSize: size,
  }
}

export async function unsubscribeNewsletter(id) {
  const doc = await NewsletterSubscriber.findById(id)
  if (!doc) throw ApiError.notFound('Không tìm thấy email đăng ký')

  doc.status = 'unsubscribed'
  doc.unsubscribedAt = new Date()
  await doc.save()

  return serializeSubscriber(doc)
}

export { serializeContact, serializeSubscriber }
