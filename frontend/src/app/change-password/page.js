'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import api from '@/services/api';
import toast from 'react-hot-toast';

export default function ChangePasswordPage() {
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const userId = localStorage.getItem('userId');
    if (!userId) {
      window.location.href = '/login';
    }
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }
    if (newPassword.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }
    setLoading(true);
    try {
      const userId = localStorage.getItem('userId');
      await api.post('/auth/change-password', { userId: parseInt(userId, 10), newPassword });
      toast.success('Mot de passe changé avec succès !');
      const role = localStorage.getItem('role');
      if (role === 'CONDUCTEUR') {
        window.location.href = '/reservation';
      } else if (role === 'SUPER_ADMIN') {
        window.location.href = '/superadmin/dashboard';
      } else {
        window.location.href = '/admin/dashboard';
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors du changement de mot de passe');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main style={{ minHeight: '100vh', color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', overflowX: 'hidden', position: 'relative', paddingTop: '3.5rem' }}>
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: "url('/images/hero-illustration.png') center/cover no-repeat", zIndex: -2 }} />
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(11, 17, 32, 0.82)', zIndex: -1 }} />

      <header style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 100, padding: '1.5rem 3rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
        <div>
          <Image src="/images/logo.png" alt="Smart Parking" width={50} height={44} style={{ display: 'block' }} priority />
        </div>
        <nav style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }} className="nav-header">
          <Link href="/" style={{ color: '#e2e8f0', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500, letterSpacing: '1px', textTransform: 'uppercase', transition: 'color 0.3s ease' }} onMouseEnter={(e) => (e.target.style.color = '#fff')} onMouseLeave={(e) => (e.target.style.color = '#e2e8f0')}>Accueil</Link>
        </nav>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', maxWidth: '850px', width: '100%', minHeight: '440px', background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 30px 80px rgba(0, 0, 0, 0.4)', margin: '1rem', zIndex: 1 }} className="login-container">
        <div style={{ background: '#f8f9fa', display: 'flex', flexDirection: 'column', alignItems: 'flex-start', justifyContent: 'space-between', padding: '1.8rem 2rem 1.5rem', position: 'relative' }} className="login-illustration">
          <h2 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#1e293b', lineHeight: 1.2, textTransform: 'uppercase', letterSpacing: '0.5px', marginBottom: '1rem' }}>
            Changement de<br />
            <span style={{ color: '#64748b', display: 'block', fontWeight: 800 }}>mot de passe</span>
          </h2>
          <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%' }}>
            <div style={{ background: '#0f172a', borderRadius: '16px', padding: '1.2rem 1.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 8px 20px rgba(0,0,0,0.2)' }}>
              <Image src="/images/logo.png" alt="Smart Parking Logo" width={120} height={100} style={{ maxWidth: '120px', height: 'auto', animation: 'float 3s ease-in-out infinite', filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.15))' }} className="animated-logo" priority />
            </div>
          </div>
        </div>

        <div style={{ padding: '1.8rem 2.5rem', display: 'flex', flexDirection: 'column', justifyContent: 'center', background: '#fff' }} className="login-form">
          <h3 style={{ fontSize: '1.4rem', fontWeight: 700, color: '#1e293b', marginBottom: '1.5rem' }}>Nouveau mot de passe</h3>
          <p style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem' }}>
            Vous devez changer votre mot de passe pour continuer.
          </p>
          <form onSubmit={handleSubmit}>
            <div style={{ marginBottom: '1.2rem' }}>
              <label htmlFor="newPassword" style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Nouveau mot de passe</label>
              <input type="password" id="newPassword" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} placeholder="Min 8 caracteres" required style={{ width: '100%', padding: '0.75rem 0.9rem', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', fontSize: '0.9rem', fontFamily: 'inherit', outline: 'none', transition: 'all 0.3s ease' }} onFocus={(e) => { e.target.style.borderColor = '#94a3b8'; e.target.style.background = '#fff'; }} onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; e.target.style.background = '#f1f5f9'; }} />
            </div>

            <div style={{ marginBottom: '1.2rem' }}>
              <label htmlFor="confirmPassword" style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, color: '#64748b', marginBottom: '0.4rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Confirmer le mot de passe</label>
              <input type="password" id="confirmPassword" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="********" required style={{ width: '100%', padding: '0.75rem 0.9rem', background: '#f1f5f9', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', fontSize: '0.9rem', fontFamily: 'inherit', outline: 'none', transition: 'all 0.3s ease' }} onFocus={(e) => { e.target.style.borderColor = '#94a3b8'; e.target.style.background = '#fff'; }} onBlur={(e) => { e.target.style.borderColor = '#e2e8f0'; e.target.style.background = '#f1f5f9'; }} />
            </div>

            <button type="submit" disabled={loading} style={{ width: '100%', padding: '0.85rem', background: loading ? '#64748b' : '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontSize: '0.9rem', fontWeight: 600, fontFamily: 'inherit', cursor: loading ? 'not-allowed' : 'pointer', transition: 'background 0.3s ease' }} onMouseEnter={(e) => { if (!loading) e.target.style.background = '#1e293b'; }} onMouseLeave={(e) => { if (!loading) e.target.style.background = '#0f172a'; }}>
              {loading ? 'Changement en cours...' : 'Changer le mot de passe'}
            </button>
          </form>
        </div>
      </div>

      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-15px); }
        }
        @media (max-width: 768px) {
          .login-container { grid-template-columns: 1fr !important; margin: 1rem !important; min-height: auto !important; }
          .login-illustration { display: none !important; }
          .login-form { padding: 2rem 1.5rem !important; }
          .nav-header { display: none !important; }
        }
      `}</style>
    </main>
  );
}
