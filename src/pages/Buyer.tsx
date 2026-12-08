import { useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Area, Badge, Breadcrumb, Choice, Empty, Field, Icon, PageHead, Section, Select, Stars, btn } from '../components/ui'
import { ORDER_STATUS, PAYMENTS, SHIPPING, type Order, type OrderStatus } from '../lib/data'
import { date, dateTime, rp } from '../lib/format'
import { Link, navigate } from '../lib/router'
import { useStore } from '../lib/store'

const Card = ({ children, className = '' }: { children: ReactNode; className?: string }) => (
  <div className={`rounded-2xl border border-[#E2E2E0] bg-white p-6 ${className}`}>{children}</div>
)

function Summary({ subtotal, shipping, children }: { subtotal: number; shipping?: number; children?: ReactNode }) {
  return (
    <Card className="lg:sticky lg:top-24">
      <div className="text-[14px] font-medium">Ringkasan</div>
      <dl className="mt-5 space-y-3 text-[13px]">
        <div className="flex justify-between"><dt className="text-[#767676]">Subtotal</dt><dd>{rp(subtotal)}</dd></div>
        <div className="flex justify-between"><dt className="text-[#767676]">Ongkos kirim</dt><dd>{shipping === undefined ? 'Dihitung saat checkout' : shipping === 0 ? 'Gratis' : rp(shipping)}</dd></div>
        <div className="flex justify-between border-t border-[#E2E2E0] pt-3 text-[15px]"><dt>{shipping === undefined ? 'Estimasi total' : 'Total'}</dt><dd>{rp(subtotal + (shipping ?? SHIPPING[0].cost))}</dd></div>
      </dl>
      {shipping === undefined && <p className="mt-2 text-[11px] text-[#767676]">Estimasi memakai ongkir reguler {rp(SHIPPING[0].cost)}.</p>}
      {children && <div className="mt-6">{children}</div>}
    </Card>
  )
}

export function Cart() {
  const { cart, product, setQty, removeCart } = useStore()
  const lines = cart.map((c, i) => ({ c, i, p: product(c.productId) })).filter((l) => l.p)
  const subtotal = lines.reduce((n, l) => n + l.p!.price * l.c.qty, 0)
  return (
    <Section className="py-10 md:py-14">
      <Breadcrumb items={[['Beranda', '/'], ['Keranjang']]} />
      <PageHead label={`${lines.length} produk`} title="Keranjang" />
      {lines.length === 0 ? (
        <Empty title="Keranjangmu masih kosong" text="Jelajahi katalog dan tambahkan produk favoritmu." action={<Link to="/katalog" className={btn.dark}>Lihat katalog</Link>} />
      ) : (
        <div className="grid gap-10 lg:grid-cols-[1fr_360px]">
          <ul className="divide-y divide-[#E2E2E0] border-y border-[#E2E2E0]">
            {lines.map(({ c, i, p }) => {
              const max = p!.stock[c.size]
              return (
                <li key={`${c.productId}-${c.size}`} className="anim-rise flex gap-5 py-6">
                  <Link to={`/produk/${p!.id}`} className="grid size-28 shrink-0 place-items-center rounded-xl bg-[#ECECEA]">
                    <img src={p!.front} alt="" className="h-24 object-contain" />
                  </Link>
                  <div className="flex flex-1 flex-col">
                    <div className="flex justify-between gap-4">
                      <div>
                        <div className="micro text-[#767676]">{p!.color} · Ukuran {c.size}</div>
                        <Link to={`/produk/${p!.id}`} className="mt-1 block text-[14px]">{p!.name}</Link>
                        <div className="mt-1 text-[12px] text-[#767676]">{rp(p!.price)}</div>
                      </div>
                      <div className="text-[14px]">{rp(p!.price * c.qty)}</div>
                    </div>
                    <div className="mt-auto flex items-center justify-between pt-4">
                      <div className="flex items-center rounded-full border border-[#E2E2E0]">
                        <button onClick={() => setQty(i, c.qty - 1)} className="grid size-9 place-items-center" aria-label="Kurangi">{Icon.minus}</button>
                        <span className="w-6 text-center text-[13px]">{c.qty}</span>
                        <button onClick={() => setQty(i, Math.min(max, c.qty + 1))} disabled={c.qty >= max} className="grid size-9 place-items-center disabled:opacity-30" aria-label="Tambah">{Icon.plus}</button>
                      </div>
                      <button onClick={() => removeCart(i)} className="flex items-center gap-1.5 text-[12px] text-[#767676] transition-colors hover:text-[#9b2c2c]">{Icon.trash} Hapus</button>
                    </div>
                    {c.qty > max && <p className="mt-2 text-[11px] text-[#9b2c2c]">Stok tersisa {max}. Kurangi jumlah.</p>}
                  </div>
                </li>
              )
            })}
          </ul>
          <Summary subtotal={subtotal}>
            <Link to="/checkout" className={`${btn.dark} w-full`}>Lanjut ke checkout</Link>
            <Link to="/katalog" className="mt-3 block text-center text-[12px] text-[#767676] hover:text-[#111111]">Lanjut belanja</Link>
          </Summary>
        </div>
      )}
    </Section>
  )
}

export function Checkout() {
  const store = useStore()
  const { cart, product, user } = store
  const last = store.orders.find((o) => o.userId === user?.id)
  const [c, setC] = useState({
    name: last?.contact.name ?? user?.name ?? '', phone: last?.contact.phone ?? user?.phone ?? '',
    address: last?.contact.address ?? '', city: last?.contact.city ?? '', postal: last?.contact.postal ?? '',
  })
  const [ship, setShip] = useState(SHIPPING[0].id)
  const [pay, setPay] = useState(PAYMENTS[0].id)
  const lines = cart.map((x) => ({ x, p: product(x.productId) })).filter((l) => l.p)
  const subtotal = lines.reduce((n, l) => n + l.p!.price * l.x.qty, 0)
  const shipping = SHIPPING.find((s) => s.id === ship)!
  const payment = PAYMENTS.find((p) => p.id === pay)!
  const set = (k: keyof typeof c) => (e: React.ChangeEvent<HTMLInputElement>) => setC({ ...c, [k]: e.target.value })

  if (!lines.length) return <Section className="py-20"><Empty title="Tidak ada yang di-checkout" text="Tambahkan produk ke keranjang terlebih dulu." action={<Link to="/katalog" className={btn.dark}>Lihat katalog</Link>} /></Section>

  const submit = (e: FormEvent) => {
    e.preventDefault()
    const bad = lines.find((l) => l.p!.stock[l.x.size] < l.x.qty)
    if (bad) return store.notify(`Stok ${bad.p!.name} (${bad.x.size}) tidak mencukupi`)
    const id = store.placeOrder({ contact: c, shipping: { id: shipping.id, label: shipping.label, cost: shipping.cost }, payment: { id: payment.id, label: payment.label } }, cart)
    navigate(`/pembayaran/${id}`)
  }

  return (
    <Section className="py-10 md:py-14">
      <Breadcrumb items={[['Keranjang', '/keranjang'], ['Checkout']]} />
      <PageHead label="Langkah 1 dari 2" title="Checkout" />
      <form onSubmit={submit} className="grid gap-10 lg:grid-cols-[1fr_380px]">
        <div className="space-y-10">
          <section className="anim-rise">
            <h2 className="mb-5 flex items-center gap-3 text-[15px]"><span className="grid size-6 place-items-center rounded-full bg-[#111111] text-[11px] text-white">1</span> Kontak & alamat</h2>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nama penerima" required value={c.name} onChange={set('name')} />
              <Field label="No. WhatsApp" type="tel" required value={c.phone} onChange={set('phone')} />
              <div className="sm:col-span-2"><Field label="Alamat lengkap" required value={c.address} onChange={set('address')} placeholder="Nama jalan, nomor rumah, RT/RW" /></div>
              <Field label="Kota / kabupaten" required value={c.city} onChange={set('city')} />
              <Field label="Kode pos" required inputMode="numeric" value={c.postal} onChange={set('postal')} />
            </div>
          </section>
          <section className="anim-rise" style={{ animationDelay: '60ms' }}>
            <h2 className="mb-5 flex items-center gap-3 text-[15px]"><span className="grid size-6 place-items-center rounded-full bg-[#111111] text-[11px] text-white">2</span> Metode pengiriman</h2>
            <div className="space-y-2.5">
              {SHIPPING.map((s) => <Choice key={s.id} active={ship === s.id} onClick={() => setShip(s.id)} title={s.label} sub={s.id === 'pickup' ? 'Studio FRAYO, Sleman' : 'JNE / SiCepat'} right={s.cost ? rp(s.cost) : 'Gratis'} />)}
            </div>
          </section>
          <section className="anim-rise" style={{ animationDelay: '120ms' }}>
            <h2 className="mb-5 flex items-center gap-3 text-[15px]"><span className="grid size-6 place-items-center rounded-full bg-[#111111] text-[11px] text-white">3</span> Metode pembayaran</h2>
            <div className="grid gap-2.5 sm:grid-cols-2">
              {PAYMENTS.map((p) => <Choice key={p.id} active={pay === p.id} onClick={() => setPay(p.id)} title={p.label} />)}
            </div>
          </section>
        </div>
        <div>
          <Summary subtotal={subtotal} shipping={shipping.cost}>
            <ul className="mb-6 space-y-3 border-b border-[#E2E2E0] pb-6">
              {lines.map(({ x, p }) => (
                <li key={`${x.productId}-${x.size}`} className="flex items-center gap-3">
                  <span className="relative grid size-14 shrink-0 place-items-center rounded-lg bg-[#ECECEA]">
                    <img src={p!.front} alt="" className="h-12 object-contain" />
                    <span className="absolute -right-1.5 -top-1.5 grid size-5 place-items-center rounded-full bg-[#111111] text-[10px] text-white">{x.qty}</span>
                  </span>
                  <span className="flex-1 text-[12px]">{p!.name}<span className="block text-[#767676]">{p!.color} · {x.size}</span></span>
                  <span className="text-[12px]">{rp(p!.price * x.qty)}</span>
                </li>
              ))}
            </ul>
            <button className={`${btn.dark} w-full`}>Buat pesanan</button>
          </Summary>
        </div>
      </form>
    </Section>
  )
}

export function Payment({ id }: { id: string }) {
  const store = useStore()
  const o = store.orders.find((x) => x.id === id && x.userId === store.user?.id)
  if (!o) return <Section className="py-20"><Empty title="Pesanan tidak ditemukan" text="" action={<Link to="/pesanan" className={btn.dark}>Riwayat pesanan</Link>} /></Section>
  const p = PAYMENTS.find((x) => x.id === o.payment.id)!
  const due = new Date(new Date(o.createdAt).getTime() + 24 * 3600 * 1000)
  const waiting = o.status === 'menunggu_pembayaran'
  return (
    <Section className="max-w-3xl py-10 md:py-14">
      <div className="anim-rise text-center">
        <span className="mx-auto grid size-12 place-items-center rounded-full bg-[#111111] text-white">{Icon.check}</span>
        <div className="micro mt-5 text-[#767676]">Konfirmasi pesanan · {o.id}</div>
        <h1 className="mt-2 text-3xl font-light tracking-tight md:text-4xl">{waiting ? 'Pesanan dibuat. Selesaikan pembayaran.' : 'Pembayaran sedang diverifikasi'}</h1>
        {waiting && <p className="mt-3 text-[13px] text-[#767676]">Bayar sebelum {due.toLocaleString('id-ID', { weekday: 'long', day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>}
      </div>
      <Card className="anim-rise mt-10">
        <div className="micro text-[#767676]">Instruksi pembayaran</div>
        <div className="mt-4 grid gap-6 sm:grid-cols-2">
          <div>
            <div className="text-[12px] text-[#767676]">Metode</div>
            <div className="mt-1 text-[15px]">{p.label}</div>
            <div className="mt-4 text-[12px] text-[#767676]">{p.id === 'qris' ? 'Kode' : 'Nomor tujuan'}</div>
            <div className="mt-1 flex items-center gap-3 text-[18px] tracking-wide">
              {p.account}
              {p.id !== 'qris' && <button onClick={() => { navigator.clipboard?.writeText(p.account.replace(/\s/g, '')); store.notify('Nomor disalin') }} className={btn.small}>Salin</button>}
            </div>
            <div className="mt-1 text-[12px] text-[#767676]">a.n. {p.holder}</div>
          </div>
          <div className="rounded-xl bg-[#F5F5F3] p-5">
            {p.id === 'qris' ? (
              <div className="mx-auto grid size-32 grid-cols-8 gap-0.5 rounded-md bg-white p-2" aria-label="QR pembayaran">
                {Array.from({ length: 64 }, (_, i) => <span key={i} className={(i * 7 + (i >> 3) * 3) % 5 < 2 ? 'bg-[#111111]' : ''} />)}
              </div>
            ) : (
              <>
                <div className="text-[12px] text-[#767676]">Total transfer</div>
                <div className="mt-1 text-2xl font-light">{rp(o.total)}</div>
                <p className="mt-3 text-[11px] leading-relaxed text-[#767676]">Transfer sesuai nominal agar pesanan cepat diverifikasi.</p>
              </>
            )}
          </div>
        </div>
        <ol className="mt-6 list-decimal space-y-1.5 border-t border-[#E2E2E0] pl-5 pt-6 text-[13px] text-[#555]">
          <li>Lakukan pembayaran ke {p.id === 'qris' ? 'kode QRIS di atas' : 'nomor tujuan di atas'} sebesar <b className="font-medium text-[#111111]">{rp(o.total)}</b>.</li>
          <li>Simpan bukti pembayaran.</li>
          <li>Tekan tombol “Saya sudah bayar”. Admin akan memverifikasi dalam 1×24 jam.</li>
        </ol>
      </Card>
      <div className="mt-8 flex flex-col gap-3 sm:flex-row">
        {waiting ? (
          <button onClick={() => { store.markPaid(o.id); store.notify('Terima kasih! Pembayaran akan diverifikasi'); navigate(`/pesanan/${o.id}`) }} className={`${btn.dark} flex-1`}>Saya sudah bayar</button>
        ) : (
          <Link to={`/pesanan/${o.id}`} className={`${btn.dark} flex-1`}>Lihat detail pesanan</Link>
        )}
        <Link to="/pesanan" className={`${btn.line} flex-1`}>Riwayat pesanan</Link>
      </div>
    </Section>
  )
}

const FILTERS: (OrderStatus | 'semua')[] = ['semua', 'menunggu_pembayaran', 'menunggu_verifikasi', 'diproses', 'dikirim', 'diterima', 'dibatalkan']

export function Orders() {
  const { orders, user } = useStore()
  const [f, setF] = useState<OrderStatus | 'semua'>('semua')
  const mine = orders.filter((o) => o.userId === user?.id)
  const list = mine.filter((o) => f === 'semua' || o.status === f)
  return (
    <Section className="py-10 md:py-14">
      <Breadcrumb items={[['Akun', '/akun'], ['Riwayat pesanan']]} />
      <PageHead label={`${mine.length} pesanan`} title="Riwayat pesanan" />
      <div className="no-scrollbar -mx-5 mb-8 flex gap-2 overflow-x-auto px-5 md:mx-0 md:px-0">
        {FILTERS.map((s) => {
          const n = s === 'semua' ? mine.length : mine.filter((o) => o.status === s).length
          return (
            <button key={s} onClick={() => setF(s)} className={`shrink-0 rounded-full border px-4 py-2 text-[12px] transition-all ${f === s ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E2E2E0] bg-white hover:border-[#111111]'}`}>
              {s === 'semua' ? 'Semua' : ORDER_STATUS[s]} <span className="opacity-60">{n}</span>
            </button>
          )
        })}
      </div>
      {list.length ? (
        <ul className="space-y-3">
          {list.map((o, i) => (
            <li key={o.id} className="anim-rise" style={{ animationDelay: `${i * 40}ms` }}>
              <Link to={`/pesanan/${o.id}`} className="group flex flex-wrap items-center gap-5 rounded-2xl border border-[#E2E2E0] bg-white p-5 transition-all hover:border-[#111111]">
                <div className="flex -space-x-3">
                  {o.items.slice(0, 3).map((it, j) => (
                    <span key={j} className="grid size-14 place-items-center rounded-xl border-2 border-white bg-[#ECECEA]"><img src={it.img} alt="" className="h-12 object-contain" /></span>
                  ))}
                </div>
                <div className="min-w-40 flex-1">
                  <div className="text-[13px]">{o.id}</div>
                  <div className="text-[12px] text-[#767676]">{date(o.createdAt)} · {o.items.reduce((n, x) => n + x.qty, 0)} item</div>
                </div>
                <Badge status={o.status} />
                <div className="w-28 text-right text-[14px]">{rp(o.total)}</div>
                <span className="text-[#767676] transition-transform group-hover:translate-x-1">{Icon.arrowR}</span>
              </Link>
            </li>
          ))}
        </ul>
      ) : (
        <Empty title="Belum ada pesanan" text={f === 'semua' ? 'Pesananmu akan muncul di sini.' : 'Tidak ada pesanan dengan status ini.'} action={f === 'semua' ? <Link to="/katalog" className={btn.dark}>Mulai belanja</Link> : undefined} />
      )}
    </Section>
  )
}

const FLOW: OrderStatus[] = ['menunggu_pembayaran', 'menunggu_verifikasi', 'diproses', 'dikirim', 'diterima']

function trackingSteps(o: Order) {
  const sent = o.history.find((h) => h.status === 'dikirim')
  if (!sent) return []
  const t = new Date(sent.at).getTime()
  const steps = [
    { at: t, text: `Paket diserahkan ke ${o.courier ?? 'kurir'} — Sleman` },
    { at: t + 5 * 3600e3, text: 'Paket tiba di gudang sortir Yogyakarta' },
    { at: t + 14 * 3600e3, text: `Paket dalam perjalanan ke ${o.contact.city}` },
    { at: t + 26 * 3600e3, text: 'Paket dibawa kurir menuju alamat penerima' },
  ].filter((s) => s.at <= Date.now() || o.status === 'diterima')
  if (o.status === 'diterima') steps.push({ at: new Date(o.history.find((h) => h.status === 'diterima')!.at).getTime(), text: `Paket diterima oleh ${o.contact.name}` })
  return steps.reverse()
}

export function OrderDetail({ id }: { id: string }) {
  const store = useStore()
  const o = store.orders.find((x) => x.id === id && x.userId === store.user?.id)
  const ret = store.returns.find((r) => r.orderId === id)
  const [reviewFor, setReviewFor] = useState<string | null>(null)
  const [rating, setRating] = useState(5)
  const [text, setText] = useState('')
  const [retOpen, setRetOpen] = useState(false)
  const [reason, setReason] = useState('Ukuran tidak sesuai')
  const [detail, setDetail] = useState('')
  const tracking = useMemo(() => (o ? trackingSteps(o) : []), [o])

  if (!o) return <Section className="py-20"><Empty title="Pesanan tidak ditemukan" text="" action={<Link to="/pesanan" className={btn.dark}>Riwayat pesanan</Link>} /></Section>

  const reached = (s: OrderStatus) => o.history.some((h) => h.status === s)
  const when = (s: OrderStatus) => [...o.history].reverse().find((h) => h.status === s)?.at
  const received = o.status === 'diterima'
  const returnWindow = received && Date.now() - new Date(when('diterima')!).getTime() < 7 * 86400e3

  return (
    <Section className="py-10 md:py-14">
      <Breadcrumb items={[['Riwayat pesanan', '/pesanan'], [o.id]]} />
      <PageHead label={`Dipesan ${dateTime(o.createdAt)}`} title={`Pesanan ${o.id}`}>
        <Badge status={o.status} />
      </PageHead>

      {/* status trail */}
      {o.status !== 'dibatalkan' && (
        <Card className="anim-rise mb-8">
          <ol className="grid grid-cols-5 gap-2">
            {FLOW.map((s, i) => {
              const done = reached(s)
              const current = o.status === s
              return (
                <li key={s} className="relative">
                  {i > 0 && <span className={`absolute right-1/2 top-3 h-px w-full ${done ? 'bg-[#111111]' : 'bg-[#E2E2E0]'}`} />}
                  <span className={`relative mx-auto grid size-6 place-items-center rounded-full border text-[10px] transition-all ${done ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E2E2E0] bg-white text-[#a5a5a3]'} ${current ? 'ring-4 ring-[#111111]/10' : ''}`}>
                    {done ? Icon.check : i + 1}
                  </span>
                  <div className="mt-2 text-center text-[10px] leading-tight md:text-[11px]">{ORDER_STATUS[s]}</div>
                  <div className="mt-0.5 hidden text-center text-[10px] text-[#767676] md:block">{when(s) ? dateTime(when(s)!) : ''}</div>
                </li>
              )
            })}
          </ol>
        </Card>
      )}

      <div className="grid gap-8 lg:grid-cols-[1fr_380px]">
        <div className="space-y-8">
          {o.status === 'menunggu_pembayaran' && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-[#FFF4E0] p-5">
              <div className="text-[13px] text-[#8a5a00]">Pesanan menunggu pembayaran {rp(o.total)}.</div>
              <Link to={`/pembayaran/${o.id}`} className={btn.dark}>Lihat instruksi pembayaran</Link>
            </div>
          )}

          {(o.status === 'dikirim' || received) && (
            <Card className="anim-rise">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="flex items-center gap-3">{Icon.truck}<span className="text-[14px] font-medium">Lacak pengiriman</span></div>
                <span className="text-[12px] text-[#767676]">{o.courier} · <span className="text-[#111111]">{o.resi}</span></span>
              </div>
              <ol className="mt-6 space-y-5 border-l border-[#E2E2E0] pl-6">
                {tracking.map((t, i) => (
                  <li key={i} className="relative">
                    <span className={`absolute -left-[29px] top-1 size-2.5 rounded-full ${i === 0 ? 'bg-[#111111] ring-4 ring-[#111111]/10' : 'bg-[#cfcfcd]'}`} />
                    <div className={`text-[13px] ${i === 0 ? '' : 'text-[#767676]'}`}>{t.text}</div>
                    <div className="text-[11px] text-[#a5a5a3]">{dateTime(new Date(t.at).toISOString())}</div>
                  </li>
                ))}
              </ol>
              {o.status === 'dikirim' && (
                <button onClick={() => { store.markReceived(o.id); store.notify('Pesanan ditandai diterima') }} className={`${btn.dark} mt-6 w-full`}>Pesanan sudah diterima</button>
              )}
            </Card>
          )}

          <Card>
            <div className="text-[14px] font-medium">Rincian produk</div>
            <ul className="mt-4 divide-y divide-[#E2E2E0]">
              {o.items.map((it) => {
                const done = o.reviewed.includes(it.productId)
                const open = reviewFor === it.productId
                return (
                  <li key={`${it.productId}-${it.size}`} className="py-4">
                    <div className="flex items-center gap-4">
                      <Link to={`/produk/${it.productId}`} className="grid size-16 shrink-0 place-items-center rounded-xl bg-[#ECECEA]"><img src={it.img} alt="" className="h-14 object-contain" /></Link>
                      <div className="flex-1">
                        <div className="text-[13px]">{it.name}</div>
                        <div className="text-[12px] text-[#767676]">Ukuran {it.size} · {it.qty} × {rp(it.price)}</div>
                      </div>
                      {received && (done ? <span className="micro text-[#24653d]">Sudah diulas</span> : !open && <button onClick={() => { setReviewFor(it.productId); setRating(5); setText('') }} className={btn.small}>Beri ulasan</button>)}
                    </div>
                    {open && (
                      <form
                        onSubmit={(e) => { e.preventDefault(); store.addReview(o.id, it.productId, rating, text); setReviewFor(null); store.notify('Ulasan terkirim. Terima kasih!') }}
                        className="anim-rise mt-4 space-y-4 rounded-xl bg-[#F5F5F3] p-4"
                      >
                        <div className="flex items-center gap-1">
                          {[1, 2, 3, 4, 5].map((n) => (
                            <button type="button" key={n} onClick={() => setRating(n)} aria-label={`${n} bintang`} className="transition-transform hover:scale-110">
                              <svg viewBox="0 0 24 24" className="size-6" fill={n <= rating ? '#111111' : '#d9d9d7'}><path d="m12 3 2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9Z" /></svg>
                            </button>
                          ))}
                        </div>
                        <Area label="Ulasan" required value={text} onChange={(e) => setText(e.target.value)} placeholder="Ceritakan bahan, ukuran, dan kualitasnya" />
                        <div className="flex gap-2">
                          <button className={btn.dark}>Kirim ulasan</button>
                          <button type="button" onClick={() => setReviewFor(null)} className={btn.line}>Batal</button>
                        </div>
                      </form>
                    )}
                  </li>
                )
              })}
            </ul>
          </Card>

          {/* returns */}
          {ret ? (
            <Card>
              <div className="flex items-center justify-between">
                <div className="text-[14px] font-medium">Retur {ret.id}</div>
                <Badge status={ret.status} />
              </div>
              <p className="mt-2 text-[13px] text-[#555]">{ret.reason} — {ret.detail}</p>
              {ret.note && <p className="mt-3 rounded-xl bg-[#F5F5F3] p-3 text-[12px]"><span className="micro block text-[#767676]">Catatan admin</span>{ret.note}</p>}
              <ol className="mt-5 space-y-2 border-l border-[#E2E2E0] pl-5 text-[12px]">
                {[...ret.history].reverse().map((h, i) => (
                  <li key={i} className={i ? 'text-[#767676]' : ''}>{dateTime(h.at)} · <span className="capitalize">{h.status}</span>{h.note ? ` — ${h.note}` : ''}</li>
                ))}
              </ol>
            </Card>
          ) : (
            received && (
              <Card>
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <div className="text-[14px] font-medium">Ajukan retur</div>
                    <div className="text-[12px] text-[#767676]">{returnWindow ? 'Retur atau tukar ukuran maksimal 7 hari setelah diterima.' : 'Masa retur 7 hari sudah lewat.'}</div>
                  </div>
                  {returnWindow && !retOpen && <button onClick={() => setRetOpen(true)} className={btn.small}>Ajukan retur</button>}
                </div>
                {retOpen && (
                  <form onSubmit={(e) => { e.preventDefault(); store.requestReturn(o.id, reason, detail); setRetOpen(false); store.notify('Pengajuan retur terkirim') }} className="anim-rise mt-5 space-y-4">
                    <Select label="Alasan" value={reason} onChange={(e) => setReason(e.target.value)}>
                      {['Ukuran tidak sesuai', 'Produk cacat / rusak', 'Warna berbeda dari foto', 'Salah kirim produk'].map((r) => <option key={r}>{r}</option>)}
                    </Select>
                    <Area label="Keterangan" required value={detail} onChange={(e) => setDetail(e.target.value)} placeholder="Jelaskan produk dan ukuran yang ingin diretur / ditukar" />
                    <div className="flex gap-2">
                      <button className={btn.dark}>Kirim pengajuan</button>
                      <button type="button" onClick={() => setRetOpen(false)} className={btn.line}>Batal</button>
                    </div>
                  </form>
                )}
              </Card>
            )
          )}
        </div>

        <div className="space-y-6">
          <Card>
            <div className="text-[14px] font-medium">Pembayaran</div>
            <dl className="mt-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between"><dt className="text-[#767676]">Subtotal</dt><dd>{rp(o.subtotal)}</dd></div>
              <div className="flex justify-between"><dt className="text-[#767676]">{o.shipping.label}</dt><dd>{o.shipping.cost ? rp(o.shipping.cost) : 'Gratis'}</dd></div>
              <div className="flex justify-between border-t border-[#E2E2E0] pt-2.5 text-[15px]"><dt>Total</dt><dd>{rp(o.total)}</dd></div>
              <div className="flex justify-between pt-1"><dt className="text-[#767676]">Metode</dt><dd>{o.payment.label}</dd></div>
            </dl>
          </Card>
          <Card>
            <div className="text-[14px] font-medium">Alamat pengiriman</div>
            <p className="mt-3 text-[13px] leading-relaxed text-[#555]">{o.contact.name} · {o.contact.phone}<br />{o.contact.address}<br />{o.contact.city} {o.contact.postal}</p>
          </Card>
          <Card>
            <div className="text-[14px] font-medium">Jejak status</div>
            <ol className="mt-4 space-y-3 text-[12px]">
              {[...o.history].reverse().map((h, i) => (
                <li key={i} className="flex justify-between gap-3">
                  <span className={i ? 'text-[#767676]' : ''}>{ORDER_STATUS[h.status]}{h.note && <span className="block text-[11px] text-[#a5a5a3]">{h.note}</span>}</span>
                  <span className="shrink-0 text-[#a5a5a3]">{dateTime(h.at)}</span>
                </li>
              ))}
            </ol>
          </Card>
        </div>
      </div>
    </Section>
  )
}

export function Account() {
  const store = useStore()
  const u = store.user!
  const mine = store.orders.filter((o) => o.userId === u.id)
  const active = mine.filter((o) => !['diterima', 'dibatalkan'].includes(o.status)).length
  const reviews = store.reviews.filter((r) => r.userId === u.id)
  return (
    <Section className="py-10 md:py-14">
      <PageHead label="Akun saya" title={`Halo, ${u.name.split(' ')[0]}`}>
        <button onClick={() => { store.logout(); store.notify('Kamu sudah keluar'); navigate('/') }} className={btn.line}>Logout</button>
      </PageHead>
      <div className="grid gap-6 md:grid-cols-3">
        {[[`${active}`, 'Pesanan aktif', '/pesanan'], [`${mine.length}`, 'Total pesanan', '/pesanan'], [`${store.cartCount}`, 'Item di keranjang', '/keranjang']].map(([n, l, to], i) => (
          <Link key={l} to={to} className="anim-rise group rounded-2xl border border-[#E2E2E0] bg-white p-6 transition-all hover:border-[#111111]" style={{ animationDelay: `${i * 60}ms` }}>
            <div className="text-4xl font-light">{n}</div>
            <div className="mt-2 flex items-center justify-between text-[12px] text-[#767676]">{l}<span className="transition-transform group-hover:translate-x-1">{Icon.arrowR}</span></div>
          </Link>
        ))}
      </div>
      <div className="mt-6 grid gap-6 md:grid-cols-2">
        <Card>
          <div className="text-[14px] font-medium">Profil</div>
          <dl className="mt-4 space-y-3 text-[13px]">
            {[['Nama', u.name], ['Email', u.email], ['WhatsApp', u.phone]].map(([k, v]) => (
              <div key={k} className="flex justify-between border-b border-[#E2E2E0] pb-3 last:border-0"><dt className="text-[#767676]">{k}</dt><dd>{v}</dd></div>
            ))}
          </dl>
        </Card>
        <Card>
          <div className="text-[14px] font-medium">Ulasan saya</div>
          {reviews.length ? (
            <ul className="mt-4 space-y-3">
              {reviews.slice(0, 3).map((r) => (
                <li key={r.id} className="text-[12px]">
                  <Stars value={r.rating} /> <Link to={`/produk/${r.productId}`} className="ml-1 underline-offset-4 hover:underline">{store.product(r.productId)?.name}</Link>
                  <p className="mt-1 line-clamp-2 text-[#767676]">{r.text}</p>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-[12px] text-[#767676]">Belum ada ulasan.</p>
          )}
        </Card>
      </div>
    </Section>
  )
}
