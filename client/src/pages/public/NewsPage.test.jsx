import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter, useLocation } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import NewsPage from './NewsPage'
import { getNews } from '../../api/news.api'

vi.mock('../../api/news.api', () => ({ getNews: vi.fn() }))

const FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true }
const ITEMS = [
  { id: 'news-1', title: 'Ưu đãi 20% combo', excerpt: 'Giảm giá', image: '/a.png', type: 'promotion', publishedAt: '2024-11-25T02:00:00.000Z' },
  { id: 'news-2', title: 'Hướng dẫn tắm chó con', excerpt: 'Mẹo', image: '/b.png', type: 'tip', publishedAt: '2024-11-18T02:00:00.000Z' },
]

function LocationProbe() {
  const location = useLocation()
  return <output data-testid="url">{location.search}</output>
}

function renderPage(url = '/tin-tuc') {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[url]} future={FUTURE}>
        <NewsPage />
        <LocationProbe />
      </MemoryRouter>
    </HelmetProvider>
  )
}

beforeEach(() => {
  getNews.mockReset()
})

describe('NewsPage', () => {
  it('tai danh sach tu API va hien nhan loai tin', async () => {
    getNews.mockResolvedValue({ items: ITEMS, total: 2, page: 1, pageSize: 10 })
    renderPage()
    const first = await screen.findByRole('heading', { name: 'Ưu đãi 20% combo' })
    expect(within(first.closest('article')).getByText('Khuyến mãi')).toBeInTheDocument()
    expect(screen.getByText('25/11/2024')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Ưu đãi 20% combo' })).toHaveAttribute('href', '/tin-tuc/news-1')
    expect(getNews).toHaveBeenCalledWith({ type: undefined, page: 1, pageSize: 10 })
  })

  it('bam tab thi loc theo loai va ghi len URL', async () => {
    getNews.mockResolvedValue({ items: ITEMS, total: 2, page: 1, pageSize: 10 })
    renderPage()
    await screen.findByRole('heading', { name: 'Ưu đãi 20% combo' })
    await userEvent.click(screen.getByRole('tab', { name: 'Khuyến mãi' }))
    expect(screen.getByTestId('url')).toHaveTextContent('?type=promotion')
    expect(getNews).toHaveBeenLastCalledWith({ type: 'promotion', page: 1, pageSize: 10 })
  })

  it('doc bo loc tu URL', async () => {
    getNews.mockResolvedValue({ items: [], total: 0, page: 2, pageSize: 10 })
    renderPage('/tin-tuc?type=tip&page=2')
    expect(await screen.findByText('Chưa có bài viết nào')).toBeInTheDocument()
    expect(getNews).toHaveBeenCalledWith({ type: 'tip', page: 2, pageSize: 10 })
    expect(screen.getByRole('tab', { name: 'Mẹo chăm sóc' })).toHaveAttribute('aria-selected', 'true')
  })

  it('loi thi hien nut thu lai va tai lai duoc', async () => {
    getNews.mockRejectedValueOnce(new Error('Mất kết nối máy chủ'))
    getNews.mockResolvedValueOnce({ items: ITEMS, total: 2, page: 1, pageSize: 10 })
    renderPage()
    expect(await screen.findByText('Mất kết nối máy chủ')).toBeInTheDocument()
    await userEvent.click(screen.getByRole('button', { name: 'Thử lại' }))
    expect(await screen.findByRole('heading', { name: 'Hướng dẫn tắm chó con' })).toBeInTheDocument()
  })
})
