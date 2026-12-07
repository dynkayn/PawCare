import { createContext, useContext, useEffect, useMemo, useReducer } from 'react'

const CartContext = createContext(null)
const CART_KEY = 'pawcare.cart.v1'

const initialState = { items: [] }

function reducer(state, action) {
  switch (action.type) {
    case 'ADD': {
      const { product, qty } = action
      const existing = state.items.find((i) => i.product.id === product.id)
      if (existing) {
        return {
          items: state.items.map((i) =>
            i.product.id === product.id
              ? { ...i, qty: Math.min(i.qty + qty, product.stock) }
              : i
          ),
        }
      }
      return { items: [...state.items, { product, qty }] }
    }
    case 'SET_QTY': {
      return {
        items: state.items.map((i) =>
          i.product.id === action.id ? { ...i, qty: Math.max(1, Math.min(action.qty, i.product.stock)) } : i
        ),
      }
    }
    case 'REMOVE':
      return { items: state.items.filter((i) => i.product.id !== action.id) }
    case 'CLEAR':
      return { items: [] }
    default:
      return state
  }
}

function initState() {
  try {
    const raw = window.localStorage.getItem(CART_KEY)
    return raw ? { items: JSON.parse(raw) } : initialState
  } catch {
    return initialState
  }
}

export function CartProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, null, initState)

  useEffect(() => {
    window.localStorage.setItem(CART_KEY, JSON.stringify(state.items))
  }, [state.items])

  const value = useMemo(() => {
    const totalQuantity = state.items.reduce((sum, i) => sum + i.qty, 0)
    const totalPrice = state.items.reduce(
      (sum, i) => sum + (i.product.salePrice ?? i.product.price) * i.qty,
      0
    )
    return {
      items: state.items,
      totalQuantity,
      totalPrice,
      addItem: (product, qty = 1) => dispatch({ type: 'ADD', product, qty }),
      setQuantity: (id, qty) => dispatch({ type: 'SET_QTY', id, qty }),
      removeItem: (id) => dispatch({ type: 'REMOVE', id }),
      clearCart: () => dispatch({ type: 'CLEAR' }),
    }
  }, [state.items])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const ctx = useContext(CartContext)
  if (!ctx) throw new Error('useCart phải nằm trong CartProvider')
  return ctx
}
