import { Helmet } from 'react-helmet-async'
import { useState } from 'react'
import toast from 'react-hot-toast'
import { MapPin, Phone, Mail, Clock, Send } from 'lucide-react'
import SectionTitle from '../../components/common/SectionTitle'
import Button from '../../components/ui/Button'
import Input from '../../components/ui/Input'
import Textarea from '../../components/ui/Textarea'
import { createContactRequest } from '../../api/contact.api'
import { parseContactForm } from '../../utils/validators'
import { useSettings } from '../../context/SettingsContext'

const MAP_SRC =
  'https://www.google.com/maps?q=Nguyen+Van+Linh+District+5+Ho+Chi+Minh&output=embed'

export default function ContactPage() {
  const { settings } = useSettings()
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
  const [sending, setSending] = useState(false)

  function handleChange(event) {
    const { name, value } = event.target
    setForm((prev) => ({ ...prev, [name]: value }))
  }

  async function handleSubmit(event) {
    event.preventDefault()
    const { error, data } = parseContactForm(form)
    if (error) {
      toast.error(error)
      return
    }
    setSending(true)
    try {
      await createContactRequest(data)
      setForm({ name: '', phone: '', message: '' })
      toast.success('Cảm ơn bạn! Chúng tôi sẽ liên hệ lại sớm nhất.')
    } catch (err) {
      toast.error(err.message || 'Không gửi được, vui lòng thử lại.')
    } finally {
      setSending(false)
    }
  }

  const info = [
    { icon: MapPin, label: 'Địa chỉ', value: settings.address },
    { icon: Phone, label: 'Hotline', value: settings.phone },
    { icon: Mail, label: 'Email', value: settings.email },
    { icon: Clock, label: 'Giờ mở cửa', value: `${settings.openTime} - ${settings.closeTime}` },
  ]

  return (
    <>
      <Helmet>
        <title>Liên hệ - PawCare</title>
        <meta
          name="description"
          content="Thông tin liên hệ, giờ mở cửa và bản đồ đường đi của PawCare."
        />
      </Helmet>

      <div className="border-b border-ink-200 bg-white">
        <div className="container-page py-8 md:py-12">
          <SectionTitle
            as="h1"
            title="Liên hệ với PawCare"
            subtitle="Chúng tôi luôn sẵn sàng hỗ trợ bạn và bé cưng"
          />
        </div>
      </div>

      <div className="container-page py-10 md:py-14">
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="space-y-4">
            {info.map((item) => {
              const Icon = item.icon
              return (
                <div key={item.label} className="card flex items-start gap-4 p-5">
                  <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-sm font-semibold text-ink-900">{item.label}</h2>
                    <p className="mt-0.5 text-sm text-ink-600">{item.value}</p>
                  </div>
                </div>
              )
            })}
            <div className="overflow-hidden rounded-xl border border-ink-200">
              <iframe
                src={MAP_SRC}
                title="Bản đồ vị trí PawCare"
                className="h-64 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
          </div>

          <form onSubmit={handleSubmit} className="card h-fit p-5 md:p-6">
            <h2 className="text-lg font-bold text-ink-900">Gửi tin nhắn cho chúng tôi</h2>
            <div className="mt-5 space-y-4">
              <Input
                label="Họ và tên"
                name="name"
                value={form.name}
                onChange={handleChange}
                placeholder="Nguyễn Văn A"
                required
              />
              <Input
                label="Số điện thoại"
                name="phone"
                type="tel"
                value={form.phone}
                onChange={handleChange}
                placeholder="0909 123 456"
                required
              />
              <Textarea
                label="Lời nhắn"
                name="message"
                value={form.message}
                onChange={handleChange}
                placeholder="Bé nhà tôi cần tư vấn dịch vụ..."
                required
              />
              <Button type="submit" loading={sending} className="w-full">
                <Send className="h-4 w-4" aria-hidden="true" />
                Gửi tin nhắn
              </Button>
            </div>
          </form>
        </div>
      </div>
    </>
  )
}