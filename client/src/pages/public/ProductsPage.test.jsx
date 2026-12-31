import { beforeEach, describe, expect, it, vi } from 'vitest'
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { Link, MemoryRouter, useLocation } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import ProductsPage from './ProductsPage'
import { getProducts } from '../../api/products.api'

vi.mock('../../api/products.api', () => ({ getProducts: vi.fn() }))

function Outside() {
  return (
    <>
      <Link to="/san-pham?search=nexgard">Tìm trên menu</Link>
      <Link to="/san-pham">Tất cả sản phẩm</Link>
      <output data-testid="url">{useLocation().search}</output>
    </>
  )
}

function renderPage(url) {
  render(
    <HelmetProvider>
      <MemoryRouter initialEntries={[url]}>
        <Outside />
        <ProductsPage />
      </MemoryRouter>
    </HelmetProvider>
  )
}

const box = () => screen.getByLabelText('Tìm kiếm sản phẩm')
const lastQuery = () => getProducts.mock.lastCall[0]

describe('ProductsPage: tim kiem', () => {
  beforeEach(() => {
    getProducts.mockReset()
    getProducts.mockResolvedValue({ items: [], total: 0, page: 1, pageSize: 12 })
  })

  it('tim tren menu khi dang o trang san pham thi danh sach va o tim doi theo', async () => {
    const user = userEvent.setup()
    renderPage('/san-pham?category=pate')
    await user.click(screen.getByText('Tìm trên menu'))
    await waitFor(() => expect(lastQuery()).toMatchObject({ search: 'nexgard', category: '' }))
    expect(box()).toHaveValue('nexgard')
    await new Promise((r) => setTimeout(r, 400))
    expect(screen.getByTestId('url')).toHaveTextContent('?search=nexgard')

    await user.click(screen.getByText('Tất cả sản phẩm'))
    await waitFor(() => expect(lastQuery().search).toBe(''))
    await new Promise((r) => setTimeout(r, 400))
    expect(box()).toHaveValue('')
    expect(screen.getByTestId('url')).toHaveTextContent(/^$/)
  })

  it('go vao o tim thi ghi len URL, giu bo loc va ve trang 1', async () => {
    const user = userEvent.setup()
    renderPage('/san-pham?category=pate&page=2')
    await user.type(box(), 'royal')
    await waitFor(() => expect(lastQuery()).toMatchObject({ search: 'royal', category: 'pate', page: 1 }))
    expect(screen.getByTestId('url')).toHaveTextContent('?category=pate&search=royal')
  })
})
