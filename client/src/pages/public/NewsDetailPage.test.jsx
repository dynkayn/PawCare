import { describe, it, expect, vi, beforeEach } from 'vitest'
import { render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import NewsDetailPage from './NewsDetailPage'
import { parseContent } from '../../components/news/NewsContent'
import { getNews, getNewsItem } from '../../api/news.api'
import { NEWS_ARTICLES } from '../../mocks/seed/newsArticles'
import { NEWS_CONTENT } from '../../mocks/seed/newsContent'

vi.mock('../../api/news.api', () => ({ getNews: vi.fn(), getNewsItem: vi.fn() }))
vi.mock('../../context/SettingsContext', () => ({ useSettings: () => ({ settings: { phone: '0909 123 456' } }) }))

const FUTURE = { v7_startTransition: true, v7_relativeSplatPath: true }
const base = { excerpt: 'Tóm tắt', image: '/a.webp', type: 'tip', publishedAt: '2026-11-18T02:00:00.000Z' }

function renderPage() {
  return render(
    <HelmetProvider>
      <MemoryRouter initialEntries={['/tin-tuc/news-2']} future={FUTURE}>
        <Routes>
          <Route path="/tin-tuc/:id" element={<NewsDetailPage />} />
        </Routes>
      </MemoryRouter>
    </HelmetProvider>
  )
}

beforeEach(() => {
  getNews.mockReset()
  getNewsItem.mockReset()
})

describe('NewsDetailPage', () => {
  it('hien tieu de, noi dung va bai lien quan (khong lap lai bai dang doc)', async () => {
    getNewsItem.mockResolvedValue({ ...base, id: 'news-2', title: 'Tắm cho chó con', content: 'Mở đầu\n## Chuẩn bị\n- Nước ấm\n- Khăn mềm' })
    getNews.mockResolvedValue({ items: [{ ...base, id: 'news-2', title: 'Tắm cho chó con' }, { ...base, id: 'news-4', title: 'Bài khác' }], total: 2 })
    renderPage()
    expect(await screen.findByRole('heading', { level: 1, name: 'Tắm cho chó con' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { level: 2, name: 'Chuẩn bị' })).toBeInTheDocument()
    expect(screen.getByText('Nước ấm').tagName).toBe('LI')
    const others = await screen.findAllByRole('link', { name: 'Bài khác' })
    others.forEach((link) => expect(link).toHaveAttribute('href', '/tin-tuc/news-4'))
    expect(screen.queryByRole('link', { name: 'Tắm cho chó con' })).not.toBeInTheDocument()
  })

  it('bai khong ton tai thi bao loi', async () => {
    getNewsItem.mockRejectedValue(new Error('Không tìm thấy bài viết'))
    getNews.mockResolvedValue({ items: [], total: 0 })
    renderPage()
    expect((await screen.findAllByText('Không tìm thấy bài viết')).length).toBeGreaterThan(0)
  })
})

describe('Du lieu bai viet', () => {
  it('parseContent gom gach dau dong va bang thanh mot khoi', () => {
    const blocks = parseContent('Đoạn\n- a\n- b\n|x|y|\n|1|2|\n!/images/a.webp')
    expect(blocks.map((b) => b.type)).toEqual(['p', 'list', 'table', 'image'])
    expect(blocks[2].rows).toEqual([['x', 'y'], ['1', '2']])
  })

  it('bai nao cung co noi dung va id khong trung', () => {
    expect(new Set(NEWS_ARTICLES.map((n) => n.id)).size).toBe(NEWS_ARTICLES.length)
    NEWS_ARTICLES.forEach((n) => expect(NEWS_CONTENT[n.id]?.length, n.id).toBeGreaterThan(200))
  })
})
