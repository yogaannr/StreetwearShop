import { useEffect, useMemo, useRef, useState } from 'react'
import { Icon, ProductCard, Section, StockLabel, btn, useBuy } from '../components/ui'
import { LOOKS, SIZES, type Product, type Size } from '../lib/data'
import { rp } from '../lib/format'
import { Link, useRoute } from '../lib/router'
import { useStore } from '../lib/store'


export default function Home() {
  const [active, setActive] = useState<Product | null>(null)
  const { products } = useStore()
  const route = useRoute()
  const section = route.query.get('s')

  // Header links like "Garment Rail" / "Lookbook" land here with ?s=… and scroll to that section.
  useEffect(() => {
    if (!section) return
    const t = setTimeout(() => document.querySelector(`[data-section="${section}"]`)?.scrollIntoView({ behavior: 'smooth', block: 'start' }), 60)
    return () => clearTimeout(t)
  }, [section])

  const latest = useMemo(() => [...products].sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4), [products])
  const featured = useMemo(() => products.filter((p) => p.featured).slice(0, 4), [products])

  return (
    <>
      <RailHero onOpen={setActive} />
      <ProductRow label="Baru masuk" title="Produk terbaru" items={latest} />
      <Lookbook />
      <ProductRow label="Pilihan studio" title="Produk unggulan" items={featured} />
      {active && <QuickView product={active} onClose={() => setActive(null)} />}
    </>
  )
}

function ProductRow({ label, title, items }: { label: string; title: string; items: Product[] }) {
  return (
    <section className="border-t border-[#E2E2E0] py-16 md:py-20">
      <Section>
        <div className="flex items-end justify-between gap-4">
          <div>
            <div className="micro text-[#767676]">{label}</div>
            <h2 className="mt-2 text-3xl font-light tracking-tight md:text-4xl">{title}</h2>
          </div>
          <Link to="/katalog" className="group flex items-center gap-2 text-[12px]">
            Lihat semua <span className="transition-transform group-hover:translate-x-1">{Icon.arrowR}</span>
          </Link>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
          {items.map((p, i) => <ProductCard key={p.id} p={p} delay={i * 60} />)}
        </div>
      </Section>
    </section>
  )
}

const TURN_OUT = 380
const TURN_IN = 620

function RailHero({ onOpen }: { onOpen: (p: Product) => void }) {
  const { products } = useStore()
  const RAIL = useMemo(() => products.filter((p) => p.side), [products])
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
    <section id="rail" data-section="rail" className="relative flex min-h-[calc(100vh-4rem)] flex-col overflow-hidden">
      <div className="anim-rise flex items-center justify-center gap-3 pt-12 md:pt-16">
        <span className="micro font-medium">New Collection</span>
        <span className="h-3 w-px bg-[#E2E2E0]" />
        <span className="micro text-[#767676]">Premium Streetwear</span>
      </div>
      <h1 className="anim-rise mx-auto mt-5 max-w-xl px-6 text-center text-3xl font-light tracking-tight md:text-5xl" style={{ animationDelay: '80ms' }}>
        The Garment Rail
      </h1>
      <p className="mx-auto mt-3 max-w-sm px-6 text-center text-[13px] text-[#767676]">Arahkan kursor untuk membuka pakaian. Klik untuk melihat detail.</p>

      <div className="relative mt-10 flex-1 md:mt-14">
        <div className="no-scrollbar overflow-x-auto overflow-y-hidden">
          <div className="relative w-max min-w-full px-[calc(var(--h)*0.5)] pb-24 [--h:clamp(240px,40vh,380px)]">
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
                      width: 'calc(var(--h) * 0.19)',
                      height: 'var(--h)',
                      zIndex: open ? 20 : 1,
                      animationDelay: `${200 + i * 70}ms`,
                    }}
                    aria-label={`${p.name} ${p.color} ${rp(p.price)}`}
                  >
                    <div
                      className="absolute inset-0 transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] will-change-transform"
                      style={{ transform: `translateX(calc(var(--h) * ${shift * 0.3}))` }}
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
                            src={p.side}
                            alt=""
                            draggable={false}
                            className="absolute left-1/2 top-0 h-full max-w-none object-contain will-change-transform"
                            style={{
                              width: `calc(var(--h) * ${p.sideRatio ?? 0.32})`,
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
                            src={p.front}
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
            <div className="micro text-[#767676]">{hovered?.color ?? ''}</div>
            <div className="mt-1 text-[13px]">
              {hovered?.name} <span className="text-[#767676]">— {hovered ? rp(hovered.price) : ''}</span>
            </div>
          </div>
        </div>
        <div className="absolute bottom-8 right-6 hidden text-right md:right-10 md:block">
          <div className="micro text-[#767676]">{RAIL.length} Pieces · FW26</div>
        </div>
      </div>
    </section>
  )
}

function QuickView({ product, onClose }: { product: Product; onClose: () => void }) {
  const [view, setView] = useState<'front' | 'side'>('front')
  const firstInStock = SIZES.find((s) => product.stock[s] > 0) ?? 'M'
  const [size, setSize] = useState<Size>(product.stock.L > 0 ? 'L' : firstInStock)
  const buy = useBuy()
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', k)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', k)
      document.body.style.overflow = ''
    }
  }, [onClose])
  const src = view === 'side' && product.side ? product.side : product.front
  return (
    <div className="anim-fade fixed inset-0 z-50 bg-[#111111]/20 backdrop-blur-[2px]" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="anim-rise absolute inset-0 grid overflow-y-auto bg-[#F5F5F3] md:inset-6 md:grid-cols-[1.4fr_1fr] md:rounded-2xl md:shadow-2xl">
        <button onClick={onClose} className="absolute right-5 top-5 z-10 flex items-center gap-2 text-[12px] text-[#767676] transition-colors hover:text-[#111111]">
          Tutup <span className="text-base leading-none">✕</span>
        </button>
        <div className="relative flex min-h-[55vh] items-start justify-center overflow-hidden">
          <div className="absolute left-1/2 top-0 h-10 w-px bg-[#9c9c9a]" />
          <img key={src} src={src} alt={`${product.name} ${view}`} className="anim-fade mt-10 h-[min(78vh,640px)] w-auto max-w-[85%] object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.12)]" />
          <div className="micro absolute bottom-6 left-6 text-[#767676]">{view === 'front' ? 'Tampak depan' : 'Tampak samping'}</div>
        </div>
        <div className="flex flex-col justify-center border-t border-[#E2E2E0] bg-white px-8 py-12 md:border-l md:border-t-0 md:px-14">
          <div className="flex items-center justify-between">
            <div className="micro text-[#767676]">FW26 · {product.color}</div>
            <StockLabel p={product} size={size} />
          </div>
          <h2 className="mt-3 text-2xl font-light tracking-tight">{product.name}</h2>
          <div className="mt-1 text-[14px] text-[#767676]">{rp(product.price)}</div>
          {product.side && (
            <div className="mt-8 flex gap-5 border-b border-[#E2E2E0]">
              {(['front', 'side'] as const).map((v) => (
                <button key={v} onClick={() => setView(v)} className={`relative pb-2 text-[12px] transition-colors ${view === v ? 'text-[#111111]' : 'text-[#767676] hover:text-[#111111]'}`}>
                  {v === 'front' ? 'Depan' : 'Samping'}
                  <span className={`absolute -bottom-px left-0 h-px bg-[#111111] transition-all duration-300 ${view === v ? 'w-full' : 'w-0'}`} />
                </button>
              ))}
            </div>
          )}
          <div className="micro mt-8 text-[#767676]">Ukuran</div>
          <div className="mt-3 flex gap-2.5">
            {SIZES.map((s) => {
              const out = product.stock[s] === 0
              return (
                <button
                  key={s}
                  disabled={out}
                  onClick={() => setSize(s)}
                  className={`grid size-10 place-items-center rounded-full border text-[11px] transition-all duration-200 disabled:cursor-not-allowed disabled:text-[#c4c4c2] disabled:line-through ${size === s ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E2E2E0] hover:border-[#111111]'}`}
                >
                  {s}
                </button>
              )
            })}
          </div>
          <button onClick={() => buy(product.id, size) && onClose()} disabled={product.stock[size] === 0} className={`${btn.grey} mt-8 w-full`}>
            Tambah ke keranjang
          </button>
          <div className="mt-5 flex items-center justify-between border-t border-[#E2E2E0] pt-4 text-[12px]">
            <span className="text-[#767676]">Retur gratis · 7 hari</span>
            <Link to={`/produk/${product.id}`} onClick={onClose} className="underline-offset-4 hover:underline">Lihat halaman produk</Link>
          </div>
        </div>
      </div>
    </div>
  )
}

function Lookbook() {
  const { product } = useStore()
  const buy = useBuy()
  const [idx, setIdx] = useState(0)
  const [drawer, setDrawer] = useState(false)
  const n = LOOKS.length
  const go = (d: number) => setIdx((i) => (i + d + n) % n)
  const look = LOOKS[idx]
  const items = look.items.map((id) => product(id)).filter((p): p is Product => !!p)
  const total = items.reduce((s, i) => s + i.price, 0)
  const pick = (p: Product): Size => (p.stock.M > 0 ? 'M' : (SIZES.find((s) => p.stock[s] > 0) ?? 'M'))
  const addAll = () => {
    for (const p of items) if (!buy(p.id, pick(p))) return
  }

  const panel = (
    <div className="flex h-full flex-col">
      <div className="flex items-center justify-between border-b border-[#E2E2E0] pb-4">
        <h3 className="text-[14px] font-medium">In this look</h3>
        <span className="micro text-[#767676]">{items.length} Item</span>
      </div>
      <ul key={idx} className="flex-1">
        {items.map((it, i) => (
          <li key={it.id} className="anim-rise flex items-center gap-4 border-b border-[#E2E2E0] py-4" style={{ animationDelay: `${i * 70}ms` }}>
            <Link to={`/produk/${it.id}`} className="grid size-16 shrink-0 place-items-center rounded-md bg-[#F5F5F3]">
              <img src={it.front} alt="" className="h-14 object-contain" />
            </Link>
            <div className="min-w-0 flex-1">
              <div className="micro text-[#767676]">{it.color}</div>
              <div className="mt-0.5 truncate text-[13px]">{it.name}</div>
              <div className="text-[12px] text-[#767676]">{rp(it.price)} · {pick(it)}</div>
            </div>
            <button onClick={() => buy(it.id, pick(it))} aria-label={`Tambah ${it.name}`} className="grid size-8 place-items-center rounded-full border border-[#E2E2E0] transition-all hover:border-[#111111] hover:bg-[#111111] hover:text-white">
              {Icon.plus}
            </button>
          </li>
        ))}
      </ul>
      <div className="pt-5">
        <div className="flex items-end justify-between">
          <div>
            <div className="text-[12px]">Complete the look</div>
            <div className="text-[11px] text-[#767676]">Paket {items.length} item</div>
          </div>
          <div className="text-[13px]">{rp(total)}</div>
        </div>
        <button onClick={addAll} className={`${btn.dark} mt-4 w-full`}>Tambah semua ke keranjang</button>
      </div>
    </div>
  )

  return (
    <section id="look" data-section="look" className="relative scroll-mt-16 border-t border-[#E2E2E0] lg:grid lg:min-h-screen lg:grid-cols-[1fr_340px]">
      <div className="relative flex flex-col overflow-hidden px-6 pb-10 pt-12 md:px-10">
        <div className="flex items-end justify-between">
          <div>
            <div className="micro text-[#767676]">Lookbook · FW26</div>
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
                <img src={l.img} alt={l.title} draggable={false} className="mx-auto h-full w-auto max-w-none" style={FEATHER} />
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
            <button onClick={() => go(-1)} aria-label="Sebelumnya" className="grid size-10 place-items-center rounded-full border border-[#E2E2E0] transition-colors hover:border-[#111111]">{Icon.arrowL}</button>
            <button onClick={() => go(1)} aria-label="Berikutnya" className="grid size-10 place-items-center rounded-full border border-[#E2E2E0] transition-colors hover:border-[#111111]">{Icon.arrowR}</button>
          </div>
        </div>
      </div>

      <aside className="hidden border-l border-[#E2E2E0] bg-white lg:block">
        <div className="sticky top-16 h-[calc(100vh-4rem)] p-6">{panel}</div>
      </aside>

      <button onClick={() => setDrawer(true)} className="fixed bottom-5 right-5 z-30 rounded-full bg-[#111111] px-5 py-3 text-[12px] text-white shadow-lg lg:hidden">
        In this look · {items.length}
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

// Feather all four edges so the photo's studio backdrop dissolves into the page
const FEATHER_MASK = 'linear-gradient(to right, transparent, #000 22%, #000 78%, transparent), linear-gradient(to bottom, transparent, #000 10%, #000 86%, transparent)'
const FEATHER = { maskImage: FEATHER_MASK, maskComposite: 'intersect', WebkitMaskImage: FEATHER_MASK, WebkitMaskComposite: 'source-in' } as React.CSSProperties
