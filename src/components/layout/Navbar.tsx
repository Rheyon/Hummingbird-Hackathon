'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';

const navLinks = [
  { href: '/', label: 'Home' },
  { href: '/alerts', label: 'Alerts' },
  { href: '/map', label: 'Map' },
  { href: '/about', label: 'About us' },
  { href: '/faq', label: 'FAQ' },
];

export function Navbar() {
  const pathname = usePathname();

  return (
    <header className="navbar" role="banner">
      <div className="logo">
        <Link href="/" className="logo-link" aria-label="JEEVAN Home">
          JEEVAN
        </Link>
      </div>

      <nav className="nav-links" aria-label="Main navigation">
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className={clsx(
              'nav-link',
              pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href))
                ? 'active'
                : ''
            )}
            aria-current={pathname === link.href || (link.href !== '/' && pathname.startsWith(link.href)) ? 'page' : undefined}
          >
            {link.label}
          </Link>
        ))}
      </nav>

      <div className="nav-actions">
        <Link href="/alerts" className="btn-primary" aria-label="View alerts">
          <img src="/bell.svg" alt="" aria-hidden="true" width="20" height="20" />
          <span>View Alerts</span>
        </Link>
        <Link href="/map" className="btn-secondary" aria-label="View map">
          View Map
        </Link>
      </div>
    </header>
  );
}