import { expect, it, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import StepSchedule from './StepSchedule'

const mockDays = vi.hoisted(() => ({ list: [] }))
vi.mock('../../hooks/useAvailability', () => ({
  useAvailability: () => ({ slots: [], loading: false, error: null, reload: vi.fn() }),
  useAvailabilityDays: () => ({ days: mockDays.list }),
}))

const days = () => screen.getAllByLabelText(/^Ngày \d/).map((b) => b.getAttribute('aria-label'))

it('chuyen toi roi lui lai duoc, xem du 30 ngay, thu hien tieng Viet', async () => {
  const user = userEvent.setup()
  render(<StepSchedule date="" time="" onDateChange={vi.fn()} onTimeChange={vi.fn()} />)
  const next = screen.getByLabelText('Các ngày sau')
  const prev = screen.getByLabelText('Các ngày trước')
  const first = days()
  expect(prev).toBeDisabled()
  expect(screen.getAllByText(/^(CN|T[2-7])$/)).toHaveLength(10)

  const all = [...first]
  await user.click(next)
  all.push(...days())
  await user.click(next)
  all.push(...days())
  expect(new Set(all).size).toBe(30)
  expect(next).toBeDisabled()

  await user.click(prev)
  await user.click(prev)
  expect(days()).toEqual(first)
})


it('ghi Con cho, Sap kin, Het cho tren tung ngay', () => {
  const now = Date.now()
  const key = (i) => new Date(now + i * 86400000 + 7 * 3600000).toISOString().slice(0, 10)
  mockDays.list = ['full', 'few', 'open'].map((status, i) => ({ date: key(i), status }))
  render(<StepSchedule date="" time="" onDateChange={vi.fn()} onTimeChange={vi.fn()} />)
  const buttons = screen.getAllByLabelText(/^Ngày \d/)
  expect(buttons[0]).toHaveAccessibleDescription('Hết chỗ')
  expect(buttons[1]).toHaveAccessibleDescription('Sắp kín')
  expect(buttons[2]).toHaveAccessibleDescription('Còn chỗ')
})
