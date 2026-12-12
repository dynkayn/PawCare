import { useState } from 'react'
import toast from 'react-hot-toast'
import { MapPin, Phone, Send } from 'lucide-react'
import SectionHeading from '../ui/SectionHeading'
import { useSettings } from '../../context/SettingsContext'
import { useHomeContent } from '../../context/HomeContentContext'
import { createContactRequest } from '../../api/contact.api'

const MAP_SRC =
  'https://www.google.com/maps?q=Nguyen+Van+Linh+District+5+Ho+Chi+Minh&output=embed'

export default function QuickContact() {
  const { settings } = useSettings()
  const { content } = useHomeContent()
  const [form, setForm] = useState({ name: '', phone: '', email: '', message: '' })
  const [sending, setSending] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    if (!form.name || !form.phone || !form.message) {
      toast.error('Vui lòng điền đầy đủ thông tin')
      return
    }
    setSending(true)
    try {
      await createContactRequest({
        name: form.name.trim(),
        phone: form.phone.trim(),
        email: form.email?.trim() || '',
        message: form.message.trim(),
      })
      setForm({ name: '', phone: '', email: '', message: '' })
      toast.success('Cảm ơn bạn! Chúng tôi sẽ liên hệ lại sớm nhất.')
    } catch (error) {
      toast.error(error.message || 'Không gửi được yêu cầu, vui lòng thử lại.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="relative overflow-hidden bg-ink-950 py-16 md:py-20">
      <div className="mesh-bg-strong pointer-events-none absolute inset-0 opacity-70" aria-hidden="true" />
      <div className="blob left-1/4 top-0 h-72 w-72 animate-float bg-lilac-500/25" aria-hidden="true" />

      <div className="container-page relative">
        <SectionHeading
          eyebrow="Liên hệ"
          title={content.contactTitle || 'Liên hệ nhanh'}
          subtitle={content.contactSubtitle}
          align="center"
          tone="brand"
          className="[&_h2]:text-white [&_p]:text-white/70"
        />

        <div className="grid gap-6 lg:grid-cols-[1fr_420px]">
          <form
            onSubmit={handleSubmit}
            className="rounded-4xl border border-white/15 bg-white/10 p-6 backdrop-blur-xl md:p-8"
          >
            <div className="space-y-4">
              <div>
                <label
                  htmlFor="quick-name"
                  className="mb-1.5 block text-sm font-medium text-white/85"
                >
                  Họ và tên
                </label>
                <input
                  id="quick-name"
                  name="name"
                  value={form.name}
                  onChange={handleChange}
                  placeholder="Nguyễn Văn A"
                  required
                  className="h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-sm text-white
                    placeholder:text-white/40 transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/25"
                />
              </div>
              <div>
                <label
                  htmlFor="quick-phone"
                  className="mb-1.5 block text-sm font-medium text-white/85"
                >
                  Số điện thoại
                </label>
                <input
                  id="quick-phone"
                  name="phone"
                  type="tel"
                  value={form.phone}
                  onChange={handleChange}
                  placeholder="0909 123 456"
                  required
                  className="h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-sm text-white
                    placeholder:text-white/40 transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/25"
                />
              </div>
              <div>
                <label
                  htmlFor="quick-email"
                  className="mb-1.5 block text-sm font-medium text-white/85"
                >
                  Email <span className="font-normal text-white/45">(không bắt buộc)</span>
                </label>
                <input
                  id="quick-email"
                  name="email"
                  type="email"
                  value={form.email}
                  onChange={handleChange}
                  placeholder="email@example.com"
                  className="h-11 w-full rounded-xl border border-white/20 bg-white/10 px-3.5 text-sm text-white
                    placeholder:text-white/40 transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/25"
                />
              </div>
              <div>
                <label
                  htmlFor="quick-message"
                  className="mb-1.5 block text-sm font-medium text-white/85"
                >
                  Lời nhắn
                </label>
                <textarea
                  id="quick-message"
                  name="message"
                  rows={3}
                  value={form.message}
                  onChange={handleChange}
                  placeholder="Bé nhà tôi cần tư vấn dịch vụ..."
                  required
                  className="w-full rounded-xl border border-white/20 bg-white/10 px-3.5 py-2.5 text-sm text-white
                    placeholder:text-white/40 transition focus:border-white/40 focus:outline-none focus:ring-2 focus:ring-white/25"
                />
              </div>
              <button
                type="submit"
                disabled={sending}
                className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-white px-6 text-sm font-bold text-brand-600
                  transition-all duration-300 hover:bg-brand-50 hover:shadow-glow active:scale-[0.98] disabled:opacity-60 sm:w-auto"
              >
                {sending ? (
                  <span
                    className="h-4 w-4 animate-spin rounded-full border-2 border-brand-600 border-t-transparent"
                    aria-hidden="true"
                  />
                ) : (
                  <Send className="h-4 w-4" aria-hidden="true" />
                )}
                Gửi yêu cầu
              </button>
            </div>
          </form>

          <div className="space-y-4">
            <div className="overflow-hidden rounded-3xl border border-white/15 bg-white/5">
              <iframe
                src={MAP_SRC}
                title="Bản đồ vị trí PawCare"
                className="h-64 w-full border-0 opacity-90"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="space-y-3 rounded-3xl border border-white/15 bg-white/5 p-5">
              <p className="flex items-start gap-2.5 text-sm text-white/80">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-brand-500/20 text-brand-400">
                  <MapPin className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                {settings.address}
              </p>
              <p className="flex items-start gap-2.5 text-sm text-white/80">
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-mint-500/20 text-mint-400">
                  <Phone className="h-3.5 w-3.5" aria-hidden="true" />
                </span>
                {settings.phone}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
