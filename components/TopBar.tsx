'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

export function TopBar() {
  const pathname = usePathname()

  return (
    <header className="topbar">
      <Link href="/" className="brand">
        <span className="brand-dot" />
        INJOY <em>Kursplan</em>
      </Link>
      <nav className="primary">
        <Link href="/" className={pathname === '/' ? 'active' : ''}>Kursplan</Link>
        <Link href="/hilfe" className={pathname === '/hilfe' ? 'active' : ''}>Hilfe</Link>
      </nav>
    </header>
  )
}
