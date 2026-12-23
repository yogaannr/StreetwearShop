import { useMemo, useState } from 'react'
import { Breadcrumb, Empty, Icon, ProductCard, Section, btn } from '../components/ui'
import { POSTS, type Post } from '../lib/data'
import { Link } from '../lib/router'
import { useStore } from '../lib/store'

const sorted = [...POSTS].sort((a, b) => b.date.localeCompare(a.date))
export const latestPosts = (n: number) => sorted.slice(0, n)

const fmtDate = (d: string) => new Date(d).toLocaleDateString('id-ID', { day: 'numeric', month: 'long', year: 'numeric' })

function Meta({ post }: { post: Post }) {
  return (
    <div className="micro flex items-center gap-2 text-[#767676]">
      <span className="text-[#111111]">{post.category}</span>
      <span className="h-3 w-px bg-[#E2E2E0]" />
      <span>{fmtDate(post.date)}</span>
      <span className="h-3 w-px bg-[#E2E2E0]" />
      <span>{post.read} menit</span>
    </div>
  )
}

export function BlogCard({ post, delay = 0, large = false }: { post: Post; delay?: number; large?: boolean }) {
  return (
    <Link to={`/blog/${post.slug}`} className={`anim-rise group block ${large ? 'md:grid md:grid-cols-[1.3fr_1fr] md:items-center md:gap-12' : ''}`} style={{ animationDelay: `${delay}ms` }}>
      <div className={`relative overflow-hidden rounded-2xl bg-[#ECECEA] ${large ? 'aspect-[4/3]' : 'aspect-[4/5]'}`}>
        <img src={post.cover} alt="" className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1200ms] ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.04]" />
      </div>
      <div className={large ? 'mt-6 md:mt-0' : 'mt-5'}>
        <Meta post={post} />
        <h3 className={`mt-3 font-light tracking-tight ${large ? 'text-3xl md:text-4xl' : 'text-xl'}`}>{post.title}</h3>
        <p className="mt-2 text-[13px] leading-relaxed text-[#767676]">{post.excerpt}</p>
        <span className="mt-4 inline-flex items-center gap-2 text-[12px]">
          Baca artikel <span className="transition-transform group-hover:translate-x-1">{Icon.arrowR}</span>
        </span>
      </div>
    </Link>
  )
}

export function Blog() {
  const cats = useMemo(() => ['Semua', ...new Set(POSTS.map((p) => p.category))], [])
  const [cat, setCat] = useState('Semua')
  const list = cat === 'Semua' ? sorted : sorted.filter((p) => p.category === cat)
  const [hero, ...rest] = list
  return (
    <Section className="py-14 md:py-20">
      <div className="anim-rise micro text-[#767676]">Blog · Jurnal studio</div>
      <h1 className="anim-rise mt-3 max-w-2xl text-4xl font-light tracking-tight md:text-5xl" style={{ animationDelay: '60ms' }}>
        Catatan tentang bahan, gaya, dan cara kami bekerja.
      </h1>
      <div className="mt-10 flex flex-wrap gap-2 border-b border-[#E2E2E0] pb-6">
        {cats.map((c) => (
          <button key={c} onClick={() => setCat(c)} className={`rounded-full border px-4 py-1.5 text-[12px] transition-colors ${cat === c ? 'border-[#111111] bg-[#111111] text-white' : 'border-[#E2E2E0] hover:border-[#111111]'}`}>
            {c}
          </button>
        ))}
      </div>
      {hero && (
        <div key={cat} className="mt-12">
          <BlogCard post={hero} large />
          {rest.length > 0 && (
            <div className="mt-16 grid gap-x-6 gap-y-12 border-t border-[#E2E2E0] pt-12 md:grid-cols-3">
              {rest.map((p, i) => <BlogCard key={p.slug} post={p} delay={i * 70} />)}
            </div>
          )}
        </div>
      )}
    </Section>
  )
}

export function BlogPost({ slug }: { slug: string }) {
  const { product } = useStore()
  const post = POSTS.find((p) => p.slug === slug)
  if (!post) {
    return (
      <Section className="py-24">
        <Empty title="Artikel tidak ditemukan" text="Artikel yang kamu cari tidak ada." action={<Link to="/blog" className={btn.dark}>Ke blog</Link>} />
      </Section>
    )
  }
  const items = post.products.map((id) => product(id)).filter((p) => !!p)
  const more = sorted.filter((p) => p.slug !== slug).slice(0, 2)
  return (
    <>
      <Section className="pt-10 md:pt-14">
        <Breadcrumb items={[['Beranda', '/'], ['Blog', '/blog'], [post.category]]} />
        <div className="mx-auto max-w-3xl">
          <div className="anim-rise"><Meta post={post} /></div>
          <h1 className="anim-rise mt-4 text-4xl font-light leading-[1.1] tracking-tight md:text-5xl" style={{ animationDelay: '60ms' }}>{post.title}</h1>
          <p className="anim-rise mt-4 text-[15px] leading-relaxed text-[#767676]" style={{ animationDelay: '120ms' }}>{post.excerpt}</p>
        </div>
        <div className="anim-rise relative mt-10 aspect-[16/9] overflow-hidden rounded-2xl bg-[#ECECEA]" style={{ animationDelay: '160ms' }}>
          <img src={post.cover} alt="" className="absolute inset-0 h-full w-full object-cover" />
        </div>
        <article className="mx-auto max-w-2xl space-y-6 py-14 text-[16px] leading-[1.8] text-[#333]">
          {post.body.map((para, i) => <p key={i}>{para}</p>)}
        </article>
      </Section>

      {items.length > 0 && (
        <section className="border-t border-[#E2E2E0] py-16">
          <Section>
            <div className="micro text-[#767676]">Dalam artikel ini</div>
            <h2 className="mt-2 text-2xl font-light tracking-tight md:text-3xl">Produk terkait</h2>
            <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-10 md:grid-cols-4 md:gap-x-6">
              {items.map((p, i) => p && <ProductCard key={p.id} p={p} delay={i * 60} />)}
            </div>
          </Section>
        </section>
      )}

      <section className="border-t border-[#E2E2E0] py-16">
        <Section>
          <div className="flex items-end justify-between gap-4">
            <h2 className="text-2xl font-light tracking-tight md:text-3xl">Artikel lainnya</h2>
            <Link to="/blog" className="group flex items-center gap-2 text-[12px]">
              Semua artikel <span className="transition-transform group-hover:translate-x-1">{Icon.arrowR}</span>
            </Link>
          </div>
          <div className="mt-8 grid gap-x-6 gap-y-12 md:grid-cols-2">
            {more.map((p, i) => <BlogCard key={p.slug} post={p} delay={i * 70} />)}
          </div>
        </Section>
      </section>
    </>
  )
}
