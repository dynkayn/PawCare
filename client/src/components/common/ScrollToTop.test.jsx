import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'
import { Link, MemoryRouter, useNavigate } from 'react-router-dom'
import ScrollToTop from './ScrollToTop'

function Nav() {
  const navigate = useNavigate()
  return (
    <>
      <Link to="/dich-vu">Dịch vụ</Link>
      <Link to="/">Trang chủ</Link>
      <button onClick={() => navigate('/?type=a', { state: { keepScroll: true } })}>Lọc</button>
      <button onClick={() => navigate(-1)}>Quay lại</button>
    </>
  )
}

describe('ScrollToTop', () => {
  beforeEach(() => {
    window.scrollTo = vi.fn()
    render(
      <MemoryRouter>
        <ScrollToTop />
        <Nav />
      </MemoryRouter>
    )
  })
  afterEach(() => vi.restoreAllMocks())

  it('khong cuon khi vua mo trang', () => {
    expect(window.scrollTo).not.toHaveBeenCalled()
  })

  it('len dau trang khi sang trang khac', () => {
    fireEvent.click(screen.getByText('Dịch vụ'))
    expect(window.scrollTo).toHaveBeenCalledWith({ top: 0, left: 0, behavior: 'instant' })
  })

  it('len dau trang khi bam lai link cua trang dang mo', () => {
    fireEvent.click(screen.getByText('Trang chủ'))
    expect(window.scrollTo).toHaveBeenCalledTimes(1)
  })

  it('giu vi tri khi loc trong trang va khi bam Quay lai', () => {
    fireEvent.click(screen.getByText('Lọc'))
    expect(window.scrollTo).not.toHaveBeenCalled()
    fireEvent.click(screen.getByText('Dịch vụ'))
    fireEvent.click(screen.getByText('Quay lại'))
    expect(window.scrollTo).toHaveBeenCalledTimes(1)
  })
})
