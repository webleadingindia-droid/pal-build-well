'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { usePopup } from '@/components/PopupProvider';
import { s } from '@/lib/css';

const links = [
  ['/', 'Home'],
  ['/about', 'About'],
  ['/services', 'Services'],
  ['/portfolio', 'Portfolio'],
  ['/service-areas', 'Areas'],
  ['/contact', 'Contact'],
];

export default function Navbar() {
  const pathname = usePathname();
  const { open } = usePopup();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  // Navbar scroll effect
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 60);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  // Close mobile menu on route change
  useEffect(() => setMenuOpen(false), [pathname]);

  // Lock page scroll while mobile menu is open
  useEffect(() => {
    document.body.style.overflow = menuOpen ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [menuOpen]);

  const isActive = (href) => (href === '/' ? pathname === '/' : pathname.startsWith(href));

  return (
    <>
      <nav id="navbar" className={scrolled ? 'scrolled' : ''}>
        <div className="container nav-inner">
          <Link href="/" className="nav-logo">
            <span className="logo-main">Pal Build Well</span>
            <span className="logo-sub">Interior Design</span>
          </Link>

          <ul className="nav-links">
            {links.map(([href, label]) => (
              <li key={href}>
                <Link href={href} className={isActive(href) ? 'active' : undefined}>
                  {label}
                </Link>
              </li>
            ))}
          </ul>

          <button type="button" className="btn btn-gold nav-cta" onClick={open}>
            <i className="fa-regular fa-calendar"></i> Book Appointment
          </button>

          <button
            type="button"
            className={`hamburger${menuOpen ? ' open' : ''}`}
            aria-label="Toggle Menu"
            onClick={() => setMenuOpen((v) => !v)}
          >
            <span></span>
            <span></span>
            <span></span>
          </button>
        </div>
      </nav>

      <div className={`mobile-nav${menuOpen ? ' open' : ''}`}>
        <button type="button" className="close-mobile" aria-label="Close Menu" onClick={() => setMenuOpen(false)}>
          <i className="fa-solid fa-xmark"></i>
        </button>
        {links.map(([href, label]) => (
          <Link key={href} href={href}>
            {label}
          </Link>
        ))}
        <button
          type="button"
          className="btn btn-gold"
          style={s('margin-top:16px;')}
          onClick={() => {
            setMenuOpen(false);
            open();
          }}
        >
          Book Appointment
        </button>
      </div>
    </>
  );
}
