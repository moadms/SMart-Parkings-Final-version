'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';

export default function AboutPage() {
  const [homeHref, setHomeHref] = useState('/');
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const role = localStorage.getItem('role');
      if (role === 'SUPER_ADMIN') setHomeHref('/superadmin/dashboard');
      else if (role === 'ADMIN_PARKING') setHomeHref('/admin/dashboard');
      else if (role) setHomeHref('/reservation');
    }
  }, []);

  return (
    <main style={{ minHeight: '100vh', background: '#ffffff', color: '#1a1a1a', fontFamily: 'Inter, system-ui, sans-serif' }}>
      
      {/* ─── Header ────────────────────────────────────────── */}
      <header style={{ 
        position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 100, 
        padding: '1.5rem 3rem', display: 'flex', alignItems: 'center', 
        justifyContent: 'space-between', background: 'rgba(255,255,255,0.9)', 
        backdropFilter: 'blur(10px)', borderBottom: '1px solid #f1f5f9' 
      }}>
        <Image src="/images/logo.png" alt="Smart Parking" width={50} height={44} priority />
        <nav style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }}>
          <Link href={homeHref} style={navStyle}>Accueil</Link>
          <Link href="/login" style={navStyle}>Reservation</Link>
          <Link href="/about" style={{ ...navStyle, color: '#3b82f6', fontWeight: 700 }}>A propos</Link>
          <Link href="/login" style={ctaStyle}>Connexion</Link>
        </nav>
      </header>

      {/* ─── Hero Section ───────────────────────────────────── */}
      <section style={{ paddingTop: '10rem', paddingBottom: '5rem', background: 'linear-gradient(180deg, #f8fafc 0%, #ffffff 100%)' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 2rem', textAlign: 'center' }}>
          <h1 style={{ fontSize: '3.5rem', fontWeight: 900, color: '#0f172a', marginBottom: '1.5rem', lineHeight: 1.1 }}>
            Révolutionner le <span style={{ color: '#3b82f6' }}>Stationnement</span> Urbain
          </h1>
          <p style={{ fontSize: '1.2rem', color: '#64748b', maxWidth: '800px', margin: '0 auto', lineHeight: 1.6 }}>
            Smart Parking est une solution innovante combinant l'intelligence artificielle, l'IoT et le Cloud pour simplifier la vie des conducteurs et optimiser la gestion des espaces urbains.
          </p>
        </div>
      </section>

      {/* ─── Mission & Vision ───────────────────────────────── */}
      <section style={{ padding: '5rem 0' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 2rem', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '4rem', alignItems: 'center' }}>
          <div>
            <div style={{ padding: '2rem', background: '#f1f5f9', borderRadius: '24px', border: '1px solid #e2e8f0' }}>
              <h2 style={{ fontSize: '1.75rem', fontWeight: 800, color: '#1e293b', marginBottom: '1rem' }}>Notre Mission</h2>
              <p style={{ color: '#475569', lineHeight: 1.7 }}>
                Réduire le temps passé à chercher une place de parking, diminuer les émissions de CO2 liées au trafic urbain et offrir une expérience utilisateur sans friction grâce à une technologie de pointe.
              </p>
            </div>
          </div>
          <div>
            <h2 style={{ fontSize: '2rem', fontWeight: 800, color: '#0f172a', marginBottom: '1.5rem' }}>Une Vision Intelligente</h2>
            <p style={{ color: '#475569', lineHeight: 1.8, marginBottom: '1.5rem' }}>
              Nous croyons en une ville connectée où chaque ressource est utilisée de manière optimale. Notre plateforme permet une visibilité totale sur l'occupation des parkings en temps réel.
            </p>
            <ul style={{ padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
              {['Optimisation de l\'espace', 'Réduction du stress urbain', 'Gestion centralisée via Super Admin'].map((item, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', color: '#1e293b', fontWeight: 600 }}>
                  <span style={{ color: '#10b981' }}>✓</span> {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      {/* ─── Technology Stack ───────────────────────────────── */}
      <section style={{ padding: '5rem 0', background: '#0f172a', color: '#fff' }}>
        <div style={{ maxWidth: '1100px', margin: '0 auto', padding: '0 2rem' }}>
          <div style={{ textAlign: 'center', marginBottom: '4rem' }}>
            <h2 style={{ fontSize: '2.5rem', fontWeight: 800, marginBottom: '1rem' }}>Technologie de Pointe</h2>
            <p style={{ color: '#94a3b8' }}>Un écosystème robuste pour une performance inégalée.</p>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '2rem' }}>
            <TechCard title="Backend" desc="Spring Boot pour une API REST performante et sécurisée." icon="🚀" />
            <TechCard title="Frontend" desc="Next.js & React pour une interface fluide et réactive." icon="⚛️" />
            <TechCard title="IoT Edge" desc="Raspberry Pi & OpenCV pour la détection en temps réel." icon="🛰️" />
            <TechCard title="Cloud Sync" desc="Synchronisation bidirectionnelle des données de stationnement." icon="☁️" />
          </div>
        </div>
      </section>

      {/* ─── CTA Section ────────────────────────────────────── */}
      <section style={{ padding: '7rem 0', textAlign: 'center' }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: '0 2rem' }}>
          <h2 style={{ fontSize: '2.5rem', fontWeight: 800, color: '#0f172a', marginBottom: '1.5rem' }}>Prêt à simplifier votre stationnement ?</h2>
          <p style={{ color: '#64748b', marginBottom: '2.5rem', fontSize: '1.1rem' }}>Rejoignez des milliers d'utilisateurs et réservez votre place en quelques secondes.</p>
          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <Link href="/register" style={{ ...ctaStyle, background: '#3b82f6', padding: '1rem 2.5rem', fontSize: '1rem' }}>Créer un compte</Link>
            <Link href="/login" style={{ ...ctaStyle, border: '1px solid #e2e8f0', color: '#1e293b', padding: '1rem 2.5rem', fontSize: '1rem' }}>Se connecter</Link>
          </div>
        </div>
      </section>

      {/* ─── Footer ─────────────────────────────────────────── */}
      <footer style={{ padding: '3rem', borderTop: '1px solid #f1f5f9', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>
        © 2026 Smart Parking Project. Tous droits réservés.
      </footer>

    </main>
  );
}

function TechCard({ title, desc, icon }) {
  return (
    <div style={{ padding: '2rem', background: 'rgba(255,255,255,0.05)', borderRadius: '20px', border: '1px solid rgba(255,255,255,0.1)' }}>
      <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>{icon}</div>
      <h3 style={{ fontSize: '1.25rem', fontWeight: 700, marginBottom: '0.75rem' }}>{title}</h3>
      <p style={{ color: '#94a3b8', fontSize: '0.9rem', lineHeight: 1.6 }}>{desc}</p>
    </div>
  );
}

const navStyle = {
  color: '#475569',
  textDecoration: 'none',
  fontSize: '0.85rem',
  fontWeight: 600,
  letterSpacing: '1px',
  textTransform: 'uppercase',
  transition: 'color 0.3s ease'
};

const ctaStyle = {
  padding: '0.6rem 1.5rem',
  border: '1px solid #3b82f6',
  borderRadius: '50px',
  color: '#3b82f6',
  textDecoration: 'none',
  fontSize: '0.85rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  transition: 'all 0.3s ease'
};
