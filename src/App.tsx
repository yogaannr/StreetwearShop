import { useEffect, useRef, useState } from 'react'
import Garment, { type GarmentKind } from './Garment'

// `img` refers to /rail/{img}-side.webp (folded on rail) and /rail/{img}-front.webp (opened)
type Product = { id: string; name: string; price: number; img: string; tag: string; sideRatio: number }

const RAIL: Product[] = [
  { id: 'p1', name: 'Heavyweight Hoodie', price: 199, img: 'hoodie0', tag: 'Black', sideRatio: 0.31 },
  { id: 'p2', name: 'Buffalo Check Flannel', price: 128, img: 'flannel0', tag: 'Red', sideRatio: 0.36 },
  { id: 'p3', name: 'Boxy Tee', price: 68, img: 'tee2', tag: 'Cream', sideRatio: 0.32 },
  { id: 'p4', name: 'Heavyweight Hoodie', price: 199, img: 'hoodie1', tag: 'Forest', sideRatio: 0.31 },
  { id: 'p5', name: 'Overshirt Flannel', price: 128, img: 'flannel1', tag: 'Cobalt', sideRatio: 0.35 },
  { id: 'p6', name: 'Boxy Tee', price: 68, img: 'tee0', tag: 'Black', sideRatio: 0.32 },
  { id: 'p7', name: 'Loopback Hoodie', price: 179, img: 'grey0', tag: 'Heather', sideRatio: 0.3 },
  { id: 'p8', name: 'Boxy Tee', price: 68, img: 'tee3', tag: 'Navy', sideRatio: 0.32 },
  { id: 'p9', name: 'Field Flannel', price: 128, img: 'flannel2', tag: 'Olive', sideRatio: 0.36 },
  { id: 'p10', name: 'Heavyweight Hoodie', price: 199, img: 'hoodie2', tag: 'Bone', sideRatio: 0.31 },
  { id: 'p11', name: 'Boxy Tee', price: 68, img: 'tee1', tag: 'Forest', sideRatio: 0.32 },
  { id: 'p12', name: 'Workwear Flannel', price: 128, img: 'flannel3', tag: 'Earth', sideRatio: 0.35 },
  { id: 'p13', name: 'Heavyweight Hoodie', price: 199, img: 'hoodie3', tag: 'Navy', sideRatio: 0.31 },
]

type LookItem = { name: string; cat: string; price: number; kind: GarmentKind | 'sneaker'; color: string; img?: string }
const LOOKS: { img: string; title: string; items: LookItem[] }[] = [
  {
    img: '/looks/look1.webp',
    title: 'Look 01 — Off Duty',
    items: [
      { name: 'Hoodie Black', cat: 'Top', price: 199, kind: 'hoodie', color: '#1b1b1b', img: 'hoodie0' },
      { name: 'Court Low Retro', cat: 'Sneakers', price: 149, kind: 'sneaker', color: '#eeeeec' },
      { name: 'Boxy Tee Black', cat: 'Tee', price: 68, kind: 'tee', color: '#222222', img: 'tee0' },
    ],
  },
  {
    img: '/looks/look2.webp',
    title: 'Look 02 — Atelier',
    items: [
      { name: 'Brushed Crewneck', cat: 'Knit', price: 149, kind: 'crew', color: '#5a2a2a' },
      { name: 'Tailored Pleat Trouser', cat: 'Bottom', price: 210, kind: 'trouser', color: '#6e6e6c' },
      { name: 'Derby Black', cat: 'Shoes', price: 220, kind: 'sneaker', color: '#1b1b1b' },
    ],
  },
  {
    img: '/looks/look3.webp',
    title: 'Look 03 — Forest',
    items: [
      { name: 'Heavyweight Hoodie', cat: 'Top', price: 199, kind: 'hoodie', color: '#2f5d44', img: 'hoodie1' },
      { name: 'Wide Trouser Cream', cat: 'Bottom', price: 180, kind: 'trouser', color: '#e4dcc8' },
      { name: 'Court Low Retro', cat: 'Sneakers', price: 149, kind: 'sneaker', color: '#eeeeec' },
    ],
  },
]

const fmt = (n: number) => `$${n.toFixed(2)}`

function Sneaker({ color, className }: { color: string; className?: string }) {
  return (
    <svg viewBox="0 0 120 60" className={className} aria-hidden>
      <path d="M8 40 q2 -18 18 -22 l20 -6 q8 10 24 12 l30 8 q12 4 12 12 v4 H8 Z" fill={color} stroke="#bdbdbb" />
      <path d="M8 48 h104 v6 H8 Z" fill="#d9d9d7" />
      <path d="M40 22 l8 8 M48 18 l8 9 M56 17 l7 8" stroke="#999" strokeWidth="1.5" />
    </svg>
  )
}

function Thumb({ item }: { item: LookItem }) {
  return (
    <div className="grid size-16 shrink-0 place-items-center rounded-md bg-[#F5F5F3]">
      {item.img ? (
        <img src={`/rail/${item.img}-front.webp`} alt="" className="h-14 object-contain" />
      ) : item.kind === 'sneaker' ? (
        <Sneaker color={item.color} className="w-12" />
      ) : (
        <Garment kind={item.kind} color={item.color} className="h-14" />
      )}
    </div>
  )
}

const Icon = {
  search: <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6"><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></svg>,
  user: <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5"><circle cx="12" cy="8" r="4" /><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6" /></svg>,
  bag: <svg viewBox="0 0 24 24" className="size-[18px]" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 8h14l-1 13H6Z" /><path d="M9 8V6a3 3 0 0 1 6 0v2" /></svg>,
  plus: <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="1.6"><path d="M12 5v14M5 12h14" /></svg>,
  arrowL: <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M19 12H5m6-6-6 6 6 6" /></svg>,
  arrowR: <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.5"><path d="M5 12h14m-6-6 6 6-6 6" /></svg>,
}

export default function App() {
  const [cart, setCart] = useState(0)
  const [toast, setToast] = useState<string | null>(null)
  const [active, setActive] = useState<Product | null>(null)

  const add = (n: number, label: string) => {
    setCart((c) => c + n)
    setToast(label)
  }
  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2200)
    return () => clearTimeout(t)
  }, [toast])

  return (
    <div className="min-h-screen bg-[#F5F5F3] font-sans text-[#111111]">
      <Header cart={cart} />
      <RailHero onOpen={setActive} />
      <Lookbook onAdd={add} />
      <footer className="flex flex-col items-center justify-between gap-3 border-t border-[#E2E2E0] px-6 py-10 text-[#767676] md:flex-row md:px-10">
        <span className="micro">No Season Studio — Premium Streetwear</span>
        <span className="micro">© 2025 · Shipping · Returns · Contact</span>
      </footer>
      {active && <QuickView product={active} onClose={() => setActive(null)} onAdd={add} />}
      <div
        className={`fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-full bg-[#111111] px-5 py-3 text-xs text-white shadow-lg transition-all duration-500 ${toast ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
      >
        {toast} — added to cart
      </div>
    </div>
  )
}

function Header({ cart }: { cart: number }) {
  const links = ['Home', 'Collection', 'Garment Rail', 'Runway', 'Atelier']
  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E2E0]/70 bg-[#F5F5F3]/85 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-4 px-5 md:px-10">
        <a href="#" className="flex items-center gap-2.5">
          <span className="relative grid size-7 place-items-center">
            <span className="absolute inset-0 rounded-full border-[1.5px] border-[#111111]" />
            <span className="size-2.5 bg-[#111111]" />
          </span>
          <span className="text-[13px] font-semibold tracking-[0.18em]">NO SEASON</span>
        </a>
        <nav className="hidden items-center gap-8 lg:flex">
          {links.map((l, i) => (
            <a key={l} href={i === 3 ? '#look' : '#rail'} className={`group relative text-[12px] transition-colors ${i === 0 ? 'text-[#111111]' : 'text-[#767676] hover:text-[#111111]'}`}>
              {l}
              <span className={`absolute -bottom-1 left-0 h-px bg-[#111111] transition-all duration-300 ${i === 0 ? 'w-full' : 'w-0 group-hover:w-full'}`} />
            </a>
          ))}
        </nav>
        <div className="flex items-center gap-4">
          <label className="hidden items-center gap-2 rounded-full border border-[#E2E2E0] bg-white px-3.5 py-1.5 text-[#767676] transition-colors focus-within:border-[#111111] sm:flex">
            {Icon.search}
            <input placeholder="Search" className="w-28 bg-transparent text-[12px] text-[#111111] outline-none placeholder:text-[#767676]" />
          </label>
          <button aria-label="Account" className="transition-opacity hover:opacity-60">{Icon.user}</button>
          <button aria-label="Cart" className="relative transition-opacity hover:opacity-60">
            {Icon.bag}
            <span key={cart} className="anim-rise absolute -right-2 -top-1.5 grid size-4 place-items-center rounded-full bg-[#111111] text-[9px] text-white">{cart}</span>
          </button>
        </div>
      </div>
    </header>
  )
}

const TURN_OUT = 380
const TURN_IN = 620

function RailHero({ onOpen }: { onOpen: (p: Product) => void }) {
  const [hi, setHiRaw] = useState<number | null>(null)
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null)
  // Small hover intent delay so sweeping the cursor across the rail glides instead of twitching
  const setHi = (v: number | null) => {
    if (timer.current) clearTimeout(timer.current)
    timer.current = setTimeout(() => setHiRaw(v), v === null ? 120 : 70)
  }
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current) }, [])
  const hovered = hi === null ? null : RAIL[hi]
  return (
    <section id="rail" className="relative flex min-h-[calc(100vh-4rem)] flex-col overflow-hidden">
      <div className="anim-rise flex items-center justify-center gap-3 pt-12 md:pt-16">
        <span className="micro font-medium">New Collection</span>
        <span className="h-3 w-px bg-[#E2E2E0]" />
        <span className="micro text-[#767676]">Premium Streetwear</span>
      </div>
      <h1 className="anim-rise mx-auto mt-5 max-w-xl px-6 text-center text-3xl font-light tracking-tight md:text-5xl" style={{ animationDelay: '80ms' }}>
        The Garment Rail
      </h1>
      <p className="mx-auto mt-3 max-w-sm px-6 text-center text-[13px] text-[#767676]">Hover a piece to open it. Select to view details.</p>

      <div className="relative mt-10 flex-1 md:mt-14">
        <div className="no-scrollbar overflow-x-auto overflow-y-hidden">
          <div className="relative w-max min-w-full px-[calc(var(--h)*0.3)] pb-24 [--h:clamp(240px,40vh,380px)]">
            {/* metal rail */}
            <div className="absolute left-0 right-0 top-[3px] z-0 h-[5px] rounded-full bg-gradient-to-b from-[#dcdcda] via-[#9c9c9a] to-[#c6c6c4] shadow-[0_2px_3px_rgba(0,0,0,0.12)]" />
            <div className="relative z-[1] flex justify-center" onMouseLeave={() => setHi(null)}>
              {RAIL.map((p, i) => {
                const open = hi === i
                const shift = hi === null || open ? 0 : i < hi ? -1 : 1
                return (
                  <button
                    key={p.id}
                    onMouseEnter={() => setHi(i)}
                    onFocus={() => setHi(i)}
                    onBlur={() => setHi(null)}
                    onClick={() => onOpen(p)}
                    className="hanger-item rail-enter relative shrink-0 cursor-pointer outline-none"
                    style={{
                      width: 'calc(var(--h) * 0.34)',
                      height: 'var(--h)',
                      zIndex: open ? 20 : 1,
                      animationDelay: `${200 + i * 70}ms`,
                    }}
                    aria-label={`${p.name} ${p.tag} ${fmt(p.price)}`}
                  >
                    <div
                      className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
                      style={{ transform: `translateX(calc(var(--h) * ${shift * 0.22}))` }}
                    >
                      <div className="hanger-sway relative h-full w-full">
                        {/*
                          Two-phase turn on the hook axis so only one photo is ever visible:
                          the current view rotates until edge-on (90deg), then the other view
                          rotates in from edge-on. Reads as one continuous rotation.
                        */}
                        <div
                          className="absolute inset-0 transition-transform duration-[1000ms] ease-[cubic-bezier(0.22,1,0.36,1)]"
                          style={{ transformOrigin: '50% 0', transform: `scale(${open ? 1.03 : 1})` }}
                        >
                          <img
                            src={`/rail/${p.img}-side.webp`}
                            alt=""
                            draggable={false}
                            className="absolute left-1/2 top-0 h-full max-w-none object-contain will-change-transform"
                            style={{
                              width: `calc(var(--h) * ${p.sideRatio})`,
                              transformOrigin: '50% 0',
                              transform: `translateX(-50%) perspective(900px) rotateY(${open ? -88 : 0}deg)`,
                              opacity: open ? 0 : 1,
                              filter: `brightness(${open ? 0.7 : 1}) drop-shadow(0 14px 14px rgba(0,0,0,0.08))`,
                              transition: open
                                ? `transform ${TURN_OUT}ms cubic-bezier(0.5,0,0.75,0), filter ${TURN_OUT}ms ease-in, opacity 1ms linear ${TURN_OUT}ms`
                                : `transform ${TURN_IN}ms cubic-bezier(0.22,1,0.36,1) ${TURN_OUT}ms, filter ${TURN_IN}ms ease-out ${TURN_OUT}ms, opacity 1ms linear ${TURN_OUT}ms`,
                            }}
                          />
                          <img
                            src={`/rail/${p.img}-front.webp`}
                            alt=""
                            draggable={false}
                            className="absolute left-1/2 top-0 h-full max-w-none object-contain will-change-transform"
                            style={{
                              width: 'calc(var(--h) * 0.76)',
                              transformOrigin: '50% 0',
                              transform: `translateX(-50%) perspective(900px) rotateY(${open ? 0 : 88}deg)`,
                              opacity: open ? 1 : 0,
                              filter: `brightness(${open ? 1 : 0.7}) drop-shadow(0 24px 22px rgba(0,0,0,0.12))`,
                              transition: open
                                ? `transform ${TURN_IN}ms cubic-bezier(0.22,1,0.36,1) ${TURN_OUT}ms, filter ${TURN_IN}ms ease-out ${TURN_OUT}ms, opacity 1ms linear ${TURN_OUT}ms`
                                : `transform ${TURN_OUT}ms cubic-bezier(0.5,0,0.75,0), filter ${TURN_OUT}ms ease-in, opacity 1ms linear ${TURN_OUT}ms`,
                            }}
                          />
                        </div>
                      </div>
                    </div>
                  </button>
                )
              })}
            </div>
          </div>
        </div>

        <div className="pointer-events-none absolute bottom-8 left-6 md:left-10">
          <div className={`transition-all duration-500 ${hovered ? 'translate-y-0 opacity-100' : 'translate-y-2 opacity-0'}`}>
            <div className="micro text-[#767676]">{hovered?.tag ?? ''}</div>
            <div className="mt-1 text-[13px]">
              {hovered?.name} <span className="text-[#767676]">— {hovered ? fmt(hovered.price) : ''}</span>
            </div>
          </div>
        </div>
        <div className="absolute bottom-8 right-6 hidden text-right md:right-10 md:block">
          <div className="micro text-[#767676]">{RAIL.length} Pieces · FW25</div>
        </div>
      </div>
    </section>
  )
}

function QuickView({ product, onClose, onAdd }: { product: Product; onClose: () => void; onAdd: (n: number, l: string) => void }) {
  const [view, setView] = useState<'front' | 'side'>('front')
  const [size, setSize] = useState('L')
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = ''
    }
  }, [onClose])
  return (
    <div className="anim-fade fixed inset-0 z-50 bg-[#111111]/20 backdrop-blur-[2px]" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="anim-rise absolute inset-0 grid overflow-y-auto bg-[#F5F5F3] md:inset-6 md:grid-cols-[1.4fr_1fr] md:rounded-2xl md:shadow-2xl">
        <button onClick={onClose} className="absolute right-5 top-5 z-10 flex items-center gap-2 text-[12px] text-[#767676] transition-colors hover:text-[#111111]">
          Close <span className="text-base leading-none">✕</span>
        </button>
        <div className="relative flex min-h-[55vh] items-start justify-center overflow-hidden">
          <div className="absolute left-1/2 top-0 h-10 w-px bg-[#9c9c9a]" />
          <img
            key={view}
            src={`/rail/${product.img}-${view}.webp`}
            alt={`${product.name} ${view} view`}
            className="anim-fade mt-10 h-[min(78vh,640px)] w-auto max-w-[85%] object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.12)]"
          />
          <div className="micro absolute bottom-6 left-6 text-[#767676]">{view} view</div>
        </div>
        <div className="flex flex-col justify-center border-t border-[#E2E2E0] bg-white px-8 py-12 md:border-l md:border-t-0 md:px-14">
          <div className="micro text-[#767676]">FW25 · {product.tag}</div>
          <h2 className="mt-3 text-2xl font-light tracking-tight">{product.name}</h2>
          <div className="mt-1 text-[14px] text-[#767676]">{fmt(product.price)}</div>
          <div className="mt-8 flex gap-5 border-b border-[#E2E2E0]">
            {(['front', 'side'] as const).map((v) => (
              <button key={v} onClick={() => setView(v)} className={`relative pb-2 text-[12px] capitalize transition-colors ${view === v ? 'text-[#111111]' : 'text-[#767676] hover:text-[#111111]'}`}>
                {v}
                <span className={`absolute -bottom-px left-0 h-px bg-[#111111] transition-all duration-300 ${view === v ? 'w-full' : 'w-0'}`} />
              </button>
            ))}
          </div>
          <div className="micro mt-8 text-[#767676]">Size</div>
          <div className="mt-3 flex gap-2.5">
            {['S', 'M', 'L', 'XL'].map((s) => (
              <button
                key={s}
                onClick={() => setSize(s)}
                className={`grid size-10 place-items-center rounded-full border text-[11px] transition-all duration-200 ${size === s ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E2E2E0] hover:border-[#111111]'}`}
              >
                {s}
              </button>
            ))}
          </div>
          <button
            onClick={() => onAdd(1, `${product.name} (${size})`)}
            className="mt-8 w-full rounded-full bg-[#3a3a3a] py-3.5 text-[12px] font-medium tracking-wide text-white transition-all duration-300 hover:bg-[#111111] active:scale-[0.99]"
          >
            Add to cart
          </button>
          <div className="mt-5 flex items-center justify-between border-t border-[#E2E2E0] pt-4 text-[12px]">
            <span className="text-[#767676]">Free returns · 30 days</span>
            <a href="#" className="underline-offset-4 hover:underline">View product page</a>
          </div>
        </div>
      </div>
    </div>
  )
}

function Lookbook({ onAdd }: { onAdd: (n: number, l: string) => void }) {
  const [idx, setIdx] = useState(0)
  const [drawer, setDrawer] = useState(false)
  const n = LOOKS.length
  const go = (d: number) => setIdx((i) => (i + d + n) % n)
  const look = LOOKS[idx]
  const total = look.items.reduce((s, i) => s + i.price, 0)

  const panel = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#E2E2E0] pb-4">
        <h3 className="text-[14px] font-medium">In this look</h3>
        <span className="micro text-[#767676]">{look.items.length} Items</span>
      </div>
      <ul key={idx} className="flex-1">
        {look.items.map((it, i) => (
          <li key={it.name + i} className="anim-rise flex items-center gap-4 border-b border-[#E2E2E0] py-4" style={{ animationDelay: `${i * 70}ms` }}>
            <Thumb item={it} />
            <div className="min-w-0 flex-1">
              <div className="micro text-[#767676]">{it.cat}</div>
              <div className="mt-0.5 truncate text-[13px]">{it.name}</div>
              <div className="text-[12px] text-[#767676]">{fmt(it.price)}</div>
            </div>
            <button onClick={() => onAdd(1, it.name)} aria-label={`Add ${it.name}`} className="grid size-8 place-items-center rounded-full border border-[#E2E2E0] transition-all hover:border-[#111111] hover:bg-[#111111] hover:text-white">
              {Icon.plus}
            </button>
          </li>
        ))}
      </ul>
      <div className="pt-5">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[12px]">Complete the look</div>
            <div className="text-[11px] text-[#767676]">Bundle of {look.items.length} items</div>
          </div>
          <div className="text-[13px]">{fmt(total)}</div>
        </div>
        <button onClick={() => onAdd(look.items.length, look.title)} className="mt-4 w-full rounded-full bg-[#111111] py-3.5 text-[12px] font-medium text-white transition-all hover:bg-[#2a2a2a] active:scale-[0.99]">
          Add full look to cart
        </button>
      </div>
    </div>
  )

  return (
    <section id="look" className="relative border-t border-[#E2E2E0] lg:grid lg:min-h-screen lg:grid-cols-[1fr_340px]">
      <div className="relative flex flex-col overflow-hidden px-6 pb-10 pt-12 md:px-10">
        <div className="flex items-end justify-between">
          <div>
            <div className="micro text-[#767676]">Lookbook · FW25</div>
            <h2 className="mt-2 text-3xl font-light tracking-tight md:text-4xl">Try the Look</h2>
          </div>
          <div key={idx} className="anim-fade micro hidden text-[#767676] sm:block">{look.title}</div>
        </div>

        <div className="relative mt-6 h-[62vh] min-h-[440px] [perspective:1400px]">
          {LOOKS.map((l, i) => {
            let off = i - idx
            if (off > n / 2) off -= n
            if (off < -n / 2) off += n
            const center = off === 0
            return (
              <button
                key={l.img}
                onClick={() => !center && setIdx(i)}
                className="absolute left-1/2 top-0 h-full w-[min(48%,360px)] transition-all duration-[900ms] ease-[cubic-bezier(0.22,0.8,0.2,1)]"
                style={{
                  transform: `translateX(calc(-50% + ${off * 62}%)) translateZ(${center ? 0 : -260}px) scale(${center ? 1 : 0.78})`,
                  opacity: center ? 1 : 0.55,
                  filter: center ? 'none' : 'blur(1.5px) saturate(0.8)',
                  zIndex: center ? 10 : 5,
                  cursor: center ? 'default' : 'pointer',
                }}
                aria-label={l.title}
              >
                <img
                  src={l.img}
                  alt={l.title}
                  draggable={false}
                  className="mx-auto h-full w-auto max-w-none"
                  // Feather all four edges so the photo's studio backdrop dissolves into the page
                  style={{
                    maskImage: 'linear-gradient(to right, transparent, #000 22%, #000 78%, transparent), linear-gradient(to bottom, transparent, #000 10%, #000 86%, transparent)',
                    maskComposite: 'intersect',
                    WebkitMaskImage: 'linear-gradient(to right, transparent, #000 22%, #000 78%, transparent), linear-gradient(to bottom, transparent, #000 10%, #000 86%, transparent)',
                    WebkitMaskComposite: 'source-in',
                  }}
                />
              </button>
            )
          })}
        </div>

        <div className="mt-6 flex items-center justify-between">
          <div className="flex gap-2">
            {LOOKS.map((_, i) => (
              <button key={i} onClick={() => setIdx(i)} aria-label={`Look ${i + 1}`} className={`h-[3px] rounded-full transition-all duration-500 ${i === idx ? 'w-8 bg-[#111111]' : 'w-3 bg-[#cfcfcd] hover:bg-[#767676]'}`} />
            ))}
          </div>
          <div className="flex items-center gap-2">
            <span className="micro mr-2 text-[#767676]">0{idx + 1} / 0{n}</span>
            <button onClick={() => go(-1)} aria-label="Previous" className="grid size-10 place-items-center rounded-full border border-[#E2E2E0] transition-colors hover:border-[#111111]">{Icon.arrowL}</button>
            <button onClick={() => go(1)} aria-label="Next" className="grid size-10 place-items-center rounded-full border border-[#E2E2E0] transition-colors hover:border-[#111111]">{Icon.arrowR}</button>
          </div>
        </div>
      </div>

      <aside className="hidden border-l border-[#E2E2E0] bg-white lg:block">
        <div className="sticky top-16 h-[calc(100vh-4rem)] p-6">{panel}</div>
      </aside>

      {/* mobile drawer */}
      <button onClick={() => setDrawer(true)} className="fixed bottom-5 right-5 z-30 rounded-full bg-[#111111] px-5 py-3 text-[12px] text-white shadow-lg lg:hidden">
        In this look · {look.items.length}
      </button>
      <div className={`fixed inset-0 z-50 lg:hidden ${drawer ? '' : 'pointer-events-none'}`}>
        <div onClick={() => setDrawer(false)} className={`absolute inset-0 bg-black/20 transition-opacity duration-300 ${drawer ? 'opacity-100' : 'opacity-0'}`} />
        <div className={`absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-2xl bg-white p-6 transition-transform duration-500 ease-[cubic-bezier(0.22,0.8,0.2,1)] ${drawer ? 'translate-y-0' : 'translate-y-full'}`}>
          <div className="mx-auto mb-4 h-1 w-10 rounded-full bg-[#E2E2E0]" />
          {panel}
        </div>
      </div>
    </section>
  )
}
