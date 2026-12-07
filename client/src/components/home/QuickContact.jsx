import { useState } from 'react'
import toast from 'react-hot-toast'
import { MapPin, Phone, Send } from 'lucide-react'
import SectionTitle from '../common/SectionTitle'
import Button from '../ui/Button'
import Input from '../ui/Input'
import Textarea from '../ui/Textarea'
import { useSettings } from '../../context/SettingsContext'
import { useHomeContent } from '../../context/HomeContentContext'

const MAP_SRC =
  'https://www.google.com/maps?q=Nguyen+Van+Linh+District+5+Ho+Chi+Minh&output=embed'

export default function QuickContact() {
  const { settings } = useSettings()
  const { content } = useHomeContent()
  const [form, setForm] = useState({ name: '', phone: '', message: '' })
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
    await new Promise((resolve) => setTimeout(resolve, 600))
    setSending(false)
    setForm({ name: '', phone: '', message: '' })
    toast.success('Cảm ơn bạn! Chúng tôi sẽ liên hệ lại sớm nhất.')
  }

  return (
    <section className="bg-white py-12 md:py-16">
      <div className="container-page">
        <SectionTitle
          title={content.contactTitle || 'Liên hệ nhanh'}
          subtitle={content.contactSubtitle}
        />
        <div className="grid gap-6 lg:grid-cols-2">
          <form onSubmit={handleSubmit} className="card p-5 md:p-6">
            <div className="space-y-4">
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
              <Button type="submit" loading={sending} className="w-full sm:w-auto">
                <Send className="h-4 w-4" aria-hidden="true" />
                Gửi yêu cầu
              </Button>
            </div>
          </form>

          <div className="space-y-4">
            <div className="card overflow-hidden">
              <iframe
                src={MAP_SRC}
                title="Bản đồ vị trí PawCare"
                className="h-72 w-full border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
              />
            </div>
            <div className="card space-y-3 p-5">
              <p className="flex items-start gap-2 text-sm text-neutral-700">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                {settings.address}
              </p>
              <p className="flex items-start gap-2 text-sm text-neutral-700">
                <Phone className="mt-0.5 h-4 w-4 shrink-0 text-primary-600" aria-hidden="true" />
                {settings.phone}
              </p>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
