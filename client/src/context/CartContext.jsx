import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef } from 'react'
import * as cartApi from '../api/cart.api'
import { notify } from '../utils/notify'
import { useAuth } from './AuthContext'

// Gio cua nguoi da dang nhap luu o may chu (bang carts), dang nhap may nao cung thay.
// Khach chua dang nhap luu tam tren trinh duyet, dang nhap xong thi gop vao gio cua tai khoan.
const CartContext = createContext(null)
const GUEST = 'guest'
const cartKey = (owner) => `pawcare.cart.v2.${owner}`
// Ban dau tien luu chung mot gio cho moi nguoi dung tren trinh duyet
const OLD_CART_KEY = 'pawcare.cart.v1'
const MERGE_KEY = 'pawcare.cart.merge'

// Ma cua lan gop dang lam do. Giu tren trinh duyet den khi gop xong,
// de tai lai trang giua chung thi may chu van nhan ra va khong cong doi.
function currentMergeId() {
  let id = window.localStorage.getItem(MERGE_KEY)
  if (!id) {
    id = `${Date.now().toString(36)}-${Math.random().toString(36).slice(2)}`
    window.localStorage.setItem(MERGE_KEY, id)
  }
  return id
}

function readItems(key) {
  try {
    return JSON.parse(window.localStorage.getItem(key)) || []
  } catch {
    return []
  }
}

// Cac thao tac tren danh sach san pham, dung de cap nhat man hinh ngay truoc khi may chu tra loi
const addTo = (items, product, qty) =>
  items.some((i) => i.product.id === product.id)
    ? items.map((i) =>
        i.product.id === product.id ? { ...i, qty: Math.min(i.qty + qty, product.stock) } : i
      )
    : [...items, { product, qty: Math.min(qty, product.stock) }]

const clampQty = (qty, product) => Math.max(1, Math.min(qty, product.stock))

const insertAt = (items, item, index) =>
  items.some((i) => i.product.id === item.product.id)
    ? items
    : [...items.slice(0, index), item, ...items.slice(index)]

// Nhung noi con giu san pham chua gui len may chu: gio luc chua dang nhap,
// va gio cua cac ban truoc khi con luu tren trinh duyet
const localKeys = (owner) => [cartKey(owner), OLD_CART_KEY, cartKey(GUEST)]
const readLocal = (owner) =>
  localKeys(owner)
    .flatMap(readItems)
    .reduce((items, { product, qty }) => addTo(items, product, qty), [])

function startState(owner) {
  return owner === GUEST
    ? { owner, items: readItems(cartKey(GUEST)), loading: false, error: '' }
    : { owner, items: readLocal(owner), loading: true, error: '' }
}

function reducer(state, action) {
  switch (action.type) {
    case 'START':
      return startState(action.owner)
    case 'CHANGE':
      return { ...state, items: action.change(state.items) }
    case 'LOADING':
      return { ...state, loading: true, error: '' }
    case 'SYNCED':
      return { ...state, items: action.items, loading: false, error: '' }
    case 'LOAD_FAILED':
      return { ...state, loading: false, error: action.message }
    default:
      return state
  }
}

export function CartProvider({ children }) {
  const { user } = useAuth()
  const owner = user?.id || GUEST
  const [state, dispatch] = useReducer(reducer, owner, startState)
  // Phien dong bo voi may chu cua tai khoan hien tai
  const sessionRef = useRef(null)

  // Doi gio ngay khi dang nhap / dang xuat, khong de gio cu hien len du chi mot nhip
  if (state.owner !== owner) dispatch({ type: 'START', owner })

  // Gui lan luot tung yeu cau. Chi lay gio may chu tra ve khi khong con yeu cau nao dang cho,
  // de bam nhanh nhieu lan so luong khong bi nhay lui. Tra ve true neu thanh cong.
  const send = useCallback((session, request, { initial = false } = {}) => {
    async function run() {
      let failure = null
      try {
        // Da dang xuat hoac doi tai khoan thi bo qua
        if (!session.active) return false
        const cart = await request()
        session.saved = cart.items
        if (session.active) cart.notices?.forEach((text) => notify.info(text, { duration: 6000 }))
      } catch (error) {
        failure = error
      } finally {
        session.pending -= 1
      }
      if (!session.active) return false
      if (failure && session.saved === null) {
        // Chua tai duoc gio lan nao: trang gio hang hien loi kem nut thu lai
        dispatch({ type: 'LOAD_FAILED', message: failure.message })
      } else if (session.pending === 0) {
        dispatch({ type: 'SYNCED', items: session.saved })
      }
      // Loi 401 da co thong bao het phien rieng
      if (failure && !initial && failure.code !== 401) notify.error(failure.message)
      return !failure
    }
    session.pending += 1
    session.queue = session.queue.then(run)
    return session.queue
  }, [])

  const load = useCallback(
    (session) =>
      send(
        session,
        async () => {
          const local = readLocal(session.owner)
          if (local.length === 0) return cartApi.getCart()
          const cart = await cartApi.mergeCart(
            local.map((i) => ({ productId: i.product.id, qty: i.qty })),
            currentMergeId()
          )
          ;[...localKeys(session.owner), MERGE_KEY].forEach((key) => window.localStorage.removeItem(key))
          return cart
        },
        { initial: true }
      ),
    [send]
  )

  useEffect(() => {
    const session = { owner, active: true, pending: 0, saved: null, queue: Promise.resolve() }
    sessionRef.current = session
    if (owner !== GUEST) load(session)
    return () => {
      session.active = false
    }
  }, [owner, load])

  useEffect(() => {
    if (state.owner !== GUEST) return
    if (state.items.length > 0) {
      window.localStorage.setItem(cartKey(GUEST), JSON.stringify(state.items))
    } else {
      window.localStorage.removeItem(cartKey(GUEST))
    }
    window.localStorage.removeItem(OLD_CART_KEY)
    window.localStorage.removeItem(MERGE_KEY)
  }, [state.owner, state.items])

  // Lay lai gia va ton kho moi nhat
  const refreshCart = useCallback(() => {
    const session = sessionRef.current
    if (session && session.owner !== GUEST && session.pending === 0) load(session)
  }, [load])

  const value = useMemo(() => {
    const totalQuantity = state.items.reduce((sum, i) => sum + i.qty, 0)
    const totalPrice = state.items.reduce(
      (sum, i) => sum + (i.product.salePrice ?? i.product.price) * i.qty,
      0
    )

    // Cap nhat man hinh truoc, sau do luu len may chu (neu da dang nhap)
    async function update(change, request) {
      const session = sessionRef.current
      // Vi du bam "Hoan tac" cua tai khoan vua dang xuat
      if (session.owner !== state.owner) return false
      dispatch({ type: 'CHANGE', change })
      return session.owner === GUEST ? true : send(session, request)
    }

    return {
      items: state.items,
      loading: state.loading,
      error: state.error,
      totalQuantity,
      totalPrice,
      refreshCart,
      reloadCart: () => {
        dispatch({ type: 'LOADING' })
        load(sessionRef.current)
      },
      // Cac ham duoi day tra ve Promise<boolean>: da luu thanh cong hay chua
      addItem: (product, qty = 1) =>
        update((items) => addTo(items, product, qty), () => cartApi.addCartItem(product.id, qty)),
      setQuantity: (id, qty) => {
        const line = state.items.find((i) => i.product.id === id)
        if (!line) return Promise.resolve(false)
        const next = clampQty(qty, line.product)
        if (next === line.qty) return Promise.resolve(true)
        return update(
          (items) => items.map((i) => (i.product.id === id ? { ...i, qty: next } : i)),
          () => cartApi.setCartItem(id, next)
        )
      },
      removeItem: (id) =>
        update((items) => items.filter((i) => i.product.id !== id), () => cartApi.removeCartItem(id)),
      restoreItem: (item, index) =>
        update(
          (items) => insertAt(items, item, index),
          () => cartApi.setCartItem(item.product.id, item.qty, index)
        ),
      clearCart: () => update(() => [], () => cartApi.clearCart()),
      // May chu da tu bo san pham vua dat khoi gio, chi can lay lai gio
      finishOrder: () => update(() => [], () => cartApi.getCart()),
    }
  }, [state, send, load, refreshCart])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart phải nằm trong CartProvider')
  return ctx
}
