'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import api from '../../services/api';
import toast from 'react-hot-toast';

export default function RegisterPage() {
  const [form, setForm] = useState({
    nom: '',
    prenom: '',
    email: '',
    cin: '',
    numDeTelephone: '',
    motDePasse: '',
    confirmPassword: '',
    numPermis: '',
  });
  const [loading, setLoading] = useState(false);

  const [homeHref, setHomeHref] = useState('/');
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const role = localStorage.getItem('role');
      const token = localStorage.getItem('token');
      
      if (token && role) {
        if (role === 'SUPER_ADMIN') window.location.href = '/superadmin/dashboard';
        else if (role === 'ADMIN_PARKING') window.location.href = '/admin/dashboard';
        else window.location.href = '/reservation';
        return;
      }

      if (role === 'SUPER_ADMIN') setHomeHref('/superadmin/dashboard');
      else if (role === 'ADMIN_PARKING') setHomeHref('/admin/dashboard');
      else if (role) setHomeHref('/reservation');
    }
  }, []);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.id]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (form.motDePasse !== form.confirmPassword) {
      toast.error('Les mots de passe ne correspondent pas');
      return;
    }

    if (form.motDePasse.length < 8) {
      toast.error('Le mot de passe doit contenir au moins 8 caractères');
      return;
    }

    if (!/^[0-9]{10}$/.test(form.numDeTelephone)) {
      toast.error('Le numéro de téléphone doit contenir 10 chiffres');
      return;
    }

    setLoading(true);
    try {
      const payload = {
        nom: form.nom,
        prenom: form.prenom,
        email: form.email,
        cin: form.cin,
        numDeTelephone: form.numDeTelephone,
        motDePasse: form.motDePasse,
        role: 'CONDUCTEUR',
        numPermis: form.numPermis || null,
      };

      const response = await api.post('/auth/register', payload);
      toast.success('Compte créé avec succès ! Redirection...');
      console.log('Register success:', response.data);
      setTimeout(() => {
        window.location.href = '/login';
      }, 1500);
    } catch (error) {
      const msg = error.response?.data?.message || error.response?.data || 'Erreur lors de l\'inscription';
      toast.error(typeof msg === 'string' ? msg : JSON.stringify(msg));
      console.error('Register error:', error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      style={{
        minHeight: '100vh',
        color: '#1e293b',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        overflowX: 'hidden',
        position: 'relative',
        paddingTop: '3.5rem',
        paddingBottom: '2rem',
        background: '#ffffff',
      }}
    >
      {/* Background with blur effect */}
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: "url('/images/hero-illustration.png') center/cover no-repeat",
          zIndex: -2,
          filter: 'blur(8px)',
          opacity: 0.3,
        }}
      />
      <div
        style={{
          position: 'fixed',
          top: 0,
          left: 0,
          width: '100%',
          height: '100%',
          background: 'rgba(255, 255, 255, 0.7)',
          zIndex: -1,
          backdropFilter: 'blur(2px)',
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
        <div>
          <Image
            src="/images/logo.png"
            alt="Smart Parking"
            width={50}
            height={44}
            style={{ display: 'block' }}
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
            href={homeHref}
            style={{
              color: '#1e293b',
              textDecoration: 'none',
              fontSize: '0.85rem',
              fontWeight: 500,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              transition: 'color 0.3s ease',
            }}
            onMouseEnter={(e) => (e.target.style.color = '#3b82f6')}
            onMouseLeave={(e) => (e.target.style.color = '#1e293b')}
          >
            Accueil
          </Link>
          <Link
            href="#"
            style={{
              color: '#1e293b',
              textDecoration: 'none',
              fontSize: '0.85rem',
              fontWeight: 500,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              transition: 'color 0.3s ease',
            }}
            onMouseEnter={(e) => (e.target.style.color = '#3b82f6')}
            onMouseLeave={(e) => (e.target.style.color = '#1e293b')}
          >
            Reservation
          </Link>
          <Link
            href="/about"
            style={{
              color: '#1e293b',
              textDecoration: 'none',
              fontSize: '0.85rem',
              fontWeight: 500,
              letterSpacing: '1px',
              textTransform: 'uppercase',
              transition: 'color 0.3s ease',
            }}
            onMouseEnter={(e) => (e.target.style.color = '#3b82f6')}
            onMouseLeave={(e) => (e.target.style.color = '#1e293b')}
          >
            A propos
          </Link>
        </nav>
      </header>

      {/* Register Container */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1.2fr',
          maxWidth: '900px',
          width: '95%',
          margin: '0.5rem auto',
          background: '#fff',
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 20px 60px rgba(0, 0, 0, 0.3)',
          zIndex: 1,
          position: 'relative'
        }}
        className="register-container"
      >
        {/* Left side - illustration */}
        <div
          style={{
            background: '#f8f9fa',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'flex-start',
            justifyContent: 'space-between',
            padding: '1.5rem 2rem',
            position: 'relative',
          }}
          className="register-illustration"
        >
          <div style={{ position: 'relative', zIndex: 2 }}>
            <h2
              style={{
                fontSize: '1.4rem',
                fontWeight: 900,
                color: '#1e293b',
                lineHeight: 1.2,
                textTransform: 'uppercase',
                letterSpacing: '0.5px',
                marginBottom: '0.5rem',
              }}
            >
              Créez votre
              <span style={{ color: '#64748b', display: 'block', fontWeight: 800 }}>compte client</span>
            </h2>
            <p style={{ color: '#64748b', fontSize: '0.8rem', lineHeight: 1.4, maxWidth: '250px' }}>
              Rejoignez notre communauté en quelques secondes.
            </p>
          </div>

          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
              padding: '1rem 0'
            }}
          >
            <div
              style={{
                background: '#0f172a',
                borderRadius: '16px',
                padding: '1rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(0,0,0,0.15)',
              }}
            >
              <Image
                src="/images/logo.png"
                alt="Smart Parking Logo"
                width={100}
                height={85}
                style={{
                  maxWidth: '100px',
                  height: 'auto',
                  animation: 'float 3s ease-in-out infinite',
                }}
                className="animated-logo"
                priority
              />
            </div>
          </div>

          <div style={{ width: '100%', position: 'relative', zIndex: 2 }}>
            <p style={{ fontSize: '0.8rem', color: '#64748b', margin: 0 }}>
              Déjà un compte ?{' '}
              <Link href="/login" style={{ color: '#3b82f6', fontWeight: 600, textDecoration: 'none' }}>
                Connectez-vous
              </Link>
            </p>
          </div>
        </div>

        {/* Right side - form */}
        <div
          style={{
            padding: '1.5rem 2rem',
            display: 'flex',
            flexDirection: 'column',
            background: '#fff',
          }}
          className="register-form"
        >
          <h3 style={{ fontSize: '1.2rem', fontWeight: 700, color: '#1e293b', marginBottom: '1rem' }}>Inscription</h3>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <InputField id="nom" label="Nom" value={form.nom} onChange={handleChange} placeholder="Nom" required />
              <InputField id="prenom" label="Prénom" value={form.prenom} onChange={handleChange} placeholder="Prénom" required />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <InputField id="email" label="Adresse e-mail" type="email" value={form.email} onChange={handleChange} placeholder="Email" required />
              <InputField id="numPermis" label="N° Permis (optionnel)" value={form.numPermis} onChange={handleChange} placeholder="N° Permis" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <InputField id="cin" label="CIN" value={form.cin} onChange={handleChange} placeholder="AB123456" required />
              <InputField id="numDeTelephone" label="Téléphone" value={form.numDeTelephone} onChange={handleChange} placeholder="0612345678" required maxLength={10} />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }}>
              <InputField id="motDePasse" label="Mot de passe" type="password" value={form.motDePasse} onChange={handleChange} placeholder="Min 8 car." required />
              <InputField id="confirmPassword" label="Confirmer" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="********" required />
            </div>

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.75rem',
                background: loading ? '#64748b' : '#0f172a',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '0.85rem',
                fontWeight: 600,
                fontFamily: 'inherit',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'background 0.3s ease',
                marginTop: '0.3rem',
              }}
              onMouseEnter={(e) => { if (!loading) e.target.style.background = '#1e293b'; }}
              onMouseLeave={(e) => { if (!loading) e.target.style.background = '#0f172a'; }}
            >
              {loading ? 'En cours...' : 'Créer mon compte'}
            </button>
          </form>
        </div>
      </div>

      <style jsx global>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        @media (max-width: 900px) {
          .register-container {
            grid-template-columns: 1fr !important;
            margin: 0.5rem auto !important;
            max-width: 450px !important;
          }
          .register-illustration {
            display: none !important;
          }
          .register-form {
            padding: 1.5rem !important;
          }
          .nav-header {
            display: none !important;
          }
        }
      `}</style>
    </main>
  );
}

function InputField({ id, label, type = 'text', value, onChange, placeholder, required, maxLength }) {
  return (
    <div style={{ marginBottom: '0.4rem' }}>
      <label
        htmlFor={id}
        style={{
          display: 'block',
          fontSize: '0.65rem',
          fontWeight: 700,
          color: '#64748b',
          marginBottom: '0.2rem',
          textTransform: 'uppercase',
          letterSpacing: '0.4px',
        }}
      >
        {label}
      </label>
      <input
        type={type}
        id={id}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        required={required}
        maxLength={maxLength}
        style={{
          width: '100%',
          padding: '0.5rem 0.7rem',
          background: '#f1f5f9',
          border: '1px solid #e2e8f0',
          borderRadius: '6px',
          color: '#1e293b',
          fontSize: '0.8rem',
          fontFamily: 'inherit',
          outline: 'none',
          transition: 'all 0.3s ease',
        }}
        onFocus={(e) => {
          e.target.style.borderColor = '#94a3b8';
          e.target.style.background = '#fff';
        }}
        onBlur={(e) => {
          e.target.style.borderColor = '#e2e8f0';
          e.target.style.background = '#f1f5f9';
        }}
      />
    </div>
  );
}
