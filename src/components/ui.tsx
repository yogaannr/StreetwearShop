import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from 'react'
import { ORDER_STATUS, RETURN_STATUS, SIZES, type OrderStatus, type Product, type ReturnStatus, type Size } from '../lib/data'
import { rp } from '../lib/format'
import { Link, currentPath, navigate } from '../lib/router'
import { useRating, useStore } from '../lib/store'

const s = (d: string, cls = 'size-4', w = 1.5) => (
  <svg viewBox="0 0 24 24" className={cls} fill="none" stroke="currentColor" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d={d} />
  </svg>
)
export const Icon = {
  search: s('M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14Zm9 2-4-4', 'size-3.5', 1.6),
  user: s('M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm-8 9c1.5-4 4.5-6 8-6s6.5 2 8 6', 'size-[18px]'),
  bag: s('M5 8h14l-1 13H6ZM9 8V6a3 3 0 0 1 6 0v2', 'size-[18px]'),
  plus: s('M12 5v14M5 12h14', 'size-3.5', 1.6),
  minus: s('M5 12h14', 'size-3.5', 1.6),
  arrowL: s('M19 12H5m6-6-6 6 6 6'),
  arrowR: s('M5 12h14m-6-6 6 6-6 6'),
  close: s('M6 6l12 12M18 6 6 18'),
  menu: s('M4 7h16M4 12h16M4 17h16', 'size-5'),
  trash: s('M4 7h16M9 7V4h6v3m-8 0 1 13h8l1-13', 'size-4'),
  check: s('m5 12 5 5 9-10', 'size-4', 1.8),
  truck: s('M3 6h11v10H3zM14 10h4l3 3v3h-7M7 19a2 2 0 1 0 0-4 2 2 0 0 0 0 4Zm10 0a2 2 0 1 0 0-4 2 2 0 0 0 0 4Z'),
  chat: s('M4 5h16v11H8l-4 4Z'),
  ig: s('M7 3h10a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4V7a4 4 0 0 1 4-4Zm5 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Zm5-9.5h.01'),
}

export const btn = {
  dark: 'inline-flex items-center justify-center gap-2 rounded-full bg-[#111111] px-6 py-3.5 text-[12px] font-medium text-white transition-all duration-300 hover:bg-[#2a2a2a] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#bdbdbb]',
  grey: 'inline-flex items-center justify-center gap-2 rounded-full bg-[#3a3a3a] px-6 py-3.5 text-[12px] font-medium text-white transition-all duration-300 hover:bg-[#111111] active:scale-[0.99] disabled:cursor-not-allowed disabled:bg-[#bdbdbb]',
  line: 'inline-flex items-center justify-center gap-2 rounded-full border border-[#E2E2E0] bg-white px-5 py-3 text-[12px] font-medium transition-colors hover:border-[#111111] disabled:opacity-40',
  small: 'inline-flex items-center justify-center gap-1.5 rounded-full border border-[#E2E2E0] bg-white px-3.5 py-1.5 text-[11px] font-medium transition-colors hover:border-[#111111] disabled:opacity-40',
}

const inputCls = 'w-full rounded-xl border border-[#E2E2E0] bg-white px-4 py-3 text-[13px] outline-none transition-colors placeholder:text-[#a5a5a3] focus:border-[#111111]'

export function Field({ label, hint, ...p }: InputHTMLAttributes<HTMLInputElement> & { label: string; hint?: string }) {
  return (
    <label className="block">
      <span className="micro mb-2 block text-[#767676]">{label}</span>
      <input {...p} className={inputCls} />
      {hint && <span className="mt-1.5 block text-[11px] text-[#767676]">{hint}</span>}
    </label>
  )
}
export function Area({ label, ...p }: TextareaHTMLAttributes<HTMLTextAreaElement> & { label: string }) {
  return (
    <label className="block">
      <span className="micro mb-2 block text-[#767676]">{label}</span>
      <textarea {...p} className={`${inputCls} min-h-24 resize-y`} />
    </label>
  )
}
export function Select({ label, children, ...p }: SelectHTMLAttributes<HTMLSelectElement> & { label?: string }) {
  const el = (
    <select {...p} className={`${inputCls} appearance-none bg-[url('data:image/svg+xml;utf8,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 24 24%22 fill=%22none%22 stroke=%22%23767676%22 stroke-width=%221.6%22><path d=%22m6 9 6 6 6-6%22/></svg>')] bg-[length:16px] bg-[right_14px_center] bg-no-repeat pr-10`}>
      {children}
    </select>
  )
  if (!label) return el
  return (
    <label className="block">
      <span className="micro mb-2 block text-[#767676]">{label}</span>
      {el}
    </label>
  )
}

export function Choice({ active, onClick, title, sub, right }: { active: boolean; onClick: () => void; title: string; sub?: string; right?: string }) {
  return (
    <button type="button" onClick={onClick} className={`flex w-full items-center gap-4 rounded-xl border px-4 py-3.5 text-left transition-all ${active ? 'border-[#111111] bg-white' : 'border-[#E2E2E0] bg-white/60 hover:border-[#bdbdbb]'}`}>
      <span className={`grid size-4 shrink-0 place-items-center rounded-full border ${active ? 'border-[#111111]' : 'border-[#cfcfcd]'}`}>
        {active && <span className="size-2 rounded-full bg-[#111111]" />}
      </span>
      <span className="flex-1">
        <span className="block text-[13px]">{title}</span>
        {sub && <span className="block text-[11px] text-[#767676]">{sub}</span>}
      </span>
      {right && <span className="text-[12px]">{right}</span>}
    </button>
  )
}

const tone: Record<string, string> = {
  menunggu_pembayaran: 'bg-[#FFF4E0] text-[#8a5a00]',
  menunggu_verifikasi: 'bg-[#EEF0FF] text-[#3b45a0]',
  diproses: 'bg-[#EEF0FF] text-[#3b45a0]',
  dikirim: 'bg-[#E8F3FF] text-[#1f5c99]',
  diterima: 'bg-[#E7F4EC] text-[#24653d]',
  dibatalkan: 'bg-[#F4F4F2] text-[#767676]',
  diajukan: 'bg-[#FFF4E0] text-[#8a5a00]',
  disetujui: 'bg-[#E7F4EC] text-[#24653d]',
  ditolak: 'bg-[#FCEBEB] text-[#9b2c2c]',
  selesai: 'bg-[#E7F4EC] text-[#24653d]',
}
export function Badge({ status }: { status: OrderStatus | ReturnStatus }) {
  const label = (ORDER_STATUS as Record<string, string>)[status] ?? (RETURN_STATUS as Record<string, string>)[status]
  return <span className={`inline-flex items-center rounded-full px-2.5 py-1 text-[10px] font-medium tracking-wide ${tone[status]}`}>{label}</span>
}

export function Stars({ value, size = 'size-3' }: { value: number; size?: string }) {
  return (
    <span className="inline-flex gap-0.5" aria-label={`${value.toFixed(1)} dari 5`}>
      {[1, 2, 3, 4, 5].map((i) => (
        <svg key={i} viewBox="0 0 24 24" className={size} fill={i <= Math.round(value) ? '#111111' : '#d9d9d7'} aria-hidden>
          <path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z" />
        </svg>
      ))}
    </span>
  )
}

export const totalStock = (p: Product) => SIZES.reduce((n, sz) => n + p.stock[sz], 0)
export function StockLabel({ p, size }: { p: Product; size?: Size }) {
  const n = size ? p.stock[size] : totalStock(p)
  if (n === 0) return <span className="micro text-[#9b2c2c]">Stok habis</span>
  if (n <= 3) return <span className="micro text-[#8a5a00]">Sisa {n}</span>
  return <span className="micro text-[#24653d]">Stok tersedia</span>
}

export function ProductCard({ p, delay = 0 }: { p: Product; delay?: number }) {
  const { avg, count } = useRating(p.id)
  const out = totalStock(p) === 0
  return (
    <Link to={`/produk/${p.id}`} className="anim-rise group block" style={{ animationDelay: `${delay}ms` }}>
      <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#ECECEA]">
        <img src={p.front} alt={`${p.name} ${p.color}`} className={`absolute inset-0 m-auto h-[86%] w-[86%] object-contain transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] ${p.side ? 'group-hover:scale-95 group-hover:opacity-0' : 'group-hover:scale-[1.04]'}`} />
        {p.side && (
          <img src={p.side} alt="" className="absolute inset-0 m-auto h-[86%] w-[86%] scale-105 object-contain opacity-0 transition-all duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-100 group-hover:opacity-100" />
        )}
        <div className="absolute left-3 top-3 flex gap-1.5">
          {p.isNew && <span className="micro rounded-full bg-white px-2.5 py-1">Baru</span>}
          {out && <span className="micro rounded-full bg-[#111111] px-2.5 py-1 text-white">Habis</span>}
        </div>
      </div>
      <div className="mt-3 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <div className="micro text-[#767676]">{p.color}</div>
          <div className="mt-0.5 truncate text-[13px]">{p.name}</div>
          {count > 0 && (
            <div className="mt-1 flex items-center gap-1.5 text-[11px] text-[#767676]">
              <Stars value={avg} /> {avg.toFixed(1)}
            </div>
          )}
        </div>
        <div className="shrink-0 text-[13px]">{rp(p.price)}</div>
      </div>
    </Link>
  )
}

export function PageHead({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    <div className="anim-rise flex flex-wrap items-end justify-between gap-4 pb-8">
      <div>
        <div className="micro text-[#767676]">{label}</div>
        <h1 className="mt-2 text-3xl font-light tracking-tight md:text-4xl">{title}</h1>
      </div>
      {children}
    </div>
  )
}

export function Empty({ title, text, action }: { title: string; text: string; action?: ReactNode }) {
  return (
    <div className="anim-rise flex flex-col items-center rounded-2xl border border-dashed border-[#E2E2E0] px-6 py-16 text-center">
      <div className="text-[15px]">{title}</div>
      <p className="mt-1 max-w-sm text-[13px] text-[#767676]">{text}</p>
      {action && <div className="mt-6">{action}</div>}
    </div>
  )
}

export function Breadcrumb({ items }: { items: [string, string?][] }) {
  return (
    <nav className="micro mb-6 flex flex-wrap items-center gap-2 text-[#767676]">
      {items.map(([label, to], i) => (
        <span key={label} className="flex items-center gap-2">
          {i > 0 && <span>/</span>}
          {to ? <Link to={to} className="transition-colors hover:text-[#111111]">{label}</Link> : <span className="text-[#111111]">{label}</span>}
        </span>
      ))}
    </nav>
  )
}

/** Cart / buy-now actions require a buyer account; guests are sent to login and returned here afterwards. */
export function useBuy() {
  const store = useStore()
  return (productId: string, size: Size, qty = 1, buyNow = false) => {
    if (!store.user) {
      store.notify('Masuk dulu untuk berbelanja')
      navigate(`/masuk?next=${encodeURIComponent(currentPath())}`)
      return false
    }
    const p = store.product(productId)
    if (!p || p.stock[size] < qty) {
      store.notify('Stok ukuran ini tidak mencukupi')
      return false
    }
    store.addToCart(productId, size, qty)
    store.notify(`${p.name} (${size}) masuk keranjang`)
    if (buyNow) navigate('/checkout')
    return true
  }
}

export function Section({ children, className = '' }: { children: ReactNode; className?: string }) {
  return <div className={`mx-auto w-full max-w-[1320px] px-5 md:px-10 ${className}`}>{children}</div>
}
