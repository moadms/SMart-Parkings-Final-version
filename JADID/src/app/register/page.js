'use client';

import { useState } from 'react';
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
            href="/"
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
            A propos
          </Link>
        </nav>
      </header>

      {/* Register Container */}
      <div
        style={{
          display: 'grid',
          gridTemplateColumns: '1fr 1fr',
          maxWidth: '950px',
          width: '100%',
          minHeight: '440px',
          background: '#fff',
          borderRadius: '16px',
          overflow: 'hidden',
          boxShadow: '0 30px 80px rgba(0, 0, 0, 0.4)',
          margin: '1rem',
          zIndex: 1,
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
            padding: '1.8rem 2rem 1.5rem',
            position: 'relative',
          }}
          className="register-illustration"
        >
          <h2
            style={{
              fontSize: '1.6rem',
              fontWeight: 900,
              color: '#1e293b',
              lineHeight: 1.2,
              textTransform: 'uppercase',
              letterSpacing: '0.5px',
              marginBottom: '1rem',
            }}
          >
            Creez votre
            <span style={{ color: '#64748b', display: 'block', fontWeight: 800 }}>
              compte client
            </span>
          </h2>
          <div
            style={{
              flex: 1,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              width: '100%',
            }}
          >
            <div
              style={{
                background: '#0f172a',
                borderRadius: '16px',
                padding: '1.2rem 1.5rem',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                boxShadow: '0 8px 20px rgba(0,0,0,0.2)',
              }}
            >
              <Image
                src="/images/logo.png"
                alt="Smart Parking Logo"
                width={120}
                height={100}
                style={{
                  maxWidth: '120px',
                  height: 'auto',
                  animation: 'float 3s ease-in-out infinite',
                  filter: 'drop-shadow(0 10px 20px rgba(0,0,0,0.15))',
                }}
                className="animated-logo"
                priority
              />
            </div>
          </div>
          <p
            style={{
              fontSize: '0.8rem',
              color: '#64748b',
              textAlign: 'center',
              width: '100%',
              marginTop: '1rem',
            }}
          >
            Deja un compte ?{' '}
            <Link
              href="/login"
              style={{ color: '#3b82f6', fontWeight: 600, textDecoration: 'none' }}
            >
              Connectez-vous
            </Link>
          </p>
        </div>

        {/* Right side - form */}
        <div
          style={{
            padding: '2rem 2.5rem',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            background: '#fff',
            overflowY: 'auto',
            maxHeight: '90vh',
          }}
          className="register-form"
        >
          <h3
            style={{
              fontSize: '1.4rem',
              fontWeight: 700,
              color: '#1e293b',
              marginBottom: '1rem',
            }}
          >
            Inscription
          </h3>
          <form onSubmit={handleSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }} className="form-row">
              <InputField id="nom" label="Nom" value={form.nom} onChange={handleChange} placeholder="Votre nom" required />
              <InputField id="prenom" label="Prenom" value={form.prenom} onChange={handleChange} placeholder="Votre prenom" required />
            </div>

            <InputField id="email" label="Adresse e-mail" type="email" value={form.email} onChange={handleChange} placeholder="exemple@email.com" required />
            <InputField id="cin" label="CIN" value={form.cin} onChange={handleChange} placeholder="AB123456" required />
            <InputField id="numDeTelephone" label="Telephone" value={form.numDeTelephone} onChange={handleChange} placeholder="0612345678" required maxLength={10} />

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.8rem' }} className="form-row">
              <InputField id="motDePasse" label="Mot de passe" type="password" value={form.motDePasse} onChange={handleChange} placeholder="Min 8 caracteres" required />
              <InputField id="confirmPassword" label="Confirmer" type="password" value={form.confirmPassword} onChange={handleChange} placeholder="********" required />
            </div>

            <InputField id="numPermis" label="Numero de permis (optionnel)" value={form.numPermis} onChange={handleChange} placeholder="EX: 12345678" />

            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '0.85rem',
                background: loading ? '#64748b' : '#0f172a',
                color: '#fff',
                border: 'none',
                borderRadius: '8px',
                fontSize: '0.9rem',
                fontWeight: 600,
                fontFamily: 'inherit',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'background 0.3s ease',
                marginTop: '0.5rem',
              }}
              onMouseEnter={(e) => { if (!loading) e.target.style.background = '#1e293b'; }}
              onMouseLeave={(e) => { if (!loading) e.target.style.background = '#0f172a'; }}
            >
              {loading ? 'Creation en cours...' : 'Creer mon compte'}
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
          .register-container {
            grid-template-columns: 1fr !important;
            margin: 1rem !important;
            min-height: auto !important;
          }
          .register-illustration {
            display: none !important;
          }
          .register-form {
            padding: 2rem 1.5rem !important;
            max-height: none !important;
          }
          .form-row {
            grid-template-columns: 1fr !important;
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
    <div style={{ marginBottom: '0.8rem' }}>
      <label
        htmlFor={id}
        style={{
          display: 'block',
          fontSize: '0.75rem',
          fontWeight: 600,
          color: '#64748b',
          marginBottom: '0.3rem',
          textTransform: 'uppercase',
          letterSpacing: '0.5px',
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
          padding: '0.65rem 0.9rem',
          background: '#f1f5f9',
          border: '1px solid #e2e8f0',
          borderRadius: '8px',
          color: '#1e293b',
          fontSize: '0.9rem',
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
