import { useMemo, useState } from 'react'
import { CalendarDays, Clock, ChevronLeft, ChevronRight } from 'lucide-react'
import { dayjs } from '../../utils/format'
import { useAvailability, useAvailabilityDays } from '../../hooks/useAvailability'

const WEEKDAYS = ['CN', 'T2', 'T3', 'T4', 'T5', 'T6', 'T7']
const DAYS_PER_PAGE = 10

function buildCalendarDays() {
  const days = []
  const today = dayjs().tz('Asia/Ho_Chi_Minh').startOf('day')
  for (let i = 0; i < 30; i += 1) {
    const date = today.add(i, 'day')
    days.push({
      value: date.format('YYYY-MM-DD'),
      day: date.format('DD'),
      weekday: date.format('DD/MM'),
      label: WEEKDAYS[date.day()],
      isToday: i === 0,
      isPast: false,
    })
  }
  return days
}

const DAY_STATUS = {
  open: { label: 'Còn chỗ', className: 'text-emerald-700' },
  few: { label: 'Sắp kín', className: 'text-amber-700' },
  full: { label: 'Hết chỗ', className: 'text-ink-500' },
}

// `overview`: noi goi da tai tong quan cac ngay thi dua vao de khong tai lai
export default function StepSchedule({ overview, ...props }) {
  return overview ? <ScheduleView overview={overview} {...props} /> : <ScheduleWithOverview {...props} />
}

function ScheduleWithOverview(props) {
  return <ScheduleView overview={useAvailabilityDays(props.serviceId)} {...props} />
}

function ScheduleView({
  title = 'Chọn ngày và giờ',
  intro = 'Chọn ngày bạn muốn đưa bé đến PawCare, sau đó chọn khung giờ còn trống.',
  date,
  onDateChange,
  time,
  onTimeChange,
  serviceId,
  overview,
}) {
  const days = useMemo(() => buildCalendarDays(), [])
  // Mo san trang chua ngay da chon (khi quay lai tu buoc sau)
  const [dayPage, setDayPage] = useState(() =>
    Math.max(0, Math.floor(days.findIndex((d) => d.value === date) / DAYS_PER_PAGE))
  )
  const infoOf = (value) => overview.days.find((d) => d.date === value)
  const lastDayPage = Math.ceil(days.length / DAYS_PER_PAGE) - 1
  const { slots, loading, error, reload } = useAvailability(date, serviceId)

  const availableCount = slots.filter((s) => s.available).length
  const isToday = date === days[0]?.value

  return (
    <div>
      <h2 className="text-lg font-bold text-ink-900">{title}</h2>
      <p className="mt-1 text-sm text-ink-600">
        {intro}
      </p>

      <div className="mt-6">
        <div className="flex items-center justify-between">
          <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-800">
            <CalendarDays className="h-4 w-4 text-brand-600" aria-hidden="true" />
            Chọn ngày
          </h3>
          <div className="flex gap-1">
            <button
              type="button"
              onClick={() => setDayPage((v) => v - 1)}
              disabled={dayPage === 0}
              aria-label="Các ngày trước"
              className="rounded-lg p-1.5 text-ink-500 transition hover:bg-ink-100 disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" aria-hidden="true" />
            </button>
            <button
              type="button"
              onClick={() => setDayPage((v) => v + 1)}
              disabled={dayPage >= lastDayPage}
              aria-label="Các ngày sau"
              className="rounded-lg p-1.5 text-ink-500 transition hover:bg-ink-100 disabled:opacity-40"
            >
              <ChevronRight className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>
        </div>

        <div className="mt-3 grid grid-cols-5 gap-2 lg:grid-cols-10">
          {days.slice(dayPage * DAYS_PER_PAGE, (dayPage + 1) * DAYS_PER_PAGE).map((day) => {
            const isSelected = date === day.value
            const status = infoOf(day.value)?.status
            const statusId = `trang-thai-${day.value}`
            return (
              <button
                key={day.value}
                type="button"
                onClick={() => onDateChange(day.value)}
                aria-label={`Ngày ${day.weekday}`}
                aria-describedby={status ? statusId : undefined}
                aria-pressed={isSelected}
                className={`rounded-xl border px-1 py-2.5 text-center transition ${
                  isSelected
                    ? 'border-brand-500 bg-brand-500 text-white'
                    : status === 'full'
                      ? 'border-ink-100 bg-ink-100 text-ink-500 hover:border-ink-300'
                      : 'border-ink-200 bg-white text-ink-700 hover:border-brand-300'
                }`}
              >
                <span className="block text-[11px] uppercase opacity-70">{day.label}</span>
                <span className="block text-sm font-bold">{day.weekday}</span>
                {/* Giu cho san de luoi ngay khong nhay khi tai xong */}
                <span
                  id={statusId}
                  className={`mt-0.5 block min-h-4 text-[11px] font-semibold ${
                    isSelected ? 'text-white' : DAY_STATUS[status]?.className || ''
                  }`}
                >
                  {DAY_STATUS[status]?.label}
                </span>
              </button>
            )
          })}
        </div>
      </div>

      <div className="mt-8">
        <h3 className="flex items-center gap-2 text-sm font-semibold text-ink-800">
          <Clock className="h-4 w-4 text-brand-600" aria-hidden="true" />
          Chọn khung giờ
          {date && (
            <span className="font-normal text-ink-500">
              ({new Date(`${date}T00:00:00`).toLocaleDateString('vi-VN')}
              {!loading && !error && availableCount > 0 ? `, còn ${availableCount} giờ trống` : ''})
            </span>
          )}
        </h3>

        {!date ? (
          <p className="mt-4 rounded-lg bg-ink-100 px-4 py-6 text-center text-sm text-ink-500">
            Vui lòng chọn ngày trước để xem các khung giờ còn trống.
          </p>
        ) : loading ? (
          <div className="mt-4 grid grid-cols-3 gap-2 sm:grid-cols-5 md:grid-cols-6">
            {[...Array(12)].map((_, i) => (
              <div key={i} className="h-10 animate-pulse rounded-lg bg-ink-200" />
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
                      ? 'border-brand-500 bg-brand-500 text-white'
                      : slot.available
                        ? 'border-ink-200 bg-white text-ink-700 hover:border-brand-400 hover:text-brand-600'
                        : 'cursor-not-allowed border-ink-100 bg-ink-100 text-ink-500 line-through'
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