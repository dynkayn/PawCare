import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import StepSchedule from '../booking/StepSchedule'
import { useAvailabilityDays } from '../../hooks/useAvailability'
import { ROUTES } from '../../utils/constants'

// Khoi "Lich con trong" o trang dich vu: xem duoc khi chua dang nhap, bam gio thi sang trang dat lich
export default function ServiceAvailability({ service }) {
  const navigate = useNavigate()
  const [picked, setPicked] = useState('')
  const overview = useAvailabilityDays(service.id)
  // Chua chon thi mo san ngay gan nhat con cho
  const date = picked || overview.days.find((d) => d.status !== 'full')?.date || ''

  return (
    <section id="lich-trong" className="mt-16 scroll-mt-28 rounded-3xl border-2 border-forest-700 bg-white p-5 md:p-8">
      <StepSchedule
        title="Lịch còn trống"
        intro="Chọn ngày để xem giờ còn chỗ, bấm vào một giờ để đặt lịch."
        date={date}
        onDateChange={setPicked}
        time=""
        onTimeChange={(time) => {
          const query = new URLSearchParams({ serviceId: service.id, date, time })
          navigate(`${ROUTES.booking}?${query}`)
        }}
        serviceId={service.id}
        overview={overview}
      />
    </section>
  )
}
