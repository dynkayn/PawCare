// May chu gio hang gia trong bo nho, moi tai khoan mot gio. Dung: vi.mock('../api/cart.api', ...)
const token = () => window.localStorage.getItem('pawcare.token')

export function createFakeCartServer(products) {
  let carts = {}
  let failure = null
  const calls = []

  async function change(name, fn) {
    const id = token()
    calls.push(name)
    await Promise.resolve()
    if (failure) throw Object.assign(new Error(failure), { code: 500 })
    carts[id] = fn(carts[id] || []).map((i) => ({
      ...i,
      qty: Math.min(i.qty, products[i.productId].stock),
    }))
    return {
      items: carts[id].map((i) => ({ product: products[i.productId], qty: i.qty })),
      notices: [],
    }
  }
  const add = (items, productId, qty) =>
    items.some((i) => i.productId === productId)
      ? items.map((i) => (i.productId === productId ? { ...i, qty: i.qty + qty } : i))
      : [...items, { productId, qty }]

  return {
    calls,
    setFailure: (message) => (failure = message),
    cartOf: (id) => (carts[id] || []).map((i) => `${i.productId}${i.qty}`).join(','),
    reset() {
      carts = {}
      failure = null
      calls.length = 0
    },
    api: {
      getCart: () => change('get', (items) => items),
      addCartItem: (id, qty) => change('add', (items) => add(items, id, qty)),
      setCartItem: (id, qty, index) =>
        change('set', (items) =>
          items.some((i) => i.productId === id)
            ? items.map((i) => (i.productId === id ? { ...i, qty } : i))
            : items.toSpliced(index ?? items.length, 0, { productId: id, qty })
        ),
      removeCartItem: (id) => change('remove', (items) => items.filter((i) => i.productId !== id)),
      clearCart: () => change('clear', () => []),
      mergeCart: (extra) =>
        change('merge', (items) => extra.reduce((all, i) => add(all, i.productId, i.qty), items)),
    },
  }
}
