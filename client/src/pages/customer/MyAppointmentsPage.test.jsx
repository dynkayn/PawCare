import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import MyAppointmentsPage from './MyAppointmentsPage'
import { getMyAppointments } from '../../api/appointments.api'

vi.mock('../../api/appointments.api', () => ({
  getMyAppointments: vi.fn(),
  cancelAppointment: vi.fn(),
  rescheduleAppointment: vi.fn(),
  getAvailability: vi.fn().mockResolvedValue([]),
}))
vi.mock('../../api/services.api', () => ({
  getServices: vi.fn().mockResolvedValue({
    items: [{ id: 'srv-1', name: 'Tắm & Grooming', duration: 60 }],
    total: 1,
  }),
}))
vi.mock('../../api/pets.api', () => ({
  getMyPets: vi.fn().mockResolvedValue([{ id: 'pet-1', name: 'Milo' }]),
}))

const FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true }
const HOUR = 3600000
function apt(id, hoursFromNow, status = 'pending') {
  const start = new Date(Date.now() + hoursFromNow * HOUR)
  return {
    id,
    serviceId: 'srv-1',
    petId: 'pet-1',
    status,
    startTime: start.toISOString(),
    endTime: new Date(start.getTime() + HOUR).toISOString(),
    totalPrice: 150000,
    paymentStatus: 'unpaid',
    note: '',
  }
}

function renderPage() {
  return render(
    <HelmetProvider>
      <MemoryRouter future={FUTURE}>
        <MyAppointmentsPage />
      </MemoryRouter>
    </HelmetProvider>
  )
}

beforeEach(() => {
  getMyAppointments.mockReset()
})

describe('MyAppointmentsPage: nut Huy / Doi lich theo moc 2 gio', () => {
  it('con tren 2 gio thi bam duoc, duoi 2 gio thi bi khoa kem loi nhac', async () => {
    getMyAppointments.mockResolvedValue({
      items: [apt('apt-xa', 26), apt('apt-gan', 1)],
      total: 2,
      page: 1,
      pageSize: 100,
    })
    renderPage()

    const cancelButtons = await screen.findAllByRole('button', { name: 'Hủy lịch hẹn' })
    const rescheduleButtons = screen.getAllByRole('button', { name: 'Đổi lịch hẹn' })
    expect(cancelButtons).toHaveLength(2)

    // Danh sach sap toi giu thu tu API tra ve: apt-xa truoc, apt-gan sau
    expect(cancelButtons[0]).toBeEnabled()
    expect(rescheduleButtons[0]).toBeEnabled()
    expect(cancelButtons[1]).toBeDisabled()
    expect(rescheduleButtons[1]).toBeDisabled()

    // Chi lich con duoi 2 gio moi hien loi nhac
    expect(screen.getAllByText('Chỉ hủy hoặc đổi lịch được khi còn trên 2 giờ trước giờ hẹn.')).toHaveLength(1)
  })
})
