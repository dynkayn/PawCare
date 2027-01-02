import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { vi, test, expect } from 'vitest'
import BookingPage from './BookingPage'

vi.mock('../../api/services.api', () => ({
  getServices: vi.fn(async () => ({
    items: [{ id: 'srv-8', name: 'Tiêm vaccine tổng hợp', priceTiers: [], duration: 30 }],
  })),
}))
vi.mock('../../api/pets.api', () => ({ getMyPets: vi.fn(async () => []) }))

function open(url) {
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[url]}>
        <BookingPage />
      </MemoryRouter>
    </HelmetProvider>
  )
}

test('bấm đặt lịch từ một dịch vụ thì vào thẳng bước chọn thú cưng', async () => {
  open('/dat-lich?serviceId=srv-8')
  expect(await screen.findByRole('heading', { name: 'Chọn thú cưng' })).toBeInTheDocument()
})

test('vào trang Đặt lịch bình thường thì bắt đầu từ bước chọn dịch vụ', async () => {
  open('/dat-lich')
  expect(await screen.findByRole('heading', { name: 'Chọn dịch vụ' })).toBeInTheDocument()
})
