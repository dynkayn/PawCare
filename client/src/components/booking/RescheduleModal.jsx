import { useState } from 'react'
import toast from 'react-hot-toast'
import Modal from '../ui/Modal'
import Button from '../ui/Button'
import { useAvailability } from '../../hooks/useAvailability'
import { rescheduleAppointment } from '../../api/appointments.api'
import { dayjs } from '../../utils/format'

function dateOf(appointment) {
  if (!appointment) return ''
  return dayjs(appointment.startTime).tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD')
}

export default function RescheduleModal({ appointment, onClose, onDone }) {
  const [date, setDate] = useState(() => dateOf(appointment))
  const [time, setTime] = useState('')
  const [saving, setSaving] = useState(false)

  // Mo modal cho lich khac thi dat lai ngay theo lich do
  const [current, setCurrent] = useState(appointment)
  if (current !== appointment) {
    setCurrent(appointment)
    if (appointment) {
      setDate(dateOf(appointment))
      setTime('')
    }
  }

  const { slots, loading } = useAvailability(date, appointment?.serviceId)

  async function handleSubmit() {
    if (!date || !time) {
      toast.error('Vui lòng chọn ngày và giờ mới')
      return
    }
    setSaving(true)
    try {
      await rescheduleAppointment(appointment.id, { startTime: `${date}T${time}:00` })
      toast.success('Đổi lịch thành công')
      onDone?.()
      onClose()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  const today = dayjs().tz('Asia/Ho_Chi_Minh').format('YYYY-MM-DD')

  return (
    <Modal
      open={Boolean(appointment)}
      onClose={onClose}
      title="Đổi lịch hẹn"
      footer={
        <>
          <Button variant="outline" onClick={onClose} disabled={saving}>
            Hủy
          </Button>
          <Button onClick={handleSubmit} loading={saving} disabled={!time}>
            Xác nhận đổi lịch
          </Button>
        </>
      }
    >
      <div className="space-y-5">
        <div>
          <label className="label-base" htmlFor="reschedule-date">
            Ngày mới
          </label>
          <input
            id="reschedule-date"
            type="date"
            value={date}
            min={today}
            onChange={(e) => {
              setDate(e.target.value)
              setTime('')
            }}
            className="input-base"
          />
        </div>

        <div>
          <p className="label-base">Khung giờ còn trống</p>
          {loading ? (
            <div className="grid grid-cols-4 gap-2">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="h-9 animate-pulse rounded-lg bg-ink-200" />
              ))}
            </div>
          ) : slots.filter((s) => s.available).length === 0 ? (
            <p className="rounded-lg bg-amber-50 px-3 py-4 text-center text-sm text-amber-700">
              Ngày này đã hết chỗ, vui lòng chọn ngày khác.
            </p>
          ) : (
            <div className="grid grid-cols-4 gap-2 sm:grid-cols-5">
              {slots
                .filter((s) => s.available)
                .map((slot) => (
                  <button
                    key={slot.time}
                    type="button"
                    onClick={() => setTime(slot.time)}
                    className={`rounded-lg border px-2 py-2 text-sm font-medium transition ${
                      time === slot.time
                        ? 'border-brand-500 bg-brand-500 text-white'
                        : 'border-ink-200 bg-white text-ink-700 hover:border-brand-400'
                    }`}
                  >
                    {slot.time}
                  </button>
                ))}
            </div>
          )}
        </div>
      </div>
    </Modal>
  )
}