import { useState } from 'react'
import toast from 'react-hot-toast'
import { createContactRequest } from '../../api/contact.api'
import { parseContactForm } from '../../utils/validators'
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
    const { error, data } = parseContactForm(form)
    if (error) {
      toast.error(error)
      return
    }
    setSending(true)
    try {
      await createContactRequest({ ...data, message: `[Đăng ký dịch vụ] ${data.message}` })
      setForm(EMPTY)
      toast.success('Đã gửi! PawCare sẽ gọi lại cho bạn sớm nhất.')
    } catch (err) {
      toast.error(err.message || 'Không gửi được, vui lòng thử lại.')
    } finally {
      setSending(false)
    }
  }

  return (
    <section className="relative overflow-hidden bg-gradient-to-b from-cream-100 via-[#C7D6EE] to-[#6F92D8] py-16 md:py-24">
      {/* Trang tri: nen hinh ve va hai con meo hai ben */}
      <div className="pointer-events-none absolute inset-0" aria-hidden="true">
        <img src="/images/pawcare/trangchu/nen-dang-ky.webp" alt="" loading="lazy" className="absolute inset-0 hidden h-full w-full object-fill lg:block" />
        <img src="/images/pawcare/trangchu/meo-1.webp" alt="" loading="lazy" className="absolute bottom-[18%] left-[4%] hidden w-[clamp(150px,15vw,230px)] lg:block" />
        <img src="/images/pawcare/trangchu/meo-2.webp" alt="" loading="lazy" className="absolute bottom-[18%] right-[5%] hidden w-[clamp(130px,13vw,200px)] lg:block" />
      </div>

      <div className="container-page relative">
        <div className="mx-auto max-w-xl -skew-x-2 bg-white px-8 py-10 shadow-lift outline-dashed outline-2 -outline-offset-[14px] outline-sand-400 md:-skew-x-6 md:px-16">
          <form onSubmit={handleSubmit} noValidate className="skew-x-2 md:skew-x-6">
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
