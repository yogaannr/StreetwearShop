import { useState, type ReactNode } from 'react'
import { STORE } from '../lib/data'
import { Link, navigate, useRoute } from '../lib/router'
import { useStore } from '../lib/store'
import { Icon } from './ui'

export function Logo() {
  return (
    <Link to="/" className="flex items-center gap-2.5">
      <span className="relative grid size-7 place-items-center">
        <span className="absolute inset-0 rounded-full border-[1.5px] border-[#111111]" />
        <span className="size-2.5 bg-[#111111]" />
      </span>
      <span className="text-[13px] font-semibold tracking-[0.18em]">{STORE.name}</span>
    </Link>
  )
}

const NAV: [string, string][] = [
  ['Beranda', '/'],
  ['Katalog', '/katalog'],
  ['Garment Rail', '/?s=rail'],
  ['Lookbook', '/?s=look'],
  ['Tentang Kami', '/tentang'],
]

export function Header() {
  const { cartCount, user } = useStore()
  const route = useRoute()
  const [q, setQ] = useState('')
  const [open, setOpen] = useState(false)
  const isActive = (to: string) => {
    const [p, qs] = to.split('?')
    if (qs) return route.path === '/' && route.query.get('s') === qs.split('=')[1]
    if (p === '/') return route.path === '/' && !route.query.get('s')
    return route.path.startsWith(p)
  }
  const search = (e: React.FormEvent) => {
    e.preventDefault()
    navigate(`/katalog${q.trim() ? `?q=${encodeURIComponent(q.trim())}` : ''}`)
    setOpen(false)
  }
  return (
    <header className="sticky top-0 z-40 border-b border-[#E2E2E0]/70 bg-[#F5F5F3]/85 backdrop-blur-md">
      <div className="flex h-16 items-center justify-between gap-4 px-5 md:px-10">
        <div className="flex items-center gap-3">
          <button onClick={() => setOpen((o) => !o)} className="lg:hidden" aria-label="Menu">{open ? Icon.close : Icon.menu}</button>
          <Logo />
        </div>
        <nav className="hidden items-center gap-8 lg:flex">
          {NAV.map(([l, to]) => {
            const a = isActive(to)
            return (
              <Link key={l} to={to} className={`group relative text-[12px] transition-colors ${a ? 'text-[#111111]' : 'text-[#767676] hover:text-[#111111]'}`}>
                {l}
                <span className={`absolute -bottom-1 left-0 h-px bg-[#111111] transition-all duration-300 ${a ? 'w-full' : 'w-0 group-hover:w-full'}`} />
              </Link>
            )
          })}
        </nav>
        <div className="flex items-center gap-4">
          <form onSubmit={search} className="hidden items-center gap-2 rounded-full border border-[#E2E2E0] bg-white px-3.5 py-1.5 text-[#767676] transition-colors focus-within:border-[#111111] sm:flex">
            {Icon.search}
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari produk" className="w-28 bg-transparent text-[12px] text-[#111111] outline-none placeholder:text-[#767676]" />
          </form>
          <Link to={user ? '/akun' : '/masuk'} aria-label="Akun" className="flex items-center gap-2 transition-opacity hover:opacity-60">
            {Icon.user}
            {user && <span className="hidden text-[12px] xl:inline">{user.name.split(' ')[0]}</span>}
          </Link>
          <Link to="/keranjang" aria-label="Keranjang" className="relative transition-opacity hover:opacity-60">
            {Icon.bag}
            <span key={cartCount} className="anim-rise absolute -right-2 -top-1.5 grid size-4 place-items-center rounded-full bg-[#111111] text-[9px] text-white">{cartCount}</span>
          </Link>
        </div>
      </div>
      {/* mobile menu */}
      <div className={`grid overflow-hidden transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] lg:hidden ${open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
        <div className="min-h-0">
          <div className="space-y-1 border-t border-[#E2E2E0] px-5 py-4">
            <form onSubmit={search} className="mb-3 flex items-center gap-2 rounded-full border border-[#E2E2E0] bg-white px-4 py-2.5 text-[#767676]">
              {Icon.search}
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari produk" className="flex-1 bg-transparent text-[13px] text-[#111111] outline-none" />
            </form>
            {NAV.map(([l, to]) => (
              <Link key={l} to={to} onClick={() => setOpen(false)} className="block py-2 text-[15px]">{l}</Link>
            ))}
          </div>
        </div>
      </div>
    </header>
  )
}

const COLS: [string, [string, string][]][] = [
  ['Belanja', [['Beranda', '/'], ['Katalog', '/katalog'], ['Kaos', '/katalog?kategori=kaos'], ['Kemeja', '/katalog?kategori=kemeja'], ['Polo', '/katalog?kategori=polo'], ['Hoodie / Sweater', '/katalog?kategori=hoodie']]],
  ['Akun', [['Masuk', '/masuk'], ['Daftar akun', '/daftar'], ['Keranjang', '/keranjang'], ['Riwayat pesanan', '/pesanan'], ['Akun saya', '/akun']]],
  ['Toko', [['Tentang kami', '/tentang'], ['Sitemap', '/sitemap'], ['Panel admin', '/admin']]],
]

export function Footer() {
  return (
    <footer className="border-t border-[#E2E2E0]">
      <div className="mx-auto grid max-w-[1320px] gap-10 px-5 py-14 md:grid-cols-[1.4fr_1fr_1fr_1fr] md:px-10">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-[13px] leading-relaxed text-[#767676]">Pakaian harian dengan bahan tebal dan potongan rapi. Diproduksi dalam jumlah kecil di Yogyakarta.</p>
          <div className="mt-5 flex gap-2">
            <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noreferrer" className="grid size-9 place-items-center rounded-full border border-[#E2E2E0] transition-colors hover:border-[#111111]" aria-label="WhatsApp">{Icon.chat}</a>
            <a href={`https://instagram.com/${STORE.instagram}`} target="_blank" rel="noreferrer" className="grid size-9 place-items-center rounded-full border border-[#E2E2E0] transition-colors hover:border-[#111111]" aria-label="Instagram">{Icon.ig}</a>
          </div>
        </div>
        {COLS.map(([title, links]) => (
          <div key={title}>
            <div className="micro text-[#767676]">{title}</div>
            <ul className="mt-4 space-y-2.5">
              {links.map(([l, to]) => (
                <li key={l}><Link to={to} className="text-[13px] transition-colors hover:text-[#767676]">{l}</Link></li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="flex flex-col items-center justify-between gap-2 border-t border-[#E2E2E0] px-5 py-6 text-[#767676] md:flex-row md:px-10">
        <span className="micro">{STORE.name} Studio — Premium Streetwear</span>
        <span className="micro">© 2026 · {STORE.address}</span>
      </div>
    </footer>
  )
}

export function Toast() {
  const { toast } = useStore()
  return (
    <div
      role="status"
      className={`fixed bottom-6 left-1/2 z-[70] -translate-x-1/2 rounded-full bg-[#111111] px-5 py-3 text-xs text-white shadow-lg transition-all duration-500 ${toast ? 'translate-y-0 opacity-100' : 'pointer-events-none translate-y-4 opacity-0'}`}
    >
      {toast}
    </div>
  )
}

export function StoreLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex min-h-screen flex-col bg-[#F5F5F3] font-sans text-[#111111]">
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
    </div>
  )
}
