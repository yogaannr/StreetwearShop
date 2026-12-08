import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import {
  ADMIN, DEMO_USER, SEED_ORDERS, SEED_PRODUCTS, SEED_RETURNS, SEED_REVIEWS,
  type CartItem, type Order, type OrderStatus, type Product, type ReturnReq, type ReturnStatus, type Review, type Size, type User,
} from './data'
import { uid } from './format'

// Prototype persistence: the whole app state lives in localStorage so every flow
// (accounts, cart, orders, returns, admin edits) survives reloads without a backend.
const KEY = 'frayo-store-v1'

type State = {
  products: Product[]
  users: User[]
  orders: Order[]
  returns: ReturnReq[]
  reviews: Review[]
  carts: Record<string, CartItem[]>
  session: { userId: string | null; admin: boolean }
}

const seed = (): State => ({
  products: SEED_PRODUCTS,
  users: [DEMO_USER],
  orders: SEED_ORDERS,
  returns: SEED_RETURNS,
  reviews: SEED_REVIEWS,
  carts: {},
  session: { userId: null, admin: false },
})

function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) return { ...seed(), ...JSON.parse(raw) }
  } catch {
    /* fall through to seed */
  }
  return seed()
}

const now = () => new Date().toISOString()

function useStoreValue() {
  const [s, setS] = useState<State>(load)
  const [toast, setToast] = useState<string | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch {
      /* quota exceeded (large uploaded photos) — keep in memory */
    }
  }, [s])

  const notify = useCallback((msg: string) => {
    setToast(msg)
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setToast(null), 2600)
  }, [])

  const user = s.users.find((u) => u.id === s.session.userId) ?? null
  const cart = user ? (s.carts[user.id] ?? []) : []
  const product = (id: string) => s.products.find((p) => p.id === id)

  const setCart = (fn: (c: CartItem[]) => CartItem[]) =>
    setS((st) => (st.session.userId ? { ...st, carts: { ...st.carts, [st.session.userId]: fn(st.carts[st.session.userId] ?? []) } } : st))

  const patchOrder = (id: string, fn: (o: Order) => Order) => setS((st) => ({ ...st, orders: st.orders.map((o) => (o.id === id ? fn(o) : o)) }))
  const pushStatus = (o: Order, status: OrderStatus, note?: string): Order => ({ ...o, status, history: [...o.history, { status, at: now(), note }] })

  return {
    ...s,
    user,
    cart,
    cartCount: cart.reduce((n, i) => n + i.qty, 0),
    product,
    toast,
    notify,
    reset: () => setS(seed()),

    // ---------- Auth ----------
    register(d: Omit<User, 'id'>) {
      if (s.users.some((u) => u.email.toLowerCase() === d.email.toLowerCase())) return 'Email sudah terdaftar.'
      const u = { ...d, id: uid('U') }
      setS((st) => ({ ...st, users: [...st.users, u], session: { ...st.session, userId: u.id } }))
      return null
    },
    login(email: string, password: string) {
      const u = s.users.find((x) => x.email.toLowerCase() === email.toLowerCase() && x.password === password)
      if (!u) return 'Email atau kata sandi salah.'
      setS((st) => ({ ...st, session: { ...st.session, userId: u.id } }))
      return null
    },
    logout: () => setS((st) => ({ ...st, session: { ...st.session, userId: null } })),
    adminLogin(username: string, password: string) {
      if (username !== ADMIN.username || password !== ADMIN.password) return 'Username atau kata sandi salah.'
      setS((st) => ({ ...st, session: { ...st.session, admin: true } }))
      return null
    },
    adminLogout: () => setS((st) => ({ ...st, session: { ...st.session, admin: false } })),

    // ---------- Cart ----------
    addToCart(productId: string, size: Size, qty = 1) {
      setCart((c) => {
        const i = c.findIndex((x) => x.productId === productId && x.size === size)
        if (i < 0) return [...c, { productId, size, qty }]
        return c.map((x, j) => (j === i ? { ...x, qty: x.qty + qty } : x))
      })
    },
    setQty: (i: number, qty: number) => setCart((c) => c.map((x, j) => (j === i ? { ...x, qty: Math.max(1, qty) } : x))),
    removeCart: (i: number) => setCart((c) => c.filter((_, j) => j !== i)),

    // ---------- Orders (buyer) ----------
    placeOrder(d: Pick<Order, 'contact' | 'shipping' | 'payment'>, items: CartItem[]) {
      const lines = items.flatMap((c) => {
        const p = product(c.productId)
        return p ? [{ productId: p.id, name: `${p.name} — ${p.color}`, img: p.front, size: c.size, qty: c.qty, price: p.price }] : []
      })
      const subtotal = lines.reduce((n, l) => n + l.price * l.qty, 0)
      const id = `FRY-${Date.now().toString(36).slice(-4).toUpperCase()}`
      const order: Order = {
        id, userId: s.session.userId!, items: lines, ...d, subtotal, total: subtotal + d.shipping.cost,
        status: 'menunggu_pembayaran', history: [{ status: 'menunggu_pembayaran', at: now() }], reviewed: [], createdAt: now(),
      }
      setS((st) => ({
        ...st,
        orders: [order, ...st.orders],
        // reserve stock
        products: st.products.map((p) => {
          const taken = lines.filter((l) => l.productId === p.id)
          if (!taken.length) return p
          const stock = { ...p.stock }
          taken.forEach((l) => (stock[l.size] = Math.max(0, stock[l.size] - l.qty)))
          return { ...p, stock }
        }),
        carts: { ...st.carts, [order.userId]: (st.carts[order.userId] ?? []).filter((c) => !items.includes(c)) },
      }))
      return id
    },
    markPaid: (id: string) => patchOrder(id, (o) => pushStatus(o, 'menunggu_verifikasi')),
    markReceived: (id: string) => patchOrder(id, (o) => pushStatus(o, 'diterima')),
    addReview(orderId: string, productId: string, rating: number, text: string) {
      const r: Review = { id: uid('RV'), productId, orderId, userId: user!.id, userName: user!.name.split(' ')[0] + ' ' + (user!.name.split(' ')[1]?.[0] ?? '') + '.', rating, text, createdAt: now() }
      setS((st) => ({
        ...st,
        reviews: [r, ...st.reviews],
        orders: st.orders.map((o) => (o.id === orderId ? { ...o, reviewed: [...o.reviewed, productId] } : o)),
      }))
    },
    requestReturn(orderId: string, reason: string, detail: string) {
      const r: ReturnReq = { id: `RT-${Date.now().toString().slice(-4)}`, orderId, userId: user!.id, reason, detail, status: 'diajukan', history: [{ status: 'diajukan', at: now() }], createdAt: now() }
      setS((st) => ({ ...st, returns: [r, ...st.returns] }))
    },

    // ---------- Admin ----------
    saveProduct(p: Product) {
      setS((st) => ({ ...st, products: st.products.some((x) => x.id === p.id) ? st.products.map((x) => (x.id === p.id ? p : x)) : [p, ...st.products] }))
    },
    deleteProduct: (id: string) => setS((st) => ({ ...st, products: st.products.filter((p) => p.id !== id) })),
    verifyPayment: (id: string, ok: boolean) =>
      patchOrder(id, (o) => (ok ? pushStatus(o, 'diproses', 'Pembayaran terverifikasi') : pushStatus(o, 'menunggu_pembayaran', 'Bukti pembayaran ditolak'))),
    setOrderStatus: (id: string, status: OrderStatus, note?: string) => patchOrder(id, (o) => pushStatus(o, status, note)),
    setResi: (id: string, courier: string, resi: string) =>
      patchOrder(id, (o) => {
        const next = { ...o, courier, resi }
        return o.status === 'diproses' ? pushStatus(next, 'dikirim', `${courier} · ${resi}`) : next
      }),
    setReturnStatus: (id: string, status: ReturnStatus, note?: string) =>
      setS((st) => ({ ...st, returns: st.returns.map((r) => (r.id === id ? { ...r, status, note: note ?? r.note, history: [...r.history, { status, at: now(), note }] } : r)) })),
    replyReview: (id: string, reply: string) => setS((st) => ({ ...st, reviews: st.reviews.map((r) => (r.id === id ? { ...r, reply } : r)) })),
    toggleReview: (id: string) => setS((st) => ({ ...st, reviews: st.reviews.map((r) => (r.id === id ? { ...r, hidden: !r.hidden } : r)) })),
  }
}

type Store = ReturnType<typeof useStoreValue>
const Ctx = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const value = useStoreValue()
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export function useStore() {
  const v = useContext(Ctx)
  if (!v) throw new Error('useStore must be used inside StoreProvider')
  return v
}

export function useRating(productId: string) {
  const { reviews } = useStore()
  return useMemo(() => {
    const list = reviews.filter((r) => r.productId === productId && !r.hidden)
    return { count: list.length, avg: list.length ? list.reduce((n, r) => n + r.rating, 0) / list.length : 0, list }
  }, [reviews, productId])
}
