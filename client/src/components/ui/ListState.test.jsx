import { describe, it, expect, vi } from 'vitest'
import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import ListState from './ListState'

describe('ListState: 4 trang thai cua danh sach', () => {
  it('dang tai', () => {
    render(<ListState loading>noi dung</ListState>)
    expect(screen.getByLabelText('Đang tải dữ liệu')).toBeInTheDocument()
    expect(screen.queryByText('noi dung')).not.toBeInTheDocument()
  })

  it('loi kem nut thu lai', async () => {
    const onRetry = vi.fn()
    render(<ListState error="Mất kết nối" onRetry={onRetry}>noi dung</ListState>)
    expect(screen.getByText('Mất kết nối')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Thử lại' }))
    expect(onRetry).toHaveBeenCalledTimes(1)
  })

  it('rong', () => {
    render(
      <MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <ListState isEmpty title="Chưa có dữ liệu">noi dung</ListState>
      </MemoryRouter>
    )
    expect(screen.getByText('Chưa có dữ liệu')).toBeInTheDocument()
  })

  it('co du lieu', () => {
    render(<ListState>noi dung</ListState>)
    expect(screen.getByText('noi dung')).toBeInTheDocument()
  })
})
