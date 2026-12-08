import { useEffect, useState, type AnchorHTMLAttributes } from 'react'

// Minimal hash router: #/path?query — keeps the app dependency-free and works on static hosting.
export type Route = { path: string; parts: string[]; query: URLSearchParams }

function parse(): Route {
  const raw = window.location.hash.replace(/^#/, '') || '/'
  const [p, q = ''] = raw.split('?')
  const path = p.startsWith('/') ? p : `/${p}`
  return { path, parts: path.split('/').filter(Boolean), query: new URLSearchParams(q) }
}

export function useRoute() {
  const [route, setRoute] = useState(parse)
  useEffect(() => {
    const on = () => setRoute(parse())
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return route
}

export const navigate = (to: string) => {
  window.location.hash = to
}

export const currentPath = () => window.location.hash.replace(/^#/, '') || '/'

export function Link({ to, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  return <a href={`#${to}`} {...rest} />
}
