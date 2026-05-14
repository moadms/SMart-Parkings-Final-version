'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function Home() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [role, setRole] = useState(null);
  const [homeHref, setHomeHref] = useState('/');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const r = localStorage.getItem('role');
      const t = localStorage.getItem('token');
      if (t && r) {
        setIsLoggedIn(true);
        setRole(r);
        if (r === 'SUPER_ADMIN') setHomeHref('/superadmin/dashboard');
        else if (r === 'ADMIN_PARKING') setHomeHref('/admin/dashboard');
        else setHomeHref('/reservation');
      }
    }
  }, []);

  return (
    <main
      style={{
        minHeight: '100vh',
        color: '#fff',
        overflowX: 'hidden',
        position: 'relative',
      }}
    >
      {/* Video Background */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          zIndex: -2,
          overflow: 'hidden',
        }}
      >
        <video
          autoPlay
          muted
          loop
          playsInline
          style={{
            position: 'absolute',
            top: '50%',
            left: '50%',
            minWidth: '100%',
            minHeight: '100%',
            width: 'auto',
            height: 'auto',
            transform: 'translate(-50%, -50%)',
            objectFit: 'cover',
          }}
        >
          <source src="/videos/background.mp4" type="video/mp4" />
        </video>
      </div>

      {/* Overlay */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background:
            'linear-gradient(135deg, rgba(11,17,32,0.55) 0%, rgba(15,23,42,0.45) 50%, rgba(11,17,32,0.65) 100%)',
          zIndex: -1,
        }}
      />

      {/* Header */}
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
        {/* Logo */}
        <div>
          <Image
            src="/images/logo.png"
            alt="Smart Parking"
            width={50}
            height={44}
            priority
          />
        </div>

        {/* Navigation */}
        <nav
          className="nav-header"
          style={{
            display: 'flex',
            gap: '2.5rem',
            alignItems: 'center',
          }}
        >
          {/* Accueil */}
          <Link
            href={homeHref}
            style={navStyle}
            onMouseEnter={(e) => (e.target.style.color = '#fff')}
            onMouseLeave={(e) => (e.target.style.color = '#e2e8f0')}
          >
            Accueil
          </Link>

          {/* Reservation -> LOGIN or DASHBOARD */}
          <Link
            href={isLoggedIn ? homeHref : '/login'}
            style={navStyle}
            onMouseEnter={(e) => (e.target.style.color = '#fff')}
            onMouseLeave={(e) => (e.target.style.color = '#e2e8f0')}
          >
            {isLoggedIn ? 'Mon Espace' : 'Reservation'}
          </Link>

          {/* A propos -> PUBLIC */}
          <Link
            href="/about"
            style={navStyle}
            onMouseEnter={(e) => (e.target.style.color = '#fff')}
            onMouseLeave={(e) => (e.target.style.color = '#e2e8f0')}
          >
            A propos
          </Link>

          {/* Get Started or Dashboard */}
          <Link
            href={isLoggedIn ? homeHref : '/login'}
            style={{
              padding: '0.8rem 1.8rem',
              background: isLoggedIn
                ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)'
                : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              color: '#fff',
              borderRadius: '8px',
              textDecoration: 'none',
              fontSize: '0.85rem',
              fontWeight: 600,
              letterSpacing: '0.5px',
              textTransform: 'uppercase',
              boxShadow: '0 4px 15px rgba(37, 99, 235, 0.3)',
              transition: 'all 0.3s ease',
            }}
            onMouseEnter={(e) => {
              e.target.style.transform = 'translateY(-2px)';
              e.target.style.boxShadow = '0 6px 20px rgba(37, 99, 235, 0.4)';
            }}
            onMouseLeave={(e) => {
              e.target.style.transform = 'translateY(0)';
              e.target.style.boxShadow = '0 4px 15px rgba(37, 99, 235, 0.3)';
            }}
          >
            {isLoggedIn ? 'Dashboard' : 'Get Started'}
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <section
        className="hero-section"
        style={{
          position: 'relative',
          zIndex: 1,
          minHeight: '100vh',
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          alignItems: 'center',
          padding: '8rem 4rem 4rem',
          gap: '3rem',
        }}
      >
        {/* Left Content */}
        <div style={{ maxWidth: '620px' }}>
          <h1
            className="hero-title"
            style={{
              fontSize: '3.5rem',
              fontWeight: 900,
              lineHeight: 1.1,
              textTransform: 'uppercase',
              marginBottom: '1.5rem',
              letterSpacing: '2px',
              background:
                'linear-gradient(180deg, #ffffff 0%, #94a3b8 50%, #64748b 100%)',
              WebkitBackgroundClip: 'text',
              WebkitTextFillColor: 'transparent',
              backgroundClip: 'text',
            }}
          >
            Smart Parking
          </h1>

          <p
            style={{
              fontSize: '1.05rem',
              lineHeight: 1.6,
              color: '#cbd5e1',
              marginBottom: '2.5rem',
              maxWidth: '520px',
            }}
          >
            Réservez votre place de parking facilement grâce à notre plateforme intelligente.
            Consultez les disponibilités en temps réel et choisissez l’option qui vous convient.
            Gagnez du temps et évitez le stress de chercher une place.
            Une solution simple, rapide et fiable pour votre stationnement.
          </p>

          {/* Buttons */}
          <div
            style={{
              display: 'flex',
              gap: '1rem',
              flexWrap: 'wrap',
            }}
          >
            {/* Login */}
            <Link
              href="/login"
              style={{
                display: 'inline-block',
                padding: '0.85rem 2rem',
                background: '#3b82f6',
                borderRadius: '50px',
                color: '#fff',
                textDecoration: 'none',
                fontSize: '0.9rem',
                fontWeight: 600,
                transition: 'background 0.3s ease',
              }}
              onMouseEnter={(e) => (e.target.style.background = '#2563eb')}
              onMouseLeave={(e) => (e.target.style.background = '#3b82f6')}
            >
              Get Started
            </Link>

            {/* Register */}
            <Link
              href="/register"
              style={{
                display: 'inline-block',
                padding: '0.85rem 2rem',
                border: '1.5px solid rgba(255,255,255,0.5)',
                borderRadius: '50px',
                color: '#fff',
                textDecoration: 'none',
                fontSize: '0.9rem',
                fontWeight: 600,
                transition: 'all 0.3s ease',
              }}
              onMouseEnter={(e) => {
                e.target.style.background = 'rgba(255,255,255,0.1)';
                e.target.style.borderColor = '#fff';
              }}
              onMouseLeave={(e) => {
                e.target.style.background = 'transparent';
                e.target.style.borderColor = 'rgba(255,255,255,0.5)';
              }}
            >
              S'inscrire
            </Link>
          </div>
        </div>

        {/* Right Image */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
          }}
        >
          <Image
            src="/images/hero-illustration.png"
            alt="Smart Parking Illustration"
            width={500}
            height={375}
            style={{
              maxWidth: '100%',
              height: 'auto',
              borderRadius: '12px',
              opacity: 0.95,
            }}
            priority
          />
        </div>
      </section>

      {/* Responsive */}
      <style jsx>{`
        @media (max-width: 900px) {
          .hero-section {
            grid-template-columns: 1fr !important;
            text-align: center;
            padding: 7rem 2rem 4rem !important;
          }

          .hero-title {
            font-size: 2.2rem !important;
          }

          .nav-header {
            display: none !important;
          }
        }
      `}</style>
    </main>
  );
}

/* Navigation Style */
const navStyle = {
  color: '#e2e8f0',
  textDecoration: 'none',
  fontSize: '0.85rem',
  fontWeight: 500,
  letterSpacing: '1px',
  textTransform: 'uppercase',
  transition: 'color 0.3s ease',
};
