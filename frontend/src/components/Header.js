'use client';

import Link from 'next/link';
import Image from 'next/image';

export default function Header() {
  return (
    <header
      style={{
        position: 'fixed',
        top: 0,
        left: 0,
        width: '100%',
        zIndex: 100,
        padding: '1.5rem 3rem',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
      }}
    >
      <div>
        <Image
          src="/images/logo.png"
          alt="Smart Parking"
          width={50}
          height={44}
          style={{ display: 'block', width: 'auto', height: 'auto' }}
          priority
        />
      </div>
      <nav
        style={{
          display: 'flex',
          gap: '2.5rem',
          alignItems: 'center',
        }}
        className="nav-header"
      >
        <Link
          href="/"
          style={{
            color: '#e2e8f0',
            textDecoration: 'none',
            fontSize: '0.85rem',
            fontWeight: 500,
            letterSpacing: '1px',
            textTransform: 'uppercase',
            transition: 'color 0.3s ease',
          }}
          onMouseEnter={(e) => (e.target.style.color = '#fff')}
          onMouseLeave={(e) => (e.target.style.color = '#e2e8f0')}
        >
          Accueil
        </Link>
        <Link
          href="#"
          style={{
            color: '#e2e8f0',
            textDecoration: 'none',
            fontSize: '0.85rem',
            fontWeight: 500,
            letterSpacing: '1px',
            textTransform: 'uppercase',
            transition: 'color 0.3s ease',
          }}
          onMouseEnter={(e) => (e.target.style.color = '#fff')}
          onMouseLeave={(e) => (e.target.style.color = '#e2e8f0')}
        >
          Reservation
        </Link>
        <Link
          href="#"
          style={{
            color: '#e2e8f0',
            textDecoration: 'none',
            fontSize: '0.85rem',
            fontWeight: 500,
            letterSpacing: '1px',
            textTransform: 'uppercase',
            transition: 'color 0.3s ease',
          }}
          onMouseEnter={(e) => (e.target.style.color = '#fff')}
          onMouseLeave={(e) => (e.target.style.color = '#e2e8f0')}
        >
          A propos
        </Link>
      </nav>
    </header>
  );
}
