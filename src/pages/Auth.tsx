import { useState, type FormEvent, type ReactNode } from 'react'
import { Logo } from '../components/Layout'
import { Field, btn } from '../components/ui'
import { ADMIN, DEMO_USER } from '../lib/data'
import { Link, navigate, useRoute } from '../lib/router'
import { useStore } from '../lib/store'

function Shell({ label, title, children, aside }: { label: string; title: string; children: ReactNode; aside?: ReactNode }) {
  return (
    <div className="mx-auto grid min-h-[calc(100vh-4rem)] max-w-[1100px] items-center gap-12 px-5 py-14 md:grid-cols-2 md:px-10">
      <div className="anim-rise">
        <div className="micro text-[#767676]">{label}</div>
        <h1 className="mt-3 text-4xl font-light tracking-tight">{title}</h1>
        <div className="mt-8">{children}</div>
      </div>
      <div className="anim-rise hidden md:block" style={{ animationDelay: '100ms' }}>{aside}</div>
    </div>
  )
}

const Visual = ({ text }: { text: string }) => (
  <div className="relative aspect-[4/5] overflow-hidden rounded-2xl bg-[#ECECEA]">
    <div className="absolute inset-x-0 top-[12%] h-1 bg-gradient-to-b from-[#dcdcda] via-[#9c9c9a] to-[#c6c6c4]" />
    <img src="/rail/hoodie1-front.webp" alt="" className="absolute left-1/2 top-[12%] h-[70%] -translate-x-1/2 object-contain drop-shadow-[0_30px_30px_rgba(0,0,0,0.12)]" />
    <p className="absolute inset-x-8 bottom-8 text-[13px] leading-relaxed text-[#555]">{text}</p>
  </div>
)

// Lets visitors switch between the buyer and admin login screens.
function RoleSwitch({ active }: { active: 'buyer' | 'admin' }) {
  const items: [string, string, 'buyer' | 'admin'][] = [['Pembeli', '/masuk', 'buyer'], ['Admin', '/admin/masuk', 'admin']]
  return (
    <div role="tablist" aria-label="Jenis akun" className="mb-8 inline-flex rounded-full border border-[#E2E2E0] bg-white p-1">
      {items.map(([label, to, key]) => (
        <Link
          key={key}
          to={to}
          role="tab"
          aria-selected={active === key}
          className={`rounded-full px-5 py-1.5 text-[12px] transition-colors ${active === key ? 'bg-[#111111] text-white' : 'text-[#767676] hover:text-[#111111]'}`}
        >
          {label}
        </Link>
      ))}
    </div>
  )
}

export function Login() {
  const store = useStore()
  const route = useRoute()
  const next = route.query.get('next') || '/akun'
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const r = store.login(email, pw)
    if (r) return setErr(r)
    store.notify('Selamat datang kembali')
    navigate(next) // back to the product the buyer was viewing
  }
  return (
    <Shell label="Login pembeli" title="Masuk ke akun" aside={<Visual text="Masuk untuk menambah produk ke keranjang, checkout, dan melacak pesananmu." />}>
      <RoleSwitch active="buyer" />
      {route.query.get('next') && <div className="mb-6 rounded-xl bg-white px-4 py-3 text-[12px] text-[#555]">Setelah masuk, kamu akan dikembalikan ke halaman sebelumnya.</div>}
      <form onSubmit={submit} className="space-y-4">
        <Field label="Email" type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@email.com" />
        <Field label="Kata sandi" type="password" required value={pw} onChange={(e) => setPw(e.target.value)} placeholder="••••••" />
        {err && <p className="text-[12px] text-[#9b2c2c]">{err}</p>}
        <button className={`${btn.dark} w-full`}>Masuk</button>
      </form>
      <button onClick={() => { setEmail(DEMO_USER.email); setPw(DEMO_USER.password) }} className="mt-4 w-full rounded-xl border border-dashed border-[#E2E2E0] px-4 py-3 text-left text-[12px] text-[#767676] transition-colors hover:border-[#111111]">
        Akun demo: <span className="text-[#111111]">{DEMO_USER.email}</span> / {DEMO_USER.password} — klik untuk mengisi
      </button>
      <p className="mt-8 text-[13px] text-[#767676]">
        Belum punya akun? <Link to={`/daftar${route.query.get('next') ? `?next=${encodeURIComponent(next)}` : ''}`} className="text-[#111111] underline underline-offset-4">Daftar akun</Link>
      </p>
      <p className="mt-2 text-[13px] text-[#767676]">
        Pemilik toko? <Link to="/admin/masuk" className="text-[#111111] underline underline-offset-4">Login admin</Link>
      </p>
    </Shell>
  )
}

export function Register() {
  const store = useStore()
  const route = useRoute()
  const next = route.query.get('next') || '/katalog'
  const [f, setF] = useState({ name: '', email: '', phone: '', password: '', confirm: '' })
  const [err, setErr] = useState('')
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement>) => setF({ ...f, [k]: e.target.value })
  const submit = (e: FormEvent) => {
    e.preventDefault()
    if (f.password.length < 6) return setErr('Kata sandi minimal 6 karakter.')
    if (f.password !== f.confirm) return setErr('Konfirmasi kata sandi tidak sama.')
    const r = store.register({ name: f.name, email: f.email, phone: f.phone, password: f.password })
    if (r) return setErr(r)
    store.notify('Akun berhasil dibuat')
    navigate(next)
  }
  return (
    <Shell label="Daftar akun" title="Buat akun baru" aside={<Visual text="Satu akun untuk menyimpan alamat, riwayat pesanan, ulasan, dan pengajuan retur." />}>
      <form onSubmit={submit} className="space-y-4">
        <Field label="Nama lengkap" required value={f.name} onChange={set('name')} placeholder="Nama sesuai penerima paket" />
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Email" type="email" required value={f.email} onChange={set('email')} placeholder="nama@email.com" />
          <Field label="No. WhatsApp" type="tel" required value={f.phone} onChange={set('phone')} placeholder="08xx" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field label="Kata sandi" type="password" required value={f.password} onChange={set('password')} />
          <Field label="Ulangi kata sandi" type="password" required value={f.confirm} onChange={set('confirm')} />
        </div>
        {err && <p className="text-[12px] text-[#9b2c2c]">{err}</p>}
        <button className={`${btn.dark} w-full`}>Daftar</button>
      </form>
      <p className="mt-8 text-[13px] text-[#767676]">
        Sudah punya akun? <Link to="/masuk" className="text-[#111111] underline underline-offset-4">Masuk</Link>
      </p>
    </Shell>
  )
}

export function AdminLogin() {
  const store = useStore()
  const [u, setU] = useState('')
  const [pw, setPw] = useState('')
  const [err, setErr] = useState('')
  const submit = (e: FormEvent) => {
    e.preventDefault()
    const r = store.adminLogin(u, pw)
    if (r) return setErr(r)
    navigate('/admin')
  }
  return (
    <div className="grid min-h-screen place-items-center bg-[#F5F5F3] px-5 font-sans text-[#111111]">
      <div className="anim-rise w-full max-w-sm">
        <Logo />
        <div className="mt-10"><RoleSwitch active="admin" /></div>
        <div className="micro -mt-2 text-[#767676]">Panel admin · Pemilik UMKM</div>
        <h1 className="mt-2 text-3xl font-light tracking-tight">Login admin</h1>
        <form onSubmit={submit} className="mt-8 space-y-4">
          <Field label="Username" required value={u} onChange={(e) => setU(e.target.value)} autoComplete="username" />
          <Field label="Kata sandi" type="password" required value={pw} onChange={(e) => setPw(e.target.value)} autoComplete="current-password" />
          {err && <p className="text-[12px] text-[#9b2c2c]">{err}</p>}
          <button className={`${btn.dark} w-full`}>Masuk panel</button>
        </form>
        <button onClick={() => { setU(ADMIN.username); setPw(ADMIN.password) }} className="mt-4 w-full rounded-xl border border-dashed border-[#E2E2E0] px-4 py-3 text-left text-[12px] text-[#767676] hover:border-[#111111]">
          Demo: <span className="text-[#111111]">{ADMIN.username}</span> / {ADMIN.password} — klik untuk mengisi
        </button>
        <Link to="/" className="mt-8 block text-[12px] text-[#767676] hover:text-[#111111]">← Kembali ke toko</Link>
      </div>
    </div>
  )
}
