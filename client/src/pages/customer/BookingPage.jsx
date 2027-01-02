import { useEffect, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { useNavigate, useSearchParams } from 'react-router-dom'
import toast from 'react-hot-toast'
import { ArrowLeft, ArrowRight, CalendarCheck } from 'lucide-react'
import BookingSteps from '../../components/booking/BookingSteps'
import StepService from '../../components/booking/StepService'
import StepPet from '../../components/booking/StepPet'
import StepSchedule from '../../components/booking/StepSchedule'
import StepConfirm from '../../components/booking/StepConfirm'
import Button from '../../components/ui/Button'
import { getServices } from '../../api/services.api'
import { createAppointment } from '../../api/appointments.api'
import { dayjs } from '../../utils/format'
import { calcServicePrice } from '../../utils/pricing'
import { ROUTES } from '../../utils/constants'

// Ngay gio chon san tu trang dich vu hoac chatbot
function slotFromUrl(params) {
  const date = params.get('date') || ''
  const time = params.get('time') || ''
  const ok = /^\d{4}-\d{2}-\d{2}$/.test(date) && dayjs(date).isValid() && /^([01]\d|2[0-3]):[0-5]\d$/.test(time)
  return ok ? { date, time } : { date: '', time: '' }
}

const STEP_KEYS = ['service', 'pet', 'schedule', 'confirm']

export default function BookingPage() {
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const [step, setStep] = useState(0)
  const [service, setService] = useState(null)
  const [pet, setPet] = useState(null)
  const [preset] = useState(() => slotFromUrl(params))
  const [date, setDate] = useState(preset.date)
  const [time, setTime] = useState(preset.time)
  const [note, setNote] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const serviceIdFromUrl = params.get('serviceId')

  useEffect(() => {
    if (!serviceIdFromUrl) return
    getServices({ pageSize: 50 })
      .then((data) => {
        const found = data.items?.find((s) => s.id === serviceIdFromUrl)
        if (!found) return
        setService(found)
        // Khach da chon dich vu o trang truoc nen vao thang buoc chon thu cung
        setStep((s) => Math.max(s, 1))
      })
      .catch(() => {})
  }, [serviceIdFromUrl])

  const price = useMemo(() => calcServicePrice(service, pet), [service, pet])

  function canGoNext() {
    if (step === 0) return Boolean(service)
    if (step === 1) return Boolean(pet)
    if (step === 2) return Boolean(date && time)
    return true
  }

  function handleNext() {
    if (!canGoNext()) {
      toast.error('Vui lòng hoàn tất thông tin ở bước này')
      return
    }
    setStep((s) => Math.min(s + 1, STEP_KEYS.length - 1))
  }

  function handleBack() {
    setStep((s) => Math.max(s - 1, 0))
  }

  async function handleConfirm() {
    setSubmitting(true)
    try {
      await createAppointment({
        serviceId: service.id,
        petId: pet.id,
        startTime: `${date}T${time}:00`,
        note,
      })
      toast.success('Đặt lịch thành công! PawCare sẽ liên hệ xác nhận lại.')
      navigate(ROUTES.appointments)
    } catch (error) {
      toast.error(error.message)
      // Gio vua bi dat mat hoac khong con hop le: ve buoc chon gio, tai lai gio trong
      if (error.code === 409 || error.code === 400) {
        setTime('')
        setStep(2)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <>
      <Helmet>
        <title>Đặt lịch chăm sóc - PawCare</title>
      </Helmet>

      <div className="container-page py-8 md:py-12">
        <div className="flex items-center gap-2">
          <CalendarCheck className="h-6 w-6 text-brand-600" aria-hidden="true" />
          <h1 className="text-2xl font-extrabold text-ink-900 md:text-3xl">Đặt lịch</h1>
        </div>
        <p className="mt-1.5 text-sm text-ink-600">
          Điền thông tin theo từng bước, dữ liệu được giữ lại khi bạn quay lại bước trước.
        </p>

        <div className="card mt-6 p-4 md:p-6">
          <BookingSteps current={STEP_KEYS[step]} />

          {step < 2 && date && time && (
            <p className="mt-5 rounded-lg bg-brand-50 px-4 py-2.5 text-sm text-ink-800">
              Giờ đã chọn: <strong>{time} ngày {dayjs(date).format('DD/MM/YYYY')}</strong>. Bạn có thể đổi ở bước 3.
            </p>
          )}

          <div className="mt-7">
            {step === 0 && (
              <StepService
                selectedId={service?.id}
                onSelect={(s) => {
                  // Dich vu khac co thoi luong khac nen gio da chon co the khong con hop le
                  if (s.id !== (service?.id || serviceIdFromUrl)) setTime('')
                  setService(s)
                  setStep(1)
                }}
              />
            )}
            {step === 1 && (
              <StepPet
                selectedId={pet?.id}
                onSelect={(p) => {
                  setPet(p)
                  // Da chon san gio thi sang thang buoc xac nhan
                  setStep(date && time ? 3 : 2)
                }}
                service={service}
              />
            )}
            {step === 2 && (
              <StepSchedule
                date={date}
                onDateChange={(d) => {
                  setDate(d)
                  setTime('')
                }}
                time={time}
                onTimeChange={setTime}
                serviceId={service?.id}
              />
            )}
            {step === 3 && (
              <StepConfirm
                service={service}
                pet={pet}
                date={date}
                time={time}
                note={note}
                onNoteChange={setNote}
                price={price}
              />
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-ink-200 pt-5">
            <Button variant="outline" onClick={handleBack} disabled={step === 0 || submitting}>
              <ArrowLeft className="h-4 w-4" aria-hidden="true" />
              Quay lại
            </Button>

            {step < STEP_KEYS.length - 1 ? (
              <Button onClick={handleNext} disabled={!canGoNext()}>
                Tiếp tục
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Button>
            ) : (
              <Button onClick={handleConfirm} loading={submitting}>
                Xác nhận đặt lịch
              </Button>
            )}
          </div>
        </div>
      </div>
    </>
  )
}