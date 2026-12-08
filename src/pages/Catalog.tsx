import { useEffect, useMemo, useState } from 'react'
import { Breadcrumb, Empty, Icon, PageHead, ProductCard, Section, Stars, StockLabel, btn, totalStock, useBuy } from '../components/ui'
import { CATEGORIES, SIZES, type Category, type Size } from '../lib/data'
import { date, rp } from '../lib/format'
import { Link, navigate, useRoute } from '../lib/router'
import { useRating, useStore } from '../lib/store'

const PRICES = [
  { id: 'all', label: 'Semua harga', min: 0, max: Infinity },
  { id: 'lt150', label: '< Rp 150.000', min: 0, max: 149999 },
  { id: '150-250', label: 'Rp 150.000 – 250.000', min: 150000, max: 250000 },
  { id: 'gt250', label: '> Rp 250.000', min: 250001, max: Infinity },
]
const SORTS = [
  { id: 'new', label: 'Terbaru' },
  { id: 'low', label: 'Harga terendah' },
  { id: 'high', label: 'Harga tertinggi' },
]

export function Catalog() {
  const { products } = useStore()
  const route = useRoute()
  const cat = (route.query.get('kategori') as Category | null) ?? null
  const q = route.query.get('q') ?? ''
  const [sizes, setSizes] = useState<Size[]>([])
  const [price, setPrice] = useState('all')
  const [sort, setSort] = useState('new')
  const [inStock, setInStock] = useState(false)
  const [filtersOpen, setFiltersOpen] = useState(false)

  const setCat = (c: Category | null) => {
    const p = new URLSearchParams()
    if (c) p.set('kategori', c)
    if (q) p.set('q', q)
    navigate(`/katalog${p.size ? `?${p}` : ''}`)
  }

  const list = useMemo(() => {
    const pr = PRICES.find((x) => x.id === price)!
    const needle = q.toLowerCase()
    const out = products.filter(
      (p) =>
        (!cat || p.category === cat) &&
        (!needle || `${p.name} ${p.color} ${p.category}`.toLowerCase().includes(needle)) &&
        p.price >= pr.min && p.price <= pr.max &&
        (!sizes.length || sizes.some((s) => p.stock[s] > 0)) &&
        (!inStock || totalStock(p) > 0),
    )
    return out.sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : b.createdAt.localeCompare(a.createdAt)))
  }, [products, cat, q, price, sizes, sort, inStock])

  const activeCount = sizes.length + (price !== 'all' ? 1 : 0) + (inStock ? 1 : 0)
  const title = cat ? CATEGORIES.find((c) => c.id === cat)!.label : 'Katalog produk'

  const filters = (
    <div className="space-y-8">
      <div>
        <div className="micro mb-3 text-[#767676]">Ukuran</div>
        <div className="flex flex-wrap gap-2">
          {SIZES.map((s) => {
            const on = sizes.includes(s)
            return (
              <button key={s} onClick={() => setSizes((x) => (on ? x.filter((y) => y !== s) : [...x, s]))} className={`grid size-10 place-items-center rounded-full border text-[11px] transition-all ${on ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E2E2E0] bg-white hover:border-[#111111]'}`}>
                {s}
              </button>
            )
          })}
        </div>
      </div>
      <div>
        <div className="micro mb-3 text-[#767676]">Harga</div>
        <div className="space-y-1">
          {PRICES.map((p) => (
            <button key={p.id} onClick={() => setPrice(p.id)} className="flex w-full items-center gap-3 py-1.5 text-left text-[13px]">
              <span className={`grid size-4 place-items-center rounded-full border ${price === p.id ? 'border-[#111111]' : 'border-[#cfcfcd]'}`}>
                {price === p.id && <span className="size-2 rounded-full bg-[#111111]" />}
              </span>
              {p.label}
            </button>
          ))}
        </div>
      </div>
      <label className="flex cursor-pointer items-center gap-3 text-[13px]">
        <input type="checkbox" checked={inStock} onChange={(e) => setInStock(e.target.checked)} className="size-4 accent-[#111111]" />
        Hanya yang tersedia
      </label>
      {activeCount > 0 && (
        <button onClick={() => { setSizes([]); setPrice('all'); setInStock(false) }} className="text-[12px] underline underline-offset-4">
          Hapus filter ({activeCount})
        </button>
      )}
    </div>
  )

  return (
    <Section className="py-10 md:py-14">
      <Breadcrumb items={[['Beranda', '/'], ['Katalog', cat ? '/katalog' : undefined], ...(cat ? [[title] as [string]] : [])]} />
      <PageHead label={q ? `Hasil pencarian “${q}”` : 'FW26 · Semua koleksi'} title={title}>
        <div className="flex items-center gap-3">
          <span className="text-[12px] text-[#767676]">{list.length} produk</span>
          <select value={sort} onChange={(e) => setSort(e.target.value)} className="rounded-full border border-[#E2E2E0] bg-white px-4 py-2 text-[12px] outline-none focus:border-[#111111]">
            {SORTS.map((s) => <option key={s.id} value={s.id}>{s.label}</option>)}
          </select>
        </div>
      </PageHead>

      <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {[{ id: null, label: 'Semua' }, ...CATEGORIES].map((c) => {
          const on = cat === c.id
          return (
            <button key={c.label} onClick={() => setCat(c.id as Category | null)} className={`shrink-0 rounded-full border px-4 py-2 text-[12px] transition-all ${on ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E2E2E0] bg-white hover:border-[#111111]'}`}>
              {c.label}
            </button>
          )
        })}
        {q && (
          <button onClick={() => navigate(`/katalog${cat ? `?kategori=${cat}` : ''}`)} className="flex shrink-0 items-center gap-1.5 rounded-full border border-[#E2E2E0] bg-white px-4 py-2 text-[12px]">
            “{q}” {Icon.close}
          </button>
        )}
      </div>

      <div className="grid gap-10 lg:grid-cols-[220px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">{filters}</div>
        </aside>
        <div>
          <button onClick={() => setFiltersOpen((o) => !o)} className={`${btn.small} mb-6 lg:hidden`}>
            Filter {activeCount > 0 && `(${activeCount})`}
          </button>
          {filtersOpen && <div className="anim-rise mb-8 rounded-2xl border border-[#E2E2E0] bg-white p-5 lg:hidden">{filters}</div>}
          {list.length ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-3 md:gap-x-6">
              {list.map((p, i) => <ProductCard key={p.id} p={p} delay={Math.min(i, 8) * 40} />)}
            </div>
          ) : (
            <Empty title="Produk tidak ditemukan" text="Coba ubah filter atau kata kunci pencarian." />
          )}
        </div>
      </div>
    </Section>
  )
}

const SIZE_GUIDE: Record<Size, [number, number]> = { S: [52, 68], M: [55, 71], L: [58, 74], XL: [61, 76] }

export function ProductDetail({ id }: { id: string }) {
  const { product, products } = useStore()
  const p = product(id)
  const buy = useBuy()
  const { avg, count, list } = useRating(id)
  const [view, setView] = useState<'front' | 'side'>('front')
  const [size, setSize] = useState<Size | null>(null)
  const [qty, setQty] = useState(1)
  const [tab, setTab] = useState<'bahan' | 'ukuran'>('bahan')

  useEffect(() => {
    setView('front')
    setSize(null)
    setQty(1)
  }, [id])

  if (!p) return <Section className="py-20"><Empty title="Produk tidak ditemukan" text="Produk ini mungkin sudah dihapus." action={<Link to="/katalog" className={btn.dark}>Kembali ke katalog</Link>} /></Section>

  const max = size ? p.stock[size] : 0
  const related = products.filter((x) => x.category === p.category && x.id !== p.id).slice(0, 4)
  const cat = CATEGORIES.find((c) => c.id === p.category)!
  const act = (now: boolean) => size && buy(p.id, size, qty, now)

  return (
    <>
      <Section className="py-10 md:py-14">
        <Breadcrumb items={[['Beranda', '/'], ['Katalog', '/katalog'], [cat.label, `/katalog?kategori=${p.category}`], [p.name]]} />
        <div className="grid gap-10 lg:grid-cols-[1.25fr_1fr] lg:gap-16">
          <div className="anim-rise">
            <div className="relative flex aspect-[4/5] items-start justify-center overflow-hidden rounded-2xl bg-[#ECECEA]">
              <div className="absolute left-1/2 top-0 h-8 w-px bg-[#9c9c9a]" />
              <img key={view} src={view === 'side' && p.side ? p.side : p.front} alt={`${p.name} ${p.color}`} className="anim-fade mt-8 h-[88%] w-auto max-w-[85%] object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.12)]" />
            </div>
            {p.side && (
              <div className="mt-3 flex gap-3">
                {(['front', 'side'] as const).map((v) => (
                  <button key={v} onClick={() => setView(v)} className={`grid size-20 place-items-center rounded-xl bg-[#ECECEA] transition-all ${view === v ? 'ring-1 ring-[#111111]' : 'opacity-60 hover:opacity-100'}`}>
                    <img src={v === 'side' ? p.side : p.front} alt="" className="h-16 object-contain" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="anim-rise lg:sticky lg:top-24 lg:self-start" style={{ animationDelay: '80ms' }}>
            <div className="flex items-center justify-between">
              <span className="micro text-[#767676]">{cat.label} · {p.color}</span>
              <StockLabel p={p} size={size ?? undefined} />
            </div>
            <h1 className="mt-3 text-3xl font-light tracking-tight md:text-4xl">{p.name}</h1>
            <div className="mt-2 flex items-center gap-4">
              <span className="text-[17px]">{rp(p.price)}</span>
              {count > 0 && (
                <a href="#ulasan" onClick={(e) => { e.preventDefault(); document.getElementById('ulasan')?.scrollIntoView({ behavior: 'smooth' }) }} className="flex items-center gap-1.5 text-[12px] text-[#767676]">
                  <Stars value={avg} /> {avg.toFixed(1)} · {count} ulasan
                </a>
              )}
            </div>
            <p className="mt-5 text-[14px] leading-relaxed text-[#555]">{p.description}</p>

            <div className="mt-8 flex items-center justify-between">
              <span className="micro text-[#767676]">Pilih ukuran</span>
              <button onClick={() => setTab('ukuran')} className="text-[11px] underline underline-offset-4">Panduan ukuran</button>
            </div>
            <div className="mt-3 flex gap-2.5">
              {SIZES.map((s) => {
                const out = p.stock[s] === 0
                return (
                  <button key={s} disabled={out} onClick={() => { setSize(s); setQty(1) }} className={`relative grid size-11 place-items-center rounded-full border text-[11px] transition-all disabled:cursor-not-allowed disabled:text-[#c4c4c2] disabled:line-through ${size === s ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E2E2E0] bg-white hover:border-[#111111]'}`}>
                    {s}
                  </button>
                )
              })}
            </div>
            {size && <div className="mt-2 text-[11px] text-[#767676]">{max} stok tersedia untuk ukuran {size}</div>}

            <div className="mt-6 flex items-center gap-3">
              <div className="flex items-center rounded-full border border-[#E2E2E0] bg-white">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid size-11 place-items-center" aria-label="Kurangi">{Icon.minus}</button>
                <span className="w-6 text-center text-[13px]">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(max || 1, q + 1))} disabled={!size || qty >= max} className="grid size-11 place-items-center disabled:opacity-30" aria-label="Tambah">{Icon.plus}</button>
              </div>
              <button onClick={() => act(false)} disabled={!size} className={`${btn.grey} flex-1`}>{size ? 'Tambah ke keranjang' : 'Pilih ukuran dulu'}</button>
            </div>
            <button onClick={() => act(true)} disabled={!size} className={`${btn.dark} mt-3 w-full`}>Beli sekarang</button>

            <div className="mt-10 border-t border-[#E2E2E0]">
              <div className="flex gap-6 border-b border-[#E2E2E0]">
                {(['bahan', 'ukuran'] as const).map((t) => (
                  <button key={t} onClick={() => setTab(t)} className={`relative py-3 text-[12px] transition-colors ${tab === t ? '' : 'text-[#767676]'}`}>
                    {t === 'bahan' ? 'Bahan & perawatan' : 'Panduan ukuran'}
                    <span className={`absolute -bottom-px left-0 h-px bg-[#111111] transition-all duration-300 ${tab === t ? 'w-full' : 'w-0'}`} />
                  </button>
                ))}
              </div>
              {tab === 'bahan' ? (
                <div key="b" className="anim-fade space-y-2 py-5 text-[13px] leading-relaxed text-[#555]">
                  <p>{p.material}</p>
                  <p>Cuci dengan air dingin, jangan diputihkan, setrika suhu rendah dari sisi dalam.</p>
                </div>
              ) : (
                <table key="u" className="anim-fade mt-3 w-full text-[12px]">
                  <thead><tr className="text-left text-[#767676]"><th className="py-2 font-normal">Ukuran</th><th className="font-normal">Lebar dada</th><th className="font-normal">Panjang</th></tr></thead>
                  <tbody>
                    {SIZES.map((s) => (
                      <tr key={s} className="border-t border-[#E2E2E0]"><td className="py-2.5">{s}</td><td>{SIZE_GUIDE[s][0]} cm</td><td>{SIZE_GUIDE[s][1]} cm</td></tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        </div>
      </Section>

      <section id="ulasan" className="scroll-mt-20 border-t border-[#E2E2E0] py-16">
        <Section>
          <div className="grid gap-10 lg:grid-cols-[280px_1fr]">
            <div>
              <div className="micro text-[#767676]">Ulasan & rating</div>
              <div className="mt-3 text-5xl font-light">{count ? avg.toFixed(1) : '–'}</div>
              <div className="mt-2"><Stars value={avg} size="size-4" /></div>
              <div className="mt-2 text-[12px] text-[#767676]">{count} ulasan dari pembeli terverifikasi</div>
              <div className="mt-6 space-y-1.5">
                {[5, 4, 3, 2, 1].map((n) => {
                  const c = list.filter((r) => r.rating === n).length
                  return (
                    <div key={n} className="flex items-center gap-3 text-[11px] text-[#767676]">
                      <span className="w-2">{n}</span>
                      <span className="h-1 flex-1 overflow-hidden rounded-full bg-[#E2E2E0]"><span className="block h-full bg-[#111111]" style={{ width: `${count ? (c / count) * 100 : 0}%` }} /></span>
                      <span className="w-4 text-right">{c}</span>
                    </div>
                  )
                })}
              </div>
            </div>
            <div>
              {list.length ? (
                <ul className="divide-y divide-[#E2E2E0]">
                  {list.map((r) => (
                    <li key={r.id} className="py-6 first:pt-0">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <span className="grid size-8 place-items-center rounded-full bg-[#ECECEA] text-[11px]">{r.userName[0]}</span>
                          <div>
                            <div className="text-[13px]">{r.userName}</div>
                            <Stars value={r.rating} />
                          </div>
                        </div>
                        <span className="text-[11px] text-[#767676]">{date(r.createdAt)}</span>
                      </div>
                      <p className="mt-3 text-[13px] leading-relaxed text-[#444]">{r.text}</p>
                      {r.reply && (
                        <div className="mt-3 rounded-xl bg-white p-4 text-[12px] leading-relaxed">
                          <div className="micro mb-1 text-[#767676]">Balasan FRAYO</div>
                          {r.reply}
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <Empty title="Belum ada ulasan" text="Ulasan bisa diberikan pembeli setelah pesanan diterima." />
              )}
            </div>
          </div>
        </Section>
      </section>

      {related.length > 0 && (
        <section className="border-t border-[#E2E2E0] py-16">
          <Section>
            <h2 className="text-2xl font-light tracking-tight">Mungkin kamu suka</h2>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {related.map((x, i) => <ProductCard key={x.id} p={x} delay={i * 50} />)}
            </div>
          </Section>
        </section>
      )}
    </>
  )
}
