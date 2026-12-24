import { useState } from 'react'
import toast from 'react-hot-toast'
import { Cat, Dog, PawPrint } from 'lucide-react'
import { createContactRequest } from '../../api/contact.api'
import { PawHeading } from './PawHeading'

const EMPTY = { name: '', phone: '', message: '' }
const inputClass =
  'h-11 w-full rounded-full border border-sand-400 bg-white px-4 text-sm text-ink-800 placeholder:text-ink-400 focus:border-forest-500 focus:outline-none focus:ring-2 focus:ring-forest-100'

// Form "Dang ky dich vu": gui thanh yeu cau lien he, admin xem o muc Lien he va goi lai
export default function RegisterService() {
  const [form, setForm] = useState(EMPTY)
  const [sending, setSending] = useState(false)

  function update(e) {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    const phone = form.phone.replace(/[\s.-]/g, '')
    if (!form.name.trim() || !phone || form.message.trim().length < 5) {
      toast.error('Vui lòng nhập họ tên, số điện thoại và nội dung (ít nhất 5 ký tự)')
      return
    }
    if (!/^(0|\+84)\d{9,10}$/.test(phone)) {
      toast.error('Số điện thoại không hợp lệ')
      return
    }
    setSending(true)
    try {
      await createContactRequest({
        name: form.name.trim(),
        phone,
        email: '',
        message: `[Đăng ký dịch vụ] ${form.message.trim()}`,
      })
      setForm(EMPTY)
      toast.success('Đã gửi! PawCare sẽ gọi lại cho bạn sớm nhất.')
    } catch (error) {
      toast.error(error.message || 'Không gửi được, vui lòng thử lại.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cream-100 via-[#C7D6EE] to-[#6F92D8] py-16 md:py-24">
      {/* Trang tri */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <div className="absolute left-[3%] top-[22%] hidden h-[62%] w-[32%] -skew-y-3 rounded-sm bg-forest-700 lg:flex lg:items-center lg:justify-center">
          <Cat className="h-40 w-40 text-white/90" strokeWidth={1.2} />
        </div>
        <div className="absolute right-[3%] top-[14%] hidden h-[62%] w-[32%] skew-y-3 rounded-sm bg-forest-700 lg:flex lg:items-center lg:justify-center">
          <Dog className="h-40 w-40 text-white/90" strokeWidth={1.2} />
        </div>
        <PawPrint className="absolute left-[40%] top-8 h-10 w-10 fill-aqua-500 text-aqua-500" />
        <PawPrint className="absolute bottom-6 left-[15%] h-12 w-12 rotate-12 fill-aqua-500 text-aqua-500" />
        <PawPrint className="absolute bottom-8 right-[38%] h-9 w-9 -rotate-12 fill-aqua-500 text-aqua-500" />
      </div>

      <div className="container-page relative">
        <div className="mx-auto max-w-xl -skew-x-6 bg-white px-8 py-10 shadow-lift outline-dashed outline-2 -outline-offset-[14px] outline-sand-400 md:px-16">
          <form onSubmit={handleSubmit} noValidate className="skew-x-6">
            <PawHeading title="Đăng ký dịch vụ" className="!mb-6 [&_h2]:text-3xl" />
            <div className="grid gap-3 sm:grid-cols-2">
              <label className="sr-only" htmlFor="reg-name">Họ tên</label>
              <input id="reg-name" name="name" value={form.name} onChange={update} placeholder="Họ tên" className={inputClass} />
              <label className="sr-only" htmlFor="reg-phone">Số điện thoại</label>
              <input id="reg-phone" name="phone" type="tel" value={form.phone} onChange={update} placeholder="Số điện thoại" className={inputClass} />
            </div>
            <label className="sr-only" htmlFor="reg-message">Nội dung</label>
            <textarea
              id="reg-message"
              name="message"
              rows={3}
              maxLength={900}
              value={form.message}
              onChange={update}
              placeholder="Nội dung (dịch vụ cần đặt, ngày giờ mong muốn, thông tin bé...)"
              className={`${inputClass} mt-3 h-auto rounded-2xl py-3`}
            />
            <button
              type="submit"
              disabled={sending}
              className="mt-4 h-11 w-full rounded-full bg-sand-300 text-sm font-bold text-forest-800 transition hover:bg-forest-700 hover:text-white disabled:opacity-60"
            >
              {sending ? 'Đang gửi...' : 'Gửi'}
            </button>
          </form>
        </div>
      </div>
    </section>
  )
}
