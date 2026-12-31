// Thong bao: gio hang (hoan tac, het kho), dang xuat, het phien, mat mang
import { act, render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import toast from 'react-hot-toast'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { afterEach, beforeEach, expect, it, vi } from 'vitest'
import { getMe } from '../api/auth.api'
import { SESSION_EXPIRED_EVENT } from '../api/http'
import AppToaster from '../components/common/AppToaster'
import LoginNotice from '../components/common/LoginNotice'
import { useCartNotify } from '../hooks/useCartNotify'
import PrivateRoute from '../routes/PrivateRoute'
import { AuthProvider } from './AuthContext'
import { CartProvider, useCart } from './CartContext'
import { createFakeCartServer } from '../test/fakeCartServer'
import { LogoutProvider, useLogout } from './LogoutContext'

vi.mock('../api/auth.api', () => ({ getMe: vi.fn(), login: vi.fn(), register: vi.fn() }))

const USER = { id: 'u1', name: 'Minh Anh', role: 'customer' }
const A = { id: 'a', name: 'Hạt', stock: 2, price: 1000, salePrice: null }
const B = { id: 'b', name: 'Pate', stock: 9, price: 1000, salePrice: null }
const server = vi.hoisted(() => ({ current: null }))
vi.mock('../api/cart.api', () => {
  const call = (name) => (...args) => server.current.api[name](...args)
  return Object.fromEntries(
    ['getCart', 'addCartItem', 'setCartItem', 'removeCartItem', 'clearCart', 'mergeCart'].map((n) => [n, call(n)])
  )
})
server.current = createFakeCartServer({ a: A, b: B })

function Account() {
  const { items } = useCart()
  const { addToCart, removeFromCart } = useCartNotify()
  const requestLogout = useLogout()
  return (
    <>
      <p data-testid="cart">{items.map((i) => `${i.product.id}${i.qty}`).join(',')}</p>
      <button onClick={() => addToCart(A)}>thêm A</button>
      <button onClick={() => addToCart(A, 5)}>thêm 5 A</button>
      <button onClick={() => addToCart(B)}>thêm B</button>
      <button onClick={() => removeFromCart(items[0])}>xóa đầu</button>
      <button onClick={requestLogout}>thoát</button>
    </>
  )
}

function renderApp() {
  render(
    <MemoryRouter initialEntries={['/tai-khoan']}>
      <AuthProvider>
        <CartProvider>
          <LogoutProvider>
            <Routes>
              <Route path="/" element={<p>Trang chủ</p>} />
              <Route path="/dang-nhap" element={<p>Trang đăng nhập</p>} />
              <Route path="/tai-khoan" element={<PrivateRoute><Account /></PrivateRoute>} />
            </Routes>
          </LogoutProvider>
          <AppToaster />
        </CartProvider>
      </AuthProvider>
    </MemoryRouter>
  )
  return userEvent.setup()
}

beforeEach(() => {
  server.current.reset()
  window.localStorage.setItem('pawcare.token', 't')
  window.localStorage.setItem('pawcare.user', JSON.stringify(USER))
  getMe.mockResolvedValue(USER)
})
afterEach(() => {
  act(() => toast.remove())
  window.localStorage.clear()
})

it('xoa khoi gio roi hoan tac thi san pham ve dung vi tri cu', async () => {
  const user = renderApp()
  await user.click(await screen.findByText('thêm A'))
  await user.click(screen.getByText('thêm B'))
  expect(await screen.findByText(/"Pate" vào giỏ/)).toBeInTheDocument()
  await user.click(screen.getByText('xóa đầu'))
  expect(screen.getByTestId('cart')).toHaveTextContent(/^b1$/)
  await user.click(await screen.findByText('Hoàn tác'))
  expect(screen.getByTestId('cart')).toHaveTextContent('a1,b1')
})

it('may chu khong luu duoc thi bao loi va tra gio ve nhu cu, khong bao da them', async () => {
  const user = renderApp()
  await user.click(await screen.findByText('thêm B'))
  expect(await screen.findByText(/"Pate" vào giỏ/)).toBeInTheDocument()
  server.current.setFailure('Máy chủ bận')
  await user.click(screen.getByText('thêm A'))
  expect(await screen.findByText('Máy chủ bận')).toBeInTheDocument()
  expect(screen.queryByText(/"Hạt" vào giỏ/)).toBeNull()
  expect(screen.getByTestId('cart')).toHaveTextContent(/^b1$/)
})

it('chi bao so luong thuc su them duoc khi gan het kho', async () => {
  const user = renderApp()
  await user.click(await screen.findByText('thêm 5 A'))
  expect(await screen.findByText(/Chỉ còn 2 trong kho, đã thêm 2/)).toBeInTheDocument()
  await user.click(screen.getByText('thêm A'))
  expect(await screen.findByText(/đã có tối đa 2/)).toBeInTheDocument()
  expect(screen.getByTestId('cart')).toHaveTextContent('a2')
})

it('dang xuat: hoi lai, chon o lai thi khong thoat, dong y thi ve trang chu va bao', async () => {
  const user = renderApp()
  await user.click(await screen.findByText('thêm B'))
  await user.click(screen.getByText('thoát'))
  await user.click(screen.getByRole('button', { name: 'Ở lại' }))
  expect(window.localStorage.getItem('pawcare.token')).toBe('t')
  await user.click(screen.getByText('thoát'))
  await user.click(screen.getByRole('button', { name: 'Đăng xuất' }))
  expect(await screen.findByText('Đã đăng xuất. Hẹn gặp lại Minh Anh!')).toBeInTheDocument()
  expect(screen.getByText('Trang chủ')).toBeInTheDocument()
  expect(screen.queryByText('Xem giỏ')).toBeNull()
  expect(window.localStorage.getItem('pawcare.token')).toBeNull()
})

it('het phien thi bao ly do va ve trang dang nhap', async () => {
  renderApp()
  await screen.findByText('thoát')
  act(() => window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT)))
  expect(await screen.findByText(/Phiên đăng nhập đã hết hạn/)).toBeInTheDocument()
  expect(screen.getByText('Trang đăng nhập')).toBeInTheDocument()
})

it('may chu loi luc mo trang thi khong bi dang xuat', async () => {
  getMe.mockRejectedValue(Object.assign(new Error('mất mạng'), { code: 500 }))
  renderApp()
  await waitFor(() => expect(getMe).toHaveBeenCalled())
  expect(await screen.findByText('thoát')).toBeInTheDocument()
  expect(window.localStorage.getItem('pawcare.token')).toBe('t')
})

it('bao khi mat mang va khi co mang lai', async () => {
  renderApp()
  act(() => window.dispatchEvent(new Event('offline')))
  expect(await screen.findByText('Bạn đang mất kết nối mạng')).toBeInTheDocument()
  act(() => window.dispatchEvent(new Event('online')))
  expect(await screen.findByText('Đã có mạng trở lại')).toBeInTheDocument()
})

it('trang dang nhap noi ro ly do', () => {
  render(<LoginNotice from="/dat-lich?serviceId=srv-1" />)
  expect(screen.getByRole('status')).toHaveTextContent('Vui lòng đăng nhập để đặt lịch cho bé.')
})
