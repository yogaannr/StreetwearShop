import { useEffect, type ReactNode } from 'react'
import { StoreLayout, Toast } from './components/Layout'
import { Empty, Section, btn } from './components/ui'
import { Link, navigate, useRoute } from './lib/router'
import { StoreProvider, useStore } from './lib/store'
import { AdminLayout, AdminOrders, AdminProductForm, AdminProducts, AdminReturns, AdminReviews } from './pages/Admin'
import { AdminLogin, Login, Register } from './pages/Auth'
import { Account, Cart, Checkout, OrderDetail, Orders, Payment } from './pages/Buyer'
import { Catalog, ProductDetail } from './pages/Catalog'
import { Blog, BlogPost } from './pages/Blog'
import Home from './pages/Home'
import { About, Sitemap } from './pages/Info'

/** Redirects to `to` (after render) when `allowed` is false. */
function Guard({ allowed, to, children }: { allowed: boolean; to: string; children: ReactNode }) {
  useEffect(() => {
    if (!allowed) navigate(to)
  }, [allowed, to])
  return allowed ? <>{children}</> : null
}

function Routes() {
  const { path, parts, query } = useRoute()
  const store = useStore()

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [path])

  // ---- Admin panel ----
  if (parts[0] === 'admin') {
    if (parts[1] === 'masuk') return store.session.admin ? <Guard allowed={false} to="/admin">{null}</Guard> : <AdminLogin />
    let page: ReactNode
    if (!parts[1]) page = <AdminProducts />
    else if (parts[1] === 'produk') page = <AdminProductForm key={parts[2]} id={parts[2] === 'baru' ? undefined : parts[2]} />
    else if (parts[1] === 'pesanan') page = <AdminOrders />
    else if (parts[1] === 'retur') page = <AdminReturns />
    else if (parts[1] === 'ulasan') page = <AdminReviews />
    return (
      <Guard allowed={store.session.admin} to="/admin/masuk">
        <AdminLayout>{page ?? <Empty title="Halaman tidak ditemukan" text="" />}</AdminLayout>
      </Guard>
    )
  }

  // ---- Buyer area (login required) ----
  const buyer = (node: ReactNode) => (
    <Guard allowed={!!store.user} to={`/masuk?next=${encodeURIComponent(path)}`}>{node}</Guard>
  )

  let page: ReactNode
  switch (parts[0]) {
    case undefined: page = <Home />; break
    case 'katalog': page = <Catalog />; break
    case 'produk': page = <ProductDetail id={parts[1]} />; break
    case 'blog': page = parts[1] ? <BlogPost slug={parts[1]} /> : <Blog />; break
    case 'tentang': page = <About />; break
    case 'sitemap': page = <Sitemap />; break
    case 'masuk': page = store.user ? <Guard allowed={false} to={query.get('next') || '/akun'}>{null}</Guard> : <Login />; break
    case 'daftar': page = <Register />; break
    case 'keranjang': page = buyer(<Cart />); break
    case 'checkout': page = buyer(<Checkout />); break
    case 'pembayaran': page = buyer(<Payment id={parts[1]} />); break
    case 'pesanan': page = buyer(parts[1] ? <OrderDetail id={parts[1]} /> : <Orders />); break
    case 'akun': page = buyer(<Account />); break
    default:
      page = (
        <Section className="py-24">
          <Empty title="Halaman tidak ditemukan" text="Halaman yang kamu cari tidak ada." action={<Link to="/" className={btn.dark}>Ke beranda</Link>} />
        </Section>
      )
  }
  return <StoreLayout>{page}</StoreLayout>
}

export default function App() {
  return (
    <StoreProvider>
      <Routes />
      <Toast />
    </StoreProvider>
  )
}
