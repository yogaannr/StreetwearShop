import { Icon, Section, btn } from '../components/ui'
import { STORE } from '../lib/data'
import { Link } from '../lib/router'
import { useStore } from '../lib/store'

export function About() {
  const { products, orders } = useStore()
  return (
    <>
      <Section className="py-14 md:py-20">
        <div className="anim-rise micro text-[#767676]">Tentang kami · Profil toko</div>
        <h1 className="anim-rise mt-4 max-w-3xl text-4xl font-light leading-[1.1] tracking-tight md:text-6xl" style={{ animationDelay: '60ms' }}>
          Pakaian harian yang dibuat pelan-pelan, untuk dipakai lama.
        </h1>
        <div className="mt-14 grid gap-12 md:grid-cols-[1.2fr_1fr]">
          <div className="anim-rise relative aspect-[4/3] overflow-hidden rounded-2xl bg-[#ECECEA]" style={{ animationDelay: '120ms' }}>
            <div className="absolute inset-x-0 top-[14%] h-1 bg-gradient-to-b from-[#dcdcda] via-[#9c9c9a] to-[#c6c6c4]" />
            <div className="absolute inset-x-0 top-[14%] flex justify-center">
              {products.filter((p) => p.side).slice(0, 7).map((p) => (
                <img key={p.id} src={p.side} alt="" className="-mx-1 h-[70%] max-h-[340px] object-contain" style={{ height: 'min(26vw, 300px)' }} />
              ))}
            </div>
          </div>
          <div className="space-y-6 text-[15px] leading-relaxed text-[#444]">
            <p>{STORE.name} adalah UMKM pakaian asal Yogyakarta yang berdiri sejak 2021. Kami memproduksi kaos, kemeja, polo, dan hoodie dalam jumlah kecil bersama penjahit lokal.</p>
            <p>Setiap koleksi dimulai dari bahan: katun tebal yang jatuh rapi, flanel yang lembut, dan fleece yang tetap nyaman di iklim tropis. Kami percaya pakaian yang baik tidak perlu banyak, cukup tepat.</p>
            <div className="grid grid-cols-3 gap-4 border-y border-[#E2E2E0] py-6">
              {[[`${products.length}`, 'Produk aktif'], [`${orders.length + 1200}+`, 'Pesanan terkirim'], ['4.8', 'Rating rata-rata']].map(([n, l]) => (
                <div key={l}><div className="text-2xl font-light text-[#111111]">{n}</div><div className="micro mt-1 text-[#767676]">{l}</div></div>
              ))}
            </div>
          </div>
        </div>
      </Section>
      <section className="border-t border-[#E2E2E0] py-16">
        <Section className="grid gap-6 md:grid-cols-3">
          <a href={`https://wa.me/${STORE.whatsapp}`} target="_blank" rel="noreferrer" className="group rounded-2xl border border-[#E2E2E0] bg-white p-7 transition-all hover:border-[#111111]">
            <div className="flex items-center justify-between">{Icon.chat}<span className="transition-transform group-hover:translate-x-1">{Icon.arrowR}</span></div>
            <div className="mt-8 text-[15px]">WhatsApp</div>
            <div className="text-[13px] text-[#767676]">+62 812 3456 7890 · Tanya ukuran & stok</div>
          </a>
          <a href={`https://instagram.com/${STORE.instagram}`} target="_blank" rel="noreferrer" className="group rounded-2xl border border-[#E2E2E0] bg-white p-7 transition-all hover:border-[#111111]">
            <div className="flex items-center justify-between">{Icon.ig}<span className="transition-transform group-hover:translate-x-1">{Icon.arrowR}</span></div>
            <div className="mt-8 text-[15px]">Instagram</div>
            <div className="text-[13px] text-[#767676]">@{STORE.instagram} · Koleksi & restock</div>
          </a>
          <div className="rounded-2xl border border-[#E2E2E0] bg-white p-7">
            {Icon.truck}
            <div className="mt-8 text-[15px]">Studio & toko</div>
            <div className="text-[13px] text-[#767676]">{STORE.address}<br />{STORE.hours}</div>
          </div>
        </Section>
      </section>
    </>
  )
}

type Node = { label: string; to?: string; children?: string[] }
const AREAS: { title: string; tag: string; note: string; pages: Node[] }[] = [
  {
    title: 'Area publik', tag: 'Tanpa login', note: 'Katalog dapat dilihat tanpa akun. Tombol keranjang / beli sekarang mengarahkan ke login atau daftar.',
    pages: [
      { label: 'Beranda', to: '/', children: ['Garment rail interaktif', 'Produk terbaru', 'Lookbook', 'Produk unggulan'] },
      { label: 'Blog', to: '/blog', children: ['Daftar artikel', 'Filter kategori', 'Detail artikel + produk terkait'] },
      { label: 'Katalog produk', to: '/katalog', children: ['Kaos', 'Kemeja', 'Polo', 'Hoodie / sweater', 'Filter ukuran & harga'] },
      { label: 'Detail produk', to: '/produk/P01', children: ['Foto, bahan, ukuran', 'Harga & label stok', 'Ulasan & rating', 'Keranjang / beli sekarang'] },
      { label: 'Tentang kami', to: '/tentang', children: ['Profil toko', 'Tautan WhatsApp / IG'] },
      { label: 'Daftar akun', to: '/daftar', children: ['Form nama, kontak, sandi'] },
      { label: 'Login pembeli', to: '/masuk', children: ['Kembali ke produk tadi'] },
    ],
  },
  {
    title: 'Area pembeli', tag: 'Wajib login', note: 'Alur pemesanan hingga pascapemesanan: lacak, terima, ulas, retur.',
    pages: [
      { label: 'Keranjang', to: '/keranjang', children: ['Ubah jumlah / hapus', 'Estimasi total'] },
      { label: 'Checkout', to: '/checkout', children: ['Kontak & alamat', 'Metode pengiriman', 'Metode pembayaran', 'Ringkasan pesanan'] },
      { label: 'Instruksi pembayaran', to: '/pesanan', children: ['Konfirmasi pesanan', 'Tombol “Saya sudah bayar”'] },
      { label: 'Riwayat pesanan', to: '/pesanan', children: ['Daftar + filter status'] },
      { label: 'Detail pesanan', to: '/pesanan/FRY-31C7', children: ['Rincian + jejak status', 'Lacak pengiriman', 'Pesanan diterima', 'Beri ulasan', 'Ajukan retur + status'] },
      { label: 'Akun', to: '/akun', children: ['Logout'] },
    ],
  },
  {
    title: 'Panel admin', tag: 'Pemilik UMKM', note: 'Hanya dapat diakses akun admin.',
    pages: [
      { label: 'Login admin', to: '/admin/masuk', children: ['Username + kata sandi'] },
      { label: 'Kelola produk', to: '/admin', children: ['Daftar produk', 'Tambah produk', 'Ubah foto / harga / stok', 'Hapus produk'] },
      { label: 'Kelola pesanan', to: '/admin/pesanan', children: ['Daftar pesanan', 'Verifikasi pembayaran', 'Ubah status pesanan', 'Input resi + status kirim'] },
      { label: 'Kelola retur', to: '/admin/retur', children: ['Daftar retur', 'Setujui / tolak', 'Update status retur'] },
      { label: 'Kelola ulasan', to: '/admin/ulasan', children: ['Tanggapi ulasan', 'Sembunyikan ulasan'] },
    ],
  },
]

export function Sitemap() {
  const pages = AREAS.reduce((n, a) => n + a.pages.length, 0)
  const subs = AREAS.reduce((n, a) => n + a.pages.reduce((m, p) => m + (p.children?.length ?? 0), 0), 0)
  return (
    <Section className="py-14 md:py-20">
      <div className="anim-rise micro text-[#767676]">Sitemap · {AREAS.length} area · {pages} halaman · {subs} sub-bagian</div>
      <h1 className="anim-rise mt-3 text-4xl font-light tracking-tight md:text-5xl">Peta situs {STORE.name}</h1>
      <p className="mt-3 max-w-xl text-[14px] text-[#767676]">Semua halaman di website katalog & pemesanan. Klik halaman untuk membukanya.</p>

      <div className="mt-14 space-y-16">
        {AREAS.map((a, ai) => (
          <section key={a.title} className="anim-rise" style={{ animationDelay: `${ai * 80}ms` }}>
            <div className="flex flex-wrap items-baseline gap-3 border-b border-[#E2E2E0] pb-4">
              <span className="text-[12px] text-[#767676]">0{ai + 1}</span>
              <h2 className="text-2xl font-light tracking-tight">{a.title}</h2>
              <span className="micro rounded-full border border-[#E2E2E0] bg-white px-2.5 py-1">{a.tag}</span>
              <p className="w-full text-[12px] text-[#767676] md:ml-auto md:w-auto">{a.note}</p>
            </div>
            <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {a.pages.map((p) => (
                <Link key={p.label} to={p.to ?? '/'} className="group rounded-2xl border border-[#E2E2E0] bg-white p-5 transition-all hover:-translate-y-0.5 hover:border-[#111111]">
                  <div className="flex items-center justify-between">
                    <span className="text-[14px]">{p.label}</span>
                    <span className="text-[#767676] transition-all group-hover:translate-x-1 group-hover:text-[#111111]">{Icon.arrowR}</span>
                  </div>
                  <ul className="mt-4 space-y-1.5 border-l border-[#E2E2E0] pl-4">
                    {p.children?.map((c) => <li key={c} className="text-[12px] text-[#767676]">{c}</li>)}
                  </ul>
                </Link>
              ))}
            </div>
          </section>
        ))}
      </div>
      <div className="mt-16 flex flex-wrap gap-3">
        <Link to="/katalog" className={btn.dark}>Mulai belanja</Link>
        <Link to="/admin" className={btn.line}>Buka panel admin</Link>
      </div>
    </Section>
  )
}
