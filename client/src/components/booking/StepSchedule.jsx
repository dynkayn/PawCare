import { useMemo, useState } from 'react'
import { CalendarDays, Clock, ChevronRight } from 'lucide-react'
import { dayjs } from '../../utils/format'
import { useAvailability } from '../../hooks/useAvailability'

function buildCalendarDays() {  const days = []
  const today = dayjs().tz('Asia/Ho_Chi_Minh').startOf('day')
  for (let i = 0; i < 30; i += 1) {
    const date = today.add(i, 'day')
    days.push({
      value: date.format('YYYY-MM-DD'),
      day: date.format('DD'),
      weekday: date.format('DD/MM'),
      label: date.format('dddd'),
      isToday: i === 0,
      isPast: false,
    })
  }
  return days
}

export default function StepSchedule({ date, onDateChange, time, onTimeChange, serviceId }) {
  const [monthOffset, setMonthOffset] = useState(0)
  const days = useMemo(() => buildCalendarDays(), [])
  const { slots, loading, error, reload } = useAvailability(date, serviceId)

  const availableCount = slots.filter((s) => s.available).length
  const isToday = date === days[0]?.value

  return (
    <div>
      <h2 className="text-lg font-bold text-neutral-900">Chọn ngày và giờ</h2>
      <p className="mt-1 text-sm text-neutral-600">
        Chọn ngày bạn muốn đưa bé đến PawCare, sau đó chọn khung giờ còn trống.
      </p>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
            <CalendarDays className="h-4 w-4 text-primary-600" aria-hidden="true" />
            Chọn ngày
          </h3>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setMonthOffset((v) => v + 1)}
              disabled={monthOffset >= 2}
              aria-label="Tuần sau"
              className="rounded-lg p-1.5 text-neutral-500 transition hover:bg-neutral-100 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-5 gap-2 sm:grid-cols-7 lg:grid-cols-10">
          {days.slice(monthOffset * 7, monthOffset * 7 + 30).map((day) => {
            const isSelected = date === day.value
            return (
              <button
                key={day.value}
                type="button"
                onClick={() => onDateChange(day.value)}
                aria-label={`Ngày ${day.weekday}`}
                className={`rounded-xl border px-1 py-2.5 text-center transition ${
                  isSelected
                    ? 'border-primary-500 bg-primary-500 text-white'
                    : 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-300'
                }`}
              >
                <span className="block text-[11px] uppercase opacity-70">{day.label.slice(0, 3)}</span>
                <span className="block text-sm font-bold">{day.day}</span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-8">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-neutral-800">
          <Clock className="h-4 w-4 text-primary-600" aria-hidden="true" />
          Chọn khung giờ
          {date && (
            <span className="font-normal text-neutral-500">
              ({new Date(`${date}T00:00:00`).toLocaleDateString('vi-VN')})
            </span>
          )}
        </h3>

        {!date ? (
          <p className="mt-4 rounded-lg bg-neutral-100 px-4 py-6 text-center text-sm text-neutral-500">
            Vui lòng chọn ngày trước để xem các khung giờ còn trống.
          </p>
        ) : loading ? (
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg bg-neutral-200" />
            ))}
          </div>
        ) : error ? (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-5 text-center text-sm text-red-600">
            Không tải được khung giờ.{' '}
            <button type="button" onClick={reload} className="font-semibold underline">
              Thử lại
            </button>
          </div>
        ) : slots.length === 0 || availableCount === 0 ? (
          <p className="mt-4 rounded-lg bg-amber-50 px-4 py-6 text-center text-sm text-amber-700">
            {isToday
              ? 'Hôm nay đã hết chỗ, vui lòng chọn ngày khác.'
              : 'Ngày này đã kín chỗ, vui lòng chọn ngày khác.'}
          </p>
        ) : (
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
            {slots.map((slot) => {
              const isSelected = time === slot.time
              return (
                <button
                  key={slot.time}
                  type="button"
                  onClick={() => onTimeChange(slot.time)}
                  disabled={!slot.available}
                  className={`rounded-lg border px-2 py-2.5 text-sm font-medium transition ${
                    isSelected
                      ? 'border-primary-500 bg-primary-500 text-white'
                      : slot.available
                        ? 'border-neutral-200 bg-white text-neutral-700 hover:border-primary-400 hover:text-primary-600'
                        : 'cursor-not-allowed border-neutral-100 bg-neutral-100 text-neutral-400 line-through'
                  }`}
                >
                  {slot.time}
                </button>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}