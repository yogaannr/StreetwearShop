import { useMemo, useState, type ReactNode } from 'react'
import { Logo } from '../components/Layout'
import { Area, Badge, Empty, Field, Icon, Select, Stars, btn, totalStock } from '../components/ui'
import { CATEGORIES, ORDER_STATUS, RETURN_STATUS, SIZES, type Category, type OrderStatus, type Product, type ReturnStatus } from '../lib/data'
import { date, dateTime, rp, uid } from '../lib/format'
import { Link, navigate, useRoute } from '../lib/router'
import { useStore } from '../lib/store'

const NAV: [string, string, (s: ReturnType<typeof useStore>) => number][] = [
  ['Kelola produk', '/admin', (s) => s.products.length],
  ['Kelola pesanan', '/admin/pesanan', (s) => s.orders.filter((o) => o.status === 'menunggu_verifikasi').length],
  ['Kelola retur', '/admin/retur', (s) => s.returns.filter((r) => r.status === 'diajukan').length],
  ['Kelola ulasan', '/admin/ulasan', (s) => s.reviews.filter((r) => !r.reply && !r.hidden).length],
]

export function AdminLayout({ children }: { children: ReactNode }) {
  const store = useStore()
  const { path } = useRoute()
  const active = (to: string) => (to === '/admin' ? path === '/admin' || path.startsWith('/admin/produk') : path.startsWith(to))
  return (
    <div className="min-h-screen bg-[#F5F5F3] font-sans text-[#111111] lg:grid lg:grid-cols-[248px_1fr]">
      <aside className="border-b border-[#E2E2E0] bg-white lg:sticky lg:top-0 lg:h-screen lg:border-b-0 lg:border-r">
        <div className="flex h-16 items-center justify-between px-6">
          <Logo />
          <span className="micro rounded-full bg-[#111111] px-2 py-0.5 text-white">Admin</span>
        </div>
        <nav className="no-scrollbar flex gap-1 overflow-x-auto px-3 pb-3 lg:flex-col lg:pb-0 lg:pt-4">
          {NAV.map(([l, to, count]) => {
            const n = count(store)
            return (
              <Link key={to} to={to} className={`flex shrink-0 items-center justify-between gap-3 rounded-xl px-3 py-2.5 text-[13px] transition-colors ${active(to) ? 'bg-[#111111] text-white' : 'hover:bg-[#F5F5F3]'}`}>
                {l}
                {n > 0 && <span className={`rounded-full px-2 py-0.5 text-[10px] ${active(to) ? 'bg-white/20' : 'bg-[#F0F0EE] text-[#767676]'}`}>{n}</span>}
              </Link>
            )
          })}
        </nav>
        <div className="hidden space-y-1 px-3 lg:absolute lg:inset-x-0 lg:bottom-4 lg:block">
          <Link to="/" className="block rounded-xl px-3 py-2.5 text-[13px] text-[#767676] hover:bg-[#F5F5F3]">← Lihat toko</Link>
          <button onClick={() => { store.adminLogout(); navigate('/admin/masuk') }} className="block w-full rounded-xl px-3 py-2.5 text-left text-[13px] text-[#767676] hover:bg-[#F5F5F3]">Logout</button>
        </div>
      </aside>
      <main className="min-w-0 px-5 py-8 md:px-10 md:py-10">{children}</main>
    </div>
  )
}

function Head({ label, title, children }: { label: string; title: string; children?: ReactNode }) {
  return (
    <div className="anim-rise mb-8 flex flex-wrap items-end justify-between gap-4">
      <div>
        <div className="micro text-[#767676]">{label}</div>
        <h1 className="mt-1.5 text-3xl font-light tracking-tight">{title}</h1>
      </div>
      {children}
    </div>
  )
}

function Tabs<T extends string>({ value, onChange, items }: { value: T; onChange: (v: T) => void; items: [T, string, number][] }) {
  return (
    <div className="no-scrollbar mb-6 flex gap-2 overflow-x-auto">
      {items.map(([v, l, n]) => (
        <button key={v} onClick={() => onChange(v)} className={`shrink-0 rounded-full border px-4 py-2 text-[12px] transition-all ${value === v ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E2E2E0] bg-white hover:border-[#111111]'}`}>
          {l} <span className="opacity-60">{n}</span>
        </button>
      ))}
    </div>
  )
}

// ---------------- Products ----------------
export function AdminProducts() {
  const store = useStore()
  const [q, setQ] = useState('')
  const [cat, setCat] = useState<Category | 'all'>('all')
  const [confirm, setConfirm] = useState<string | null>(null)
  const list = store.products.filter((p) => (cat === 'all' || p.category === cat) && `${p.name} ${p.color}`.toLowerCase().includes(q.toLowerCase()))
  return (
    <>
      <Head label="Panel admin" title="Kelola produk">
        <Link to="/admin/produk/baru" className={btn.dark}>{Icon.plus} Tambah produk</Link>
      </Head>
      <div className="mb-6 grid gap-4 sm:grid-cols-4">
        {[[store.products.length, 'Produk'], [store.products.filter((p) => totalStock(p) === 0).length, 'Stok habis'], [store.products.filter((p) => SIZES.some((s) => p.stock[s] > 0 && p.stock[s] <= 2)).length, 'Stok menipis'], [store.products.reduce((n, p) => n + totalStock(p), 0), 'Total stok']].map(([n, l]) => (
          <div key={l} className="rounded-2xl border border-[#E2E2E0] bg-white p-5"><div className="text-2xl font-light">{n}</div><div className="micro mt-1 text-[#767676]">{l}</div></div>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-3">
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Cari nama / warna" className="min-w-56 flex-1 rounded-full border border-[#E2E2E0] bg-white px-4 py-2.5 text-[13px] outline-none focus:border-[#111111]" />
        <select value={cat} onChange={(e) => setCat(e.target.value as Category | 'all')} className="rounded-full border border-[#E2E2E0] bg-white px-4 py-2.5 text-[13px] outline-none">
          <option value="all">Semua kategori</option>
          {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
        </select>
      </div>
      <div className="overflow-x-auto rounded-2xl border border-[#E2E2E0] bg-white">
        <table className="w-full min-w-[760px] text-[13px]">
          <thead>
            <tr className="micro border-b border-[#E2E2E0] text-left text-[#767676]">
              <th className="px-5 py-3 font-normal">Produk</th><th className="font-normal">Kategori</th><th className="font-normal">Harga</th><th className="font-normal">Stok S / M / L / XL</th><th className="px-5 text-right font-normal">Aksi</th>
            </tr>
          </thead>
          <tbody>
            {list.map((p) => (
              <tr key={p.id} className="border-b border-[#E2E2E0] last:border-0">
                <td className="px-5 py-3">
                  <div className="flex items-center gap-3">
                    <span className="grid size-12 place-items-center rounded-lg bg-[#ECECEA]"><img src={p.front} alt="" className="h-10 object-contain" /></span>
                    <div><div>{p.name}</div><div className="text-[11px] text-[#767676]">{p.id} · {p.color}{p.side ? ' · di rail' : ''}</div></div>
                  </div>
                </td>
                <td className="text-[#767676]">{CATEGORIES.find((c) => c.id === p.category)?.label}</td>
                <td>{rp(p.price)}</td>
                <td>
                  <div className="flex gap-1.5">
                    {SIZES.map((s) => (
                      <span key={s} className={`min-w-8 rounded-md px-1.5 py-1 text-center text-[11px] ${p.stock[s] === 0 ? 'bg-[#FCEBEB] text-[#9b2c2c]' : p.stock[s] <= 2 ? 'bg-[#FFF4E0] text-[#8a5a00]' : 'bg-[#F5F5F3]'}`}>{p.stock[s]}</span>
                    ))}
                  </div>
                </td>
                <td className="px-5 text-right">
                  {confirm === p.id ? (
                    <span className="inline-flex items-center gap-2">
                      <span className="text-[11px] text-[#9b2c2c]">Hapus?</span>
                      <button onClick={() => { store.deleteProduct(p.id); setConfirm(null); store.notify('Produk dihapus') }} className={`${btn.small} border-[#9b2c2c] text-[#9b2c2c]`}>Ya</button>
                      <button onClick={() => setConfirm(null)} className={btn.small}>Batal</button>
                    </span>
                  ) : (
                    <span className="inline-flex gap-2">
                      <Link to={`/admin/produk/${p.id}`} className={btn.small}>Ubah</Link>
                      <button onClick={() => setConfirm(p.id)} className={btn.small} aria-label="Hapus">{Icon.trash}</button>
                    </span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!list.length && <div className="p-10 text-center text-[13px] text-[#767676]">Tidak ada produk.</div>}
      </div>
    </>
  )
}

/** Downscale uploaded photos so they fit comfortably in localStorage. */
function readPhoto(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image()
    img.onload = () => {
      const scale = Math.min(1, 640 / Math.max(img.width, img.height))
      const c = document.createElement('canvas')
      c.width = img.width * scale
      c.height = img.height * scale
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height)
      resolve(c.toDataURL('image/webp', 0.82))
      URL.revokeObjectURL(img.src)
    }
    img.onerror = reject
    img.src = URL.createObjectURL(file)
  })
}

export function AdminProductForm({ id }: { id?: string }) {
  const store = useStore()
  const existing = id ? store.product(id) : undefined
  const [p, setP] = useState<Product>(
    existing ?? { id: uid('P'), name: '', category: 'kaos', price: 0, color: '', front: '', material: '', description: '', stock: { S: 0, M: 0, L: 0, XL: 0 }, isNew: true, createdAt: new Date().toISOString() },
  )
  const [err, setErr] = useState('')
  if (id && !existing) return <Empty title="Produk tidak ditemukan" text="" action={<Link to="/admin" className={btn.dark}>Kembali</Link>} />
  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }))
  const save = (e: React.FormEvent) => {
    e.preventDefault()
    if (!p.front) return setErr('Unggah foto produk terlebih dulu.')
    if (p.price <= 0) return setErr('Harga harus lebih dari 0.')
    store.saveProduct(p)
    store.notify(existing ? 'Produk diperbarui' : 'Produk ditambahkan')
    navigate('/admin')
  }
  return (
    <>
      <Head label={existing ? `Ubah produk · ${p.id}` : 'Tambah produk'} title={existing ? p.name : 'Produk baru'}>
        <Link to="/admin" className={btn.line}>Batal</Link>
      </Head>
      <form onSubmit={save} className="grid gap-8 xl:grid-cols-[320px_1fr]">
        <div>
          <label className="group relative flex aspect-[4/5] cursor-pointer items-center justify-center overflow-hidden rounded-2xl border border-dashed border-[#cfcfcd] bg-[#ECECEA] transition-colors hover:border-[#111111]">
            {p.front ? <img src={p.front} alt="" className="h-[85%] object-contain" /> : <span className="text-center text-[12px] text-[#767676]">{Icon.plus}<br />Unggah foto</span>}
            {p.front && <span className="absolute inset-x-4 bottom-4 rounded-full bg-white/90 py-2 text-center text-[11px] opacity-0 transition-opacity group-hover:opacity-100">Ganti foto</span>}
            <input type="file" accept="image/*" className="sr-only" onChange={async (e) => { const f = e.target.files?.[0]; if (f) set('front', await readPhoto(f)) }} />
          </label>
          <p className="mt-2 text-[11px] text-[#767676]">PNG transparan tampil paling rapi. Produk dengan foto tampak samping tampil di garment rail.</p>
        </div>
        <div className="space-y-5 rounded-2xl border border-[#E2E2E0] bg-white p-6">
          <div className="grid gap-4 md:grid-cols-2">
            <Field label="Nama produk" required value={p.name} onChange={(e) => set('name', e.target.value)} />
            <Field label="Warna" required value={p.color} onChange={(e) => set('color', e.target.value)} />
            <Select label="Kategori" value={p.category} onChange={(e) => set('category', e.target.value as Category)}>
              {CATEGORIES.map((c) => <option key={c.id} value={c.id}>{c.label}</option>)}
            </Select>
            <Field label="Harga (Rp)" type="number" min={0} step={1000} required value={p.price || ''} onChange={(e) => set('price', Number(e.target.value))} />
          </div>
          <Area label="Deskripsi" required value={p.description} onChange={(e) => set('description', e.target.value)} />
          <Area label="Bahan" required value={p.material} onChange={(e) => set('material', e.target.value)} />
          <div>
            <span className="micro mb-2 block text-[#767676]">Stok per ukuran</span>
            <div className="grid grid-cols-4 gap-3">
              {SIZES.map((s) => (
                <label key={s} className="rounded-xl border border-[#E2E2E0] px-3 py-2 focus-within:border-[#111111]">
                  <span className="text-[11px] text-[#767676]">{s}</span>
                  <input type="number" min={0} value={p.stock[s]} onChange={(e) => set('stock', { ...p.stock, [s]: Math.max(0, Number(e.target.value)) })} className="w-full bg-transparent text-[15px] outline-none" />
                </label>
              ))}
            </div>
          </div>
          <div className="flex flex-wrap gap-6 text-[13px]">
            <label className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-[#111111]" checked={!!p.featured} onChange={(e) => set('featured', e.target.checked)} /> Produk unggulan</label>
            <label className="flex items-center gap-2"><input type="checkbox" className="size-4 accent-[#111111]" checked={!!p.isNew} onChange={(e) => set('isNew', e.target.checked)} /> Label “Baru”</label>
          </div>
          {err && <p className="text-[12px] text-[#9b2c2c]">{err}</p>}
          <button className={btn.dark}>{existing ? 'Simpan perubahan' : 'Tambah produk'}</button>
        </div>
      </form>
    </>
  )
}

// ---------------- Orders ----------------
export function AdminOrders() {
  const store = useStore()
  const [f, setF] = useState<OrderStatus | 'semua'>('semua')
  const [open, setOpen] = useState<string | null>(null)
  const [resi, setResi] = useState({ courier: 'JNE', no: '' })
  const list = store.orders.filter((o) => f === 'semua' || o.status === f)
  const userName = (id: string) => store.users.find((u) => u.id === id)?.name ?? 'Pelanggan'
  const tabs: [OrderStatus | 'semua', string, number][] = [
    ['semua', 'Semua', store.orders.length],
    ...(Object.keys(ORDER_STATUS) as OrderStatus[]).map((s) => [s, ORDER_STATUS[s], store.orders.filter((o) => o.status === s).length] as [OrderStatus, string, number]),
  ]
  return (
    <>
      <Head label="Panel admin" title="Kelola pesanan" />
      <Tabs value={f} onChange={setF} items={tabs} />
      {list.length === 0 ? <Empty title="Tidak ada pesanan" text="Belum ada pesanan dengan status ini." /> : (
        <ul className="space-y-3">
          {list.map((o) => {
            const isOpen = open === o.id
            return (
              <li key={o.id} className={`overflow-hidden rounded-2xl border bg-white transition-colors ${isOpen ? 'border-[#111111]' : 'border-[#E2E2E0]'}`}>
                <button onClick={() => { setOpen(isOpen ? null : o.id); setResi({ courier: o.courier ?? 'JNE', no: o.resi ?? '' }) }} className="flex w-full flex-wrap items-center gap-4 p-5 text-left">
                  <div className="min-w-40 flex-1">
                    <div className="text-[13px]">{o.id} · {userName(o.userId)}</div>
                    <div className="text-[12px] text-[#767676]">{dateTime(o.createdAt)} · {o.items.reduce((n, i) => n + i.qty, 0)} item · {o.payment.label}</div>
                  </div>
                  <Badge status={o.status} />
                  <div className="w-28 text-right text-[14px]">{rp(o.total)}</div>
                  <span className={`transition-transform duration-300 ${isOpen ? 'rotate-90' : ''}`}>{Icon.arrowR}</span>
                </button>
                <div className={`grid transition-all duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] ${isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`}>
                  <div className="min-h-0">
                    <div className="grid gap-6 border-t border-[#E2E2E0] p-5 lg:grid-cols-[1fr_340px]">
                      <div>
                        <ul className="space-y-3">
                          {o.items.map((it) => (
                            <li key={`${it.productId}-${it.size}`} className="flex items-center gap-3 text-[13px]">
                              <span className="grid size-12 place-items-center rounded-lg bg-[#ECECEA]"><img src={it.img} alt="" className="h-10 object-contain" /></span>
                              <span className="flex-1">{it.name}<span className="block text-[11px] text-[#767676]">{it.size} · {it.qty} × {rp(it.price)}</span></span>
                            </li>
                          ))}
                        </ul>
                        <p className="mt-5 text-[12px] leading-relaxed text-[#555]"><span className="micro block text-[#767676]">Kirim ke</span>{o.contact.name} · {o.contact.phone}<br />{o.contact.address}, {o.contact.city} {o.contact.postal} · {o.shipping.label}</p>
                      </div>
                      <div className="space-y-4">
                        {o.status === 'menunggu_verifikasi' && (
                          <div className="rounded-xl bg-[#EEF0FF] p-4">
                            <div className="text-[13px] text-[#3b45a0]">Verifikasi pembayaran {rp(o.total)} via {o.payment.label}</div>
                            <div className="mt-3 flex gap-2">
                              <button onClick={() => { store.verifyPayment(o.id, true); store.notify('Pembayaran diverifikasi') }} className={btn.dark + ' !py-2.5'}>Terima</button>
                              <button onClick={() => { store.verifyPayment(o.id, false); store.notify('Pembayaran ditolak') }} className={btn.line + ' !py-2.5'}>Tolak</button>
                            </div>
                          </div>
                        )}
                        {(o.status === 'diproses' || o.status === 'dikirim') && (
                          <form onSubmit={(e) => { e.preventDefault(); store.setResi(o.id, resi.courier, resi.no); store.notify('Resi disimpan') }} className="space-y-3 rounded-xl bg-[#F5F5F3] p-4">
                            <div className="micro text-[#767676]">Input resi & status kirim</div>
                            <div className="grid grid-cols-[110px_1fr] gap-2">
                              <select value={resi.courier} onChange={(e) => setResi({ ...resi, courier: e.target.value })} className="rounded-xl border border-[#E2E2E0] bg-white px-3 text-[13px]">
                                {['JNE', 'SiCepat', 'J&T', 'AnterAja'].map((c) => <option key={c}>{c}</option>)}
                              </select>
                              <input required value={resi.no} onChange={(e) => setResi({ ...resi, no: e.target.value })} placeholder="Nomor resi" className="rounded-xl border border-[#E2E2E0] bg-white px-3 py-2.5 text-[13px] outline-none focus:border-[#111111]" />
                            </div>
                            <button className={`${btn.dark} w-full !py-2.5`}>{o.status === 'diproses' ? 'Simpan & tandai dikirim' : 'Perbarui resi'}</button>
                          </form>
                        )}
                        <label className="block">
                          <span className="micro mb-2 block text-[#767676]">Ubah status pesanan</span>
                          <select value={o.status} onChange={(e) => { store.setOrderStatus(o.id, e.target.value as OrderStatus, 'Diubah admin'); store.notify('Status diperbarui') }} className="w-full rounded-xl border border-[#E2E2E0] bg-white px-3 py-2.5 text-[13px]">
                            {(Object.keys(ORDER_STATUS) as OrderStatus[]).map((s) => <option key={s} value={s}>{ORDER_STATUS[s]}</option>)}
                          </select>
                        </label>
                        <ol className="space-y-1.5 border-l border-[#E2E2E0] pl-4 text-[11px] text-[#767676]">
                          {[...o.history].reverse().map((h, i) => <li key={i}>{dateTime(h.at)} · {ORDER_STATUS[h.status]}{h.note ? ` — ${h.note}` : ''}</li>)}
                        </ol>
                      </div>
                    </div>
                  </div>
                </div>
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

// ---------------- Returns ----------------
export function AdminReturns() {
  const store = useStore()
  const [f, setF] = useState<ReturnStatus | 'semua'>('semua')
  const [notes, setNotes] = useState<Record<string, string>>({})
  const list = store.returns.filter((r) => f === 'semua' || r.status === f)
  const tabs: [ReturnStatus | 'semua', string, number][] = [
    ['semua', 'Semua', store.returns.length],
    ...(Object.keys(RETURN_STATUS) as ReturnStatus[]).map((s) => [s, RETURN_STATUS[s], store.returns.filter((r) => r.status === s).length] as [ReturnStatus, string, number]),
  ]
  const act = (id: string, s: ReturnStatus) => { store.setReturnStatus(id, s, notes[id] || undefined); setNotes({ ...notes, [id]: '' }); store.notify(`Retur ${RETURN_STATUS[s].toLowerCase()}`) }
  return (
    <>
      <Head label="Panel admin" title="Kelola retur" />
      <Tabs value={f} onChange={setF} items={tabs} />
      {list.length === 0 ? <Empty title="Tidak ada retur" text="Pengajuan retur dari pembeli akan muncul di sini." /> : (
        <div className="grid gap-4 xl:grid-cols-2">
          {list.map((r) => {
            const o = store.orders.find((x) => x.id === r.orderId)
            return (
              <div key={r.id} className="anim-rise rounded-2xl border border-[#E2E2E0] bg-white p-5">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <div className="text-[13px]">{r.id} · Pesanan {r.orderId}</div>
                    <div className="text-[11px] text-[#767676]">{store.users.find((u) => u.id === r.userId)?.name} · {date(r.createdAt)}</div>
                  </div>
                  <Badge status={r.status} />
                </div>
                <div className="mt-4 text-[13px]">{r.reason}</div>
                <p className="mt-1 text-[12px] text-[#555]">{r.detail}</p>
                {o && <div className="mt-3 flex gap-2">{o.items.map((it) => <span key={it.productId + it.size} className="grid size-10 place-items-center rounded-lg bg-[#ECECEA]" title={it.name}><img src={it.img} alt="" className="h-8 object-contain" /></span>)}</div>}
                {r.status !== 'selesai' && r.status !== 'ditolak' && (
                  <div className="mt-4 space-y-3 border-t border-[#E2E2E0] pt-4">
                    <input value={notes[r.id] ?? ''} onChange={(e) => setNotes({ ...notes, [r.id]: e.target.value })} placeholder="Catatan untuk pembeli (opsional)" className="w-full rounded-xl border border-[#E2E2E0] px-3 py-2.5 text-[12px] outline-none focus:border-[#111111]" />
                    <div className="flex flex-wrap gap-2">
                      {r.status === 'diajukan' && (<><button onClick={() => act(r.id, 'disetujui')} className={`${btn.dark} !py-2.5`}>Setujui</button><button onClick={() => act(r.id, 'ditolak')} className={`${btn.line} !py-2.5`}>Tolak</button></>)}
                      {r.status === 'disetujui' && <button onClick={() => act(r.id, 'diproses')} className={`${btn.dark} !py-2.5`}>Barang retur diterima</button>}
                      {r.status === 'diproses' && <button onClick={() => act(r.id, 'selesai')} className={`${btn.dark} !py-2.5`}>Tandai selesai</button>}
                    </div>
                  </div>
                )}
                {r.note && <p className="mt-3 text-[11px] text-[#767676]">Catatan: {r.note}</p>}
              </div>
            )
          })}
        </div>
      )}
    </>
  )
}

// ---------------- Reviews ----------------
export function AdminReviews() {
  const store = useStore()
  const [f, setF] = useState<'semua' | 'belum' | 'disembunyikan'>('semua')
  const [draft, setDraft] = useState<Record<string, string>>({})
  const list = useMemo(
    () => store.reviews.filter((r) => (f === 'belum' ? !r.reply && !r.hidden : f === 'disembunyikan' ? r.hidden : true)),
    [store.reviews, f],
  )
  return (
    <>
      <Head label="Panel admin" title="Kelola ulasan" />
      <Tabs value={f} onChange={setF} items={[['semua', 'Semua', store.reviews.length], ['belum', 'Belum dibalas', store.reviews.filter((r) => !r.reply && !r.hidden).length], ['disembunyikan', 'Disembunyikan', store.reviews.filter((r) => r.hidden).length]]} />
      {list.length === 0 ? <Empty title="Tidak ada ulasan" text="" /> : (
        <ul className="space-y-3">
          {list.map((r) => {
            const p = store.product(r.productId)
            return (
              <li key={r.id} className={`anim-rise rounded-2xl border border-[#E2E2E0] bg-white p-5 transition-opacity ${r.hidden ? 'opacity-60' : ''}`}>
                <div className="flex flex-wrap items-start gap-4">
                  {p && <span className="grid size-12 place-items-center rounded-lg bg-[#ECECEA]"><img src={p.front} alt="" className="h-10 object-contain" /></span>}
                  <div className="min-w-48 flex-1">
                    <div className="flex items-center gap-2 text-[13px]">{r.userName} <Stars value={r.rating} /></div>
                    <div className="text-[11px] text-[#767676]">{p ? `${p.name} — ${p.color}` : 'Produk dihapus'} · {date(r.createdAt)}</div>
                    <p className="mt-2 text-[13px] text-[#444]">{r.text}</p>
                  </div>
                  <button onClick={() => { store.toggleReview(r.id); store.notify(r.hidden ? 'Ulasan ditampilkan' : 'Ulasan disembunyikan') }} className={btn.small}>{r.hidden ? 'Tampilkan' : 'Sembunyikan'}</button>
                </div>
                {r.reply ? (
                  <div className="mt-4 flex items-start justify-between gap-3 rounded-xl bg-[#F5F5F3] p-3 text-[12px]">
                    <span><span className="micro block text-[#767676]">Balasan toko</span>{r.reply}</span>
                    <button onClick={() => { setDraft({ ...draft, [r.id]: r.reply! }); store.replyReview(r.id, '') }} className="shrink-0 text-[11px] underline underline-offset-4">Ubah</button>
                  </div>
                ) : (
                  <form onSubmit={(e) => { e.preventDefault(); if (draft[r.id]?.trim()) { store.replyReview(r.id, draft[r.id].trim()); store.notify('Balasan terkirim') } }} className="mt-4 flex gap-2">
                    <input value={draft[r.id] ?? ''} onChange={(e) => setDraft({ ...draft, [r.id]: e.target.value })} placeholder="Tulis tanggapan…" className="flex-1 rounded-full border border-[#E2E2E0] px-4 py-2.5 text-[12px] outline-none focus:border-[#111111]" />
                    <button className={`${btn.dark} !py-2.5`}>Balas</button>
                  </form>
                )}
              </li>
            )
          })}
        </ul>
      )}
    </>
  )
}

