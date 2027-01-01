// Du lieu rieng theo tai khoan: gio hang, khung chat, yeu thich khong duoc sot lai sau khi dang xuat
import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { beforeEach, expect, it, vi } from 'vitest'
import { getMe, login } from '../api/auth.api'
import ChatWidget from '../components/chat/ChatWidget'
import { useFavorite } from '../hooks/useFavorite'
import { MemoryRouter } from 'react-router-dom'
import { AuthProvider, CHAT_KEY, useAuth } from './AuthContext'
import { CartProvider, useCart } from './CartContext'
import { FavoritesProvider } from './FavoritesContext'
import { createFakeCartServer } from '../test/fakeCartServer'

vi.mock('../api/auth.api', () => ({ getMe: vi.fn(), login: vi.fn(), register: vi.fn() }))

const A = { id: 'a', name: 'Hạt', stock: 3, price: 1000, salePrice: null }
const B = { id: 'b', name: 'Pate', stock: 9, price: 1000, salePrice: null }
const server = vi.hoisted(() => ({ current: null }))
vi.mock('../api/cart.api', () => {
  const call = (name) => (...args) => server.current.api[name](...args)
  return Object.fromEntries(
    ['getCart', 'addCartItem', 'setCartItem', 'removeCartItem', 'clearCart', 'mergeCart'].map((n) => [n, call(n)])
  )
})
server.current = createFakeCartServer({ a: A, b: B })

// May chu yeu thich gia: moi tai khoan mot danh sach
const favorites = vi.hoisted(() => ({}))
vi.mock('../api/favorites.api', () => {
  const list = () => {
    const owner = window.localStorage.getItem('pawcare.token')
    favorites[owner] = favorites[owner] || []
    return favorites[owner]
  }
  const result = () => ({ items: list().map((id) => ({ id })) })
  return {
    getFavorites: async () => result(),
    addFavorite: async (id) => { if (!list().includes(id)) list().push(id); return result() },
    removeFavorite: async (id) => { list().splice(list().indexOf(id), 1); return result() },
  }
})

function Shop() {
  const auth = useAuth()
  const { items, addItem, removeItem, restoreItem } = useCart()
  const [liked, toggle] = useFavorite('a')
  return (
    <>
      <p data-testid="cart">{items.map((i) => `${i.product.id}${i.qty}`).join(',') || 'trống'}</p>
      <p data-testid="liked">{liked ? 'thích' : 'chưa'}</p>
      <button onClick={() => addItem(A, 2)}>thêm A</button>
      <button onClick={() => addItem(B, 1)}>thêm B</button>
      <button onClick={() => removeItem('a')}>xóa A</button>
      <button onClick={() => { window.undo = () => restoreItem(items[0], 0) }}>giữ hoàn tác</button>
      <button onClick={() => window.undo()}>hoàn tác</button>
      <button onClick={toggle}>tim</button>
      <button onClick={() => auth.login('u1')}>vào u1</button>
      <button onClick={() => auth.login('u2')}>vào u2</button>
      <button onClick={auth.logout}>thoát</button>
    </>
  )
}

function setup() {
  render(
    <MemoryRouter>
      <AuthProvider>
        <CartProvider>
          <FavoritesProvider>
            <Shop />
            <ChatWidget />
          </FavoritesProvider>
        </CartProvider>
      </AuthProvider>
    </MemoryRouter>
  )
  const user = userEvent.setup()
  return async (...names) => {
    for (const name of names) await user.click(screen.getByText(name))
  }
}
const cart = () => screen.getByTestId('cart').textContent

beforeEach(() => {
  Object.keys(favorites).forEach((key) => delete favorites[key])
  server.current.reset()
  window.localStorage.clear()
  window.sessionStorage.clear()
  login.mockImplementation(async (id) => ({ token: `t-${id}`, user: { id, name: id, role: 'customer' } }))
  getMe.mockResolvedValue({ id: 'u1', name: 'u1', role: 'customer' })
})

it('dang xuat thi gio trong, tai khoan khac khong thay, dang nhap lai thi gio con nguyen', async () => {
  const click = setup()
  await click('vào u1', 'thêm A', 'thoát')
  expect(cart()).toBe('trống')
  await click('vào u2')
  expect(cart()).toBe('trống')
  await click('thoát', 'vào u1')
  await waitFor(() => expect(cart()).toBe('a2'))
  // Gio nam o may chu, khong con tren trinh duyet
  expect(server.current.cartOf('t-u1')).toBe('a2')
  expect(JSON.stringify({ ...window.localStorage })).not.toContain('Hạt')
})

it('gio chon luc chua dang nhap duoc gop vao tai khoan, khong vuot ton kho', async () => {
  const click = setup()
  await click('vào u1', 'thêm A', 'thoát', 'thêm A', 'thêm B', 'vào u1')
  await waitFor(() => expect(cart()).toBe('a3,b1'))
  await click('thoát')
  expect(cart()).toBe('trống')
})

it('bam Hoan tac sau khi da dang xuat khong dua hang cua tai khoan cu vao gio', async () => {
  const click = setup()
  await click('vào u1', 'thêm A', 'giữ hoàn tác', 'xóa A', 'thoát', 'hoàn tác')
  expect(cart()).toBe('trống')
})

it('gio luu tu ban cu: khong hien cho khach da dang xuat, tra ve cho tai khoan dang dang nhap', async () => {
  const old = JSON.stringify([{ product: A, qty: 1 }])
  window.localStorage.setItem('pawcare.cart.v1', old)
  const { unmount } = render(<AuthProvider><CartProvider><Shop /></CartProvider></AuthProvider>)
  expect(cart()).toBe('trống')
  unmount()
  window.localStorage.setItem('pawcare.cart.v1', old)
  window.localStorage.setItem('pawcare.token', 't')
  window.localStorage.setItem('pawcare.user', JSON.stringify({ id: 'u1', name: 'u1' }))
  setup()
  await waitFor(() => expect(server.current.cartOf('t')).toBe('a1'))
  expect(cart()).toBe('a1')
  expect(window.localStorage.getItem('pawcare.cart.v1')).toBeNull()
})

it('bam lien tiep thi gui lan luot, so luong cuoi cung dung o ca hai noi', async () => {
  const click = setup()
  await click('vào u1', 'thêm B', 'thêm B', 'thêm B')
  await waitFor(() => expect(server.current.cartOf('t-u1')).toBe('b3'))
  expect(cart()).toBe('b3')
})

it('gop gio loi thi giu san pham tren trinh duyet de lan sau gop lai', async () => {
  const click = setup()
  await click('thêm B')
  server.current.setFailure('Máy chủ bận')
  await click('vào u1')
  await waitFor(() => expect(server.current.calls).toContain('merge'))
  expect(window.localStorage.getItem('pawcare.cart.v2.guest')).toContain('Pate')
})

it('yeu thich duoc luu theo tung tai khoan', async () => {
  const click = setup()
  await click('vào u1', 'tim')
  await waitFor(() => expect(screen.getByTestId('liked')).toHaveTextContent('thích'))
  await click('thoát')
  expect(screen.getByTestId('liked')).toHaveTextContent('chưa')
  await click('vào u2')
  expect(screen.getByTestId('liked')).toHaveTextContent('chưa')
  await click('thoát', 'vào u1')
  await waitFor(() => expect(screen.getByTestId('liked')).toHaveTextContent('thích'))
})

it('khung chat giu khi vua dang nhap, xoa khi dang xuat', async () => {
  window.sessionStorage.setItem(
    CHAT_KEY,
    JSON.stringify({ sessionId: 's1', messages: [{ id: 'm1', role: 'user', content: 'lịch của Milo', blocks: [], time: '2026-12-31T02:00:00Z' }] })
  )
  const click = setup()
  const user = userEvent.setup()
  await click('vào u1')
  await user.click(screen.getByLabelText('Mở khung chat PawCare'))
  expect(screen.getByText('lịch của Milo')).toBeInTheDocument()
  await click('thoát')
  await user.click(screen.getByLabelText('Mở khung chat PawCare'))
  expect(screen.queryByText('lịch của Milo')).toBeNull()
  expect(window.sessionStorage.getItem(CHAT_KEY)).not.toContain('Milo')
})
