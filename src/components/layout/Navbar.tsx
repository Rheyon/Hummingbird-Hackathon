'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { clsx } from 'clsx';
import styles from './Navbar.module.css';

export function Navbar() {
  const pathname = usePathname();

  // Main nav links matching original design exactly
  const navLinks = [
    { href: '/', label: 'Home' },
    { href: '/how-it-works', label: 'How it works' },
    { href: '/about', label: 'About us' },
    { href: '/faq', label: 'FAQ' },
  ];

  return (
    <header className={styles.navbar} role="banner">
      <div className={styles.logo}>
        <Link href="/" className={styles.logoLink} aria-label="JEEVAN Home">
          JEEVAN
        </Link>
      </div>

      <nav className={styles.navLinks} aria-label="Main navigation">
        {navLinks.map((link) => {
          const isActive =
            (link.href === '/' && pathname === '/') ||
            (link.href !== '/' && link.href !== '#' && pathname === link.href);

          return (
            <Link
              key={link.href}
              href={link.href}
              className={clsx(styles.navLink, isActive && styles.active)}
              aria-current={isActive ? 'page' : undefined}
            >
              {link.label}
            </Link>
          );
        })}
      </nav>

      <div className={styles.navActions}>
        <Link href="/alerts" className={styles.btnPrimary}>
          <img src="/bell.svg" alt="" className={styles.bellIcon} />
          <span>View alerts</span>
        </Link>
        <Link href="/map" className={styles.navActionLink}>
          View Map
        </Link>
      </div>
    </header>
  );
}