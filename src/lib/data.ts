export type Category = 'kaos' | 'kemeja' | 'polo' | 'hoodie'
export type Size = 'S' | 'M' | 'L' | 'XL'
export const SIZES: Size[] = ['S', 'M', 'L', 'XL']

export const CATEGORIES: { id: Category; label: string }[] = [
  { id: 'kaos', label: 'Kaos' },
  { id: 'kemeja', label: 'Kemeja' },
  { id: 'polo', label: 'Polo' },
  { id: 'hoodie', label: 'Hoodie / Sweater' },
]

export type Product = {
  id: string
  name: string
  category: Category
  price: number
  color: string
  front: string
  side?: string // folded view; products with a side view hang on the garment rail
  sideRatio?: number
  material: string
  description: string
  stock: Record<Size, number>
  featured?: boolean
  isNew?: boolean
  createdAt: string
}

export type User = { id: string; name: string; email: string; phone: string; password: string }
export type CartItem = { productId: string; size: Size; qty: number }

export type OrderStatus = 'menunggu_pembayaran' | 'menunggu_verifikasi' | 'diproses' | 'dikirim' | 'diterima' | 'dibatalkan'
export const ORDER_STATUS: Record<OrderStatus, string> = {
  menunggu_pembayaran: 'Menunggu pembayaran',
  menunggu_verifikasi: 'Menunggu verifikasi',
  diproses: 'Diproses',
  dikirim: 'Dikirim',
  diterima: 'Diterima',
  dibatalkan: 'Dibatalkan',
}

export type OrderItem = { productId: string; name: string; img: string; size: Size; qty: number; price: number }
export type Order = {
  id: string
  userId: string
  items: OrderItem[]
  contact: { name: string; phone: string; address: string; city: string; postal: string }
  shipping: { id: string; label: string; cost: number }
  payment: { id: string; label: string }
  subtotal: number
  total: number
  status: OrderStatus
  history: { status: OrderStatus; at: string; note?: string }[]
  courier?: string
  resi?: string
  reviewed: string[]
  createdAt: string
}

export type ReturnStatus = 'diajukan' | 'disetujui' | 'ditolak' | 'diproses' | 'selesai'
export const RETURN_STATUS: Record<ReturnStatus, string> = {
  diajukan: 'Diajukan',
  disetujui: 'Disetujui',
  ditolak: 'Ditolak',
  diproses: 'Barang diproses',
  selesai: 'Selesai',
}
export type ReturnReq = {
  id: string
  orderId: string
  userId: string
  reason: string
  detail: string
  status: ReturnStatus
  note?: string
  history: { status: ReturnStatus; at: string; note?: string }[]
  createdAt: string
}

export type Review = {
  id: string
  productId: string
  userId: string
  userName: string
  orderId: string
  rating: number
  text: string
  reply?: string
  hidden?: boolean
  createdAt: string
}

export const SHIPPING = [
  { id: 'reg', label: 'Reguler (3–5 hari)', cost: 15000 },
  { id: 'exp', label: 'Express (1–2 hari)', cost: 32000 },
  { id: 'pickup', label: 'Ambil di toko', cost: 0 },
]
export const PAYMENTS = [
  { id: 'bca', label: 'Transfer BCA', account: '123 456 7890', holder: 'FRAYO Studio' },
  { id: 'mandiri', label: 'Transfer Mandiri', account: '137 00 1234567 8', holder: 'FRAYO Studio' },
  { id: 'qris', label: 'QRIS', account: 'Pindai kode QR di bawah', holder: 'FRAYO Studio' },
  { id: 'ewallet', label: 'GoPay / OVO / DANA', account: '0812 3456 7890', holder: 'FRAYO Studio' },
]

export const STORE = {
  name: 'FRAYO',
  whatsapp: '6281234567890',
  instagram: 'frayo.studio',
  address: 'Jl. Kaliurang Km 5, Sleman, Yogyakarta',
  hours: 'Senin – Sabtu, 10.00 – 20.00',
}

const r = (key: string) => ({ front: `/rail/${key}-front.webp`, side: `/rail/${key}-side.webp` })
const stock = (s: number, m: number, l: number, xl: number): Record<Size, number> => ({ S: s, M: m, L: l, XL: xl })
const day = (n: number) => new Date(Date.now() - n * 86400000).toISOString()

const HOODIE = 'Fleece 330 gsm, 80% katun 20% poliester. Lapisan dalam brushed, rib di manset dan pinggang.'
const TEE = 'Katun combed 24s heavyweight 220 gsm. Potongan boxy, jahitan rantai di bahu.'
const FLANNEL = 'Flanel katun twill brushed 100%. Kancing tanduk, satu saku dada berpenutup.'
const POLO = 'Katun pique 230 gsm. Kerah rib, tiga kancing, belahan samping.'

export const SEED_PRODUCTS: Product[] = [
  { id: 'P01', name: 'Heavyweight Hoodie', category: 'hoodie', price: 349000, color: 'Hitam', ...r('hoodie0'), sideRatio: 0.31, material: HOODIE, description: 'Hoodie tebal dengan siluet oversized untuk dipakai sepanjang tahun.', stock: stock(4, 8, 6, 3), featured: true, createdAt: day(40) },
  { id: 'P02', name: 'Buffalo Check Flannel', category: 'kemeja', price: 249000, color: 'Merah', ...r('flannel0'), sideRatio: 0.36, material: FLANNEL, description: 'Kemeja flanel motif buffalo check, bisa dipakai sebagai overshirt.', stock: stock(3, 5, 5, 2), featured: true, createdAt: day(32) },
  { id: 'P03', name: 'Boxy Tee', category: 'kaos', price: 129000, color: 'Krem', ...r('tee2'), sideRatio: 0.32, material: TEE, description: 'Kaos polos boxy dengan bahan tebal yang jatuh rapi.', stock: stock(10, 14, 12, 6), isNew: true, createdAt: day(3) },
  { id: 'P04', name: 'Heavyweight Hoodie', category: 'hoodie', price: 349000, color: 'Forest', ...r('hoodie1'), sideRatio: 0.31, material: HOODIE, description: 'Hoodie tebal dengan siluet oversized untuk dipakai sepanjang tahun.', stock: stock(2, 6, 4, 0), isNew: true, featured: true, createdAt: day(5) },
  { id: 'P05', name: 'Overshirt Flannel', category: 'kemeja', price: 249000, color: 'Kobalt', ...r('flannel1'), sideRatio: 0.35, material: FLANNEL, description: 'Flanel biru kobalt dengan kotak besar, potongan sedikit longgar.', stock: stock(4, 6, 6, 3), createdAt: day(20) },
  { id: 'P06', name: 'Boxy Tee', category: 'kaos', price: 129000, color: 'Hitam', ...r('tee0'), sideRatio: 0.32, material: TEE, description: 'Kaos polos boxy dengan bahan tebal yang jatuh rapi.', stock: stock(12, 18, 15, 8), featured: true, createdAt: day(28) },
  { id: 'P07', name: 'Loopback Hoodie', category: 'hoodie', price: 319000, color: 'Heather', ...r('grey0'), sideRatio: 0.3, material: 'Loopback terry 320 gsm, 100% katun. Tidak berbulu di dalam, nyaman untuk iklim tropis.', description: 'Hoodie loopback abu-abu heather yang adem.', stock: stock(5, 7, 7, 4), isNew: true, createdAt: day(2) },
  { id: 'P08', name: 'Boxy Tee', category: 'kaos', price: 129000, color: 'Navy', ...r('tee3'), sideRatio: 0.32, material: TEE, description: 'Kaos polos boxy dengan bahan tebal yang jatuh rapi.', stock: stock(8, 10, 10, 5), createdAt: day(26) },
  { id: 'P09', name: 'Field Flannel', category: 'kemeja', price: 249000, color: 'Olive', ...r('flannel2'), sideRatio: 0.36, material: FLANNEL, description: 'Flanel olive dengan garis hitam, cocok dilapis kaos polos.', stock: stock(2, 4, 3, 1), createdAt: day(18) },
  { id: 'P10', name: 'Heavyweight Hoodie', category: 'hoodie', price: 349000, color: 'Bone', ...r('hoodie2'), sideRatio: 0.31, material: HOODIE, description: 'Hoodie tebal dengan siluet oversized untuk dipakai sepanjang tahun.', stock: stock(3, 5, 5, 2), createdAt: day(14) },
  { id: 'P11', name: 'Boxy Tee', category: 'kaos', price: 129000, color: 'Forest', ...r('tee1'), sideRatio: 0.32, material: TEE, description: 'Kaos polos boxy dengan bahan tebal yang jatuh rapi.', stock: stock(6, 9, 8, 4), isNew: true, createdAt: day(4) },
  { id: 'P12', name: 'Workwear Flannel', category: 'kemeja', price: 259000, color: 'Earth', ...r('flannel3'), sideRatio: 0.35, material: FLANNEL, description: 'Flanel coklat tanah dengan kotak berlapis, nuansa workwear.', stock: stock(3, 5, 4, 2), featured: true, createdAt: day(12) },
  { id: 'P13', name: 'Heavyweight Hoodie', category: 'hoodie', price: 349000, color: 'Navy', ...r('hoodie3'), sideRatio: 0.31, material: HOODIE, description: 'Hoodie tebal dengan siluet oversized untuk dipakai sepanjang tahun.', stock: stock(4, 6, 6, 3), createdAt: day(10) },
  { id: 'P14', name: 'Pique Polo', category: 'polo', price: 179000, color: 'Navy', front: '/rail/polo0-front.webp', material: POLO, description: 'Polo pique klasik dengan kerah yang tetap tegak.', stock: stock(6, 8, 8, 4), isNew: true, createdAt: day(1) },
  { id: 'P15', name: 'Pique Polo', category: 'polo', price: 179000, color: 'Krem', front: '/rail/polo1-front.webp', material: POLO, description: 'Polo pique klasik dengan kerah yang tetap tegak.', stock: stock(5, 7, 6, 0), featured: true, createdAt: day(6) },
]

export const LOOKS = [
  { img: '/looks/look1.webp', title: 'Look 01 — Off Duty', items: ['P01', 'P06', 'P02'] },
  { img: '/looks/look2.webp', title: 'Look 02 — Atelier', items: ['P12', 'P03', 'P07'] },
  { img: '/looks/look3.webp', title: 'Look 03 — Forest', items: ['P04', 'P03', 'P09'] },
]

export type Post = { slug: string; title: string; excerpt: string; category: string; date: string; read: number; cover: string; body: string[]; products: string[] }

// Editorial blog posts (static content for the frontend prototype)
export const POSTS: Post[] = [
  {
    slug: 'cara-merawat-hoodie-heavyweight',
    title: 'Cara merawat hoodie heavyweight agar awet bertahun-tahun',
    excerpt: 'Fleece tebal butuh perlakuan yang tepat. Lima kebiasaan kecil yang menjaga bentuk, warna, dan kelembutannya.',
    category: 'Perawatan',
    date: '2026-04-18',
    read: 4,
    cover: '/looks/look1.webp',
    body: [
      'Hoodie heavyweight kami dibuat dari fleece 330 gsm. Bahan setebal ini terasa kokoh, tetapi tetap bisa kehilangan bentuk bila dicuci dan dijemur dengan cara yang salah.',
      'Balik hoodie sebelum dicuci dan gunakan air dingin. Air panas membuat serat kapas menyusut dan sablon cepat retak. Pilih deterjen cair tanpa pemutih agar warna tetap pekat.',
      'Hindari mesin pengering. Jemur mendatar atau gantung di bagian badan, bukan di tudung, agar bahu tidak melar. Simpan dengan dilipat, bukan digantung, supaya beratnya tidak menarik kain ke bawah.',
      'Dengan perawatan sederhana ini, hoodie justru makin lembut setiap kali dipakai, dan siluetnya tetap rapi seperti saat pertama dibeli.',
    ],
    products: ['P01', 'P13'],
  },
  {
    slug: 'satu-flanel-tiga-gaya',
    title: 'Satu kemeja flanel, tiga gaya untuk seminggu',
    excerpt: 'Dipakai terbuka di atas kaos, dikancing rapi, atau diikat di pinggang. Flanel adalah lapisan paling serbaguna di lemari.',
    category: 'Styling',
    date: '2026-04-02',
    read: 3,
    cover: '/looks/look3.webp',
    body: [
      'Flanel sering dianggap pakaian musim hujan, padahal bobotnya yang sedang membuatnya nyaman dipakai hampir sepanjang tahun di Yogyakarta.',
      'Gaya pertama: biarkan terbuka di atas kaos heavyweight polos. Gulung lengan dua kali untuk kesan santai. Gaya kedua: kancingkan penuh dan masukkan sedikit ke celana untuk acara semi-formal.',
      'Gaya ketiga: ikat di pinggang saat siang terlalu panas. Selain praktis, ini memberi aksen warna pada tampilan yang serba netral.',
    ],
    products: ['P04', 'P03'],
  },
  {
    slug: 'di-balik-produksi-kecil',
    title: 'Di balik produksi kecil: kenapa kami tidak membuat ribuan potong',
    excerpt: 'Cerita dari studio di Yogyakarta tentang penjahit lokal, bahan pilihan, dan keputusan untuk tumbuh pelan-pelan.',
    category: 'Studio',
    date: '2026-03-15',
    read: 5,
    cover: '/looks/look2.webp',
    body: [
      'Setiap koleksi FRAYO diproduksi dalam jumlah kecil, biasanya tidak lebih dari 80 potong per warna. Keputusan ini bukan soal eksklusivitas, melainkan soal kontrol kualitas.',
      'Kami bekerja dengan empat penjahit lokal yang sudah kami kenal sejak awal. Jumlah kecil memberi mereka waktu untuk memeriksa setiap jahitan dan memastikan ukuran konsisten.',
      'Produksi kecil juga berarti lebih sedikit sisa stok. Bahan yang tersisa kami olah kembali menjadi tas dan aksesori, sehingga hampir tidak ada yang terbuang.',
      'Kami percaya pakaian yang baik tidak perlu banyak, cukup tepat. Dan untuk itu, kami rela tumbuh pelan-pelan.',
    ],
    products: ['P12', 'P07'],
  },
]

// Demo data so every buyer and admin screen has something to show on first load.
export const DEMO_USER: User = { id: 'U1', name: 'Rani Pratiwi', email: 'demo@frayo.id', phone: '081298765432', password: 'demo123' }
export const ADMIN = { username: 'admin', password: 'frayo123' }

const contact = { name: 'Rani Pratiwi', phone: '081298765432', address: 'Jl. Gejayan No. 12', city: 'Yogyakarta', postal: '55281' }
const item = (p: Product, size: Size, qty = 1): OrderItem => ({ productId: p.id, name: `${p.name} — ${p.color}`, img: p.front, size, qty, price: p.price })
const P = (id: string) => SEED_PRODUCTS.find((p) => p.id === id)!

export const SEED_ORDERS: Order[] = [
  {
    id: 'FRY-24A1', userId: 'U1', items: [item(P('P01'), 'L'), item(P('P06'), 'M', 2)], contact,
    shipping: SHIPPING[0], payment: { id: 'bca', label: 'Transfer BCA' }, subtotal: 607000, total: 622000, status: 'diterima',
    history: [
      { status: 'menunggu_pembayaran', at: day(12) }, { status: 'menunggu_verifikasi', at: day(12) },
      { status: 'diproses', at: day(11) }, { status: 'dikirim', at: day(10), note: 'JNE · JNE0012345678' }, { status: 'diterima', at: day(7) },
    ],
    courier: 'JNE', resi: 'JNE0012345678', reviewed: ['P01'], createdAt: day(12),
  },
  {
    id: 'FRY-31C7', userId: 'U1', items: [item(P('P12'), 'M')], contact,
    shipping: SHIPPING[1], payment: { id: 'qris', label: 'QRIS' }, subtotal: 259000, total: 291000, status: 'dikirim',
    history: [
      { status: 'menunggu_pembayaran', at: day(3) }, { status: 'menunggu_verifikasi', at: day(3) },
      { status: 'diproses', at: day(2) }, { status: 'dikirim', at: day(1), note: 'SiCepat · 004512398812' },
    ],
    courier: 'SiCepat', resi: '004512398812', reviewed: [], createdAt: day(3),
  },
  {
    id: 'FRY-38E2', userId: 'U1', items: [item(P('P07'), 'L'), item(P('P14'), 'M')], contact,
    shipping: SHIPPING[0], payment: { id: 'mandiri', label: 'Transfer Mandiri' }, subtotal: 498000, total: 513000, status: 'menunggu_verifikasi',
    history: [{ status: 'menunggu_pembayaran', at: day(0.2) }, { status: 'menunggu_verifikasi', at: day(0.1) }],
    reviewed: [], createdAt: day(0.2),
  },
]

export const SEED_RETURNS: ReturnReq[] = [
  {
    id: 'RT-0192', orderId: 'FRY-24A1', userId: 'U1', reason: 'Ukuran tidak sesuai', detail: 'Boxy Tee ukuran M terlalu besar, ingin tukar ke S.',
    status: 'diajukan', history: [{ status: 'diajukan', at: day(6) }], createdAt: day(6),
  },
]

export const SEED_REVIEWS: Review[] = [
  { id: 'RV1', productId: 'P01', userId: 'U1', userName: 'Rani P.', orderId: 'FRY-24A1', rating: 5, text: 'Bahannya tebal banget tapi tetap nyaman. Ukuran L pas oversized.', reply: 'Terima kasih Kak Rani! Senang hoodienya pas.', createdAt: day(6) },
  { id: 'RV2', productId: 'P01', userId: 'U9', userName: 'Dimas A.', orderId: 'FRY-1100', rating: 4, text: 'Warna hitamnya pekat, jahitan rapi. Pengiriman agak lama.', createdAt: day(15) },
  { id: 'RV3', productId: 'P06', userId: 'U8', userName: 'Salsa N.', orderId: 'FRY-1092', rating: 5, text: 'Kaos boxy terbaik yang pernah aku beli. Nggak nerawang.', createdAt: day(20) },
  { id: 'RV4', productId: 'P02', userId: 'U7', userName: 'Bayu K.', orderId: 'FRY-1081', rating: 4, text: 'Flanelnya lembut, motif rapi. Saran: ambil satu ukuran lebih kecil.', createdAt: day(22) },
]
