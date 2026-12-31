// Lich con trong o trang dich vu -> bam gio -> trang dat lich da chon san
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { HelmetProvider } from 'react-helmet-async'
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom'
import { beforeEach, expect, it, vi } from 'vitest'
import { createAppointment, getAvailability, getAvailabilityDays } from '../../api/appointments.api'
import BookingPage from '../../pages/customer/BookingPage'
import { dayjs } from '../../utils/format'
import ServiceAvailability from './ServiceAvailability'

const service = { id: 'srv-1', name: 'Tắm sấy', type: 'grooming', duration: 90, priceTiers: [{ minKg: 0, maxKg: null, price: 100000 }] }
const pet = { id: 'pet-1', name: 'Milo', weight: 5, species: 'dog' }
vi.mock('../../api/appointments.api', () => ({ getAvailability: vi.fn(), getAvailabilityDays: vi.fn(), createAppointment: vi.fn() }))
vi.mock('../../api/services.api', () => ({ getServices: async () => ({ items: [service] }) }))
vi.mock('../booking/StepPet', () => ({ default: ({ onSelect }) => <button onClick={() => onSelect(pet)}>Milo</button> }))
vi.mock('../booking/StepConfirm', () => ({ default: ({ date, time }) => <p>Xem lại {date} {time}</p> }))

const day = (i) => dayjs().tz('Asia/Ho_Chi_Minh').add(i, 'day').format('YYYY-MM-DD')
const Where = () => <p data-testid="url">{useLocation().pathname + useLocation().search}</p>

beforeEach(() => {
  getAvailabilityDays.mockResolvedValue([
    { date: day(0), status: 'full' },
    { date: day(1), status: 'few' },
  ])
  getAvailability.mockResolvedValue([
    { time: '08:00', available: false },
    { time: '09:00', available: true },
  ])
})

it('mo san ngay gan nhat con cho, bam gio thi sang trang dat lich', async () => {
  render(
    <MemoryRouter initialEntries={['/dich-vu/srv-1']}>
      <Routes>
        <Route path="/dich-vu/:id" element={<ServiceAvailability service={service} />} />
        <Route path="*" element={<Where />} />
      </Routes>
    </MemoryRouter>
  )
  const nine = await screen.findByRole('button', { name: '09:00' })
  expect(getAvailability).toHaveBeenLastCalledWith(day(1), 'srv-1')
  expect(screen.getByRole('button', { name: '08:00' })).toBeDisabled()
  await userEvent.click(nine)
  expect(screen.getByTestId('url')).toHaveTextContent(`/dat-lich?serviceId=srv-1&date=${day(1)}&time=09%3A00`)
})

it('trang dat lich nhan gio chon san; gio bi dat mat thi quay ve chon gio', async () => {
  const user = userEvent.setup()
  createAppointment.mockRejectedValue(Object.assign(new Error('Khung giờ này đã kín'), { code: 409 }))
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[`/dat-lich?serviceId=srv-1&date=${day(1)}&time=09:00`]}>
        <BookingPage />
      </MemoryRouter>
    </HelmetProvider>
  )
  await user.click(await screen.findByRole('button', { name: 'Milo' }))
  expect(screen.getByText(`Xem lại ${day(1)} 09:00`)).toBeInTheDocument()
  await user.click(screen.getByRole('button', { name: 'Xác nhận đặt lịch' }))
  await waitFor(() => expect(screen.getByText('Chọn ngày và giờ')).toBeInTheDocument())
  expect(screen.getByRole('button', { name: /Tiếp tục/ })).toBeDisabled()
})
