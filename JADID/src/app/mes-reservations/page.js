'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import toast from 'react-hot-toast';
import { useAuth } from '@/hooks/useAuth';
import api from '@/services/api';

const statusLabels = {
  EN_ATTENTE: { label: 'En attente', color: '#f59e0b', bg: '#fffbeb' },
  CONFIRMEE: { label: 'Confirmee', color: '#10b981', bg: '#ecfdf5' },
  ANNULEE: { label: 'Annulee', color: '#ef4444', bg: '#fef2f2' },
  TERMINEE: { label: 'Terminee', color: '#64748b', bg: '#f8fafc' },
};

function formatDate(d) {
  if (!d) return '—';
  const date = new Date(d);
  return date.toLocaleDateString('fr-FR', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

export default function MesReservationsPage() {
  const { user, logout } = useAuth();
  const conducteurId = typeof window !== 'undefined' ? Number(localStorage.getItem('userId')) : null;

  const [homeHref, setHomeHref] = useState('/');
  useEffect(() => {
    if (typeof window !== 'undefined') {
      const role = localStorage.getItem('role');
      if (role === 'SUPER_ADMIN') setHomeHref('/superadmin/dashboard');
      else if (role === 'ADMIN_PARKING') setHomeHref('/admin/dashboard');
      else if (role) setHomeHref('/reservation');
    }
  }, []);

  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [detailId, setDetailId] = useState(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const role = localStorage.getItem('role');
      if (!role) {
        window.location.href = '/login';
      } else if (role !== 'CONDUCTEUR') {
        window.location.href = '/admin/dashboard';
      }
    }
  }, []);

  const loadReservations = async () => {
    if (!conducteurId) return;
    setLoading(true);
    try {
      const res = await api.get(`/reservations/conducteur/${conducteurId}`);
      const list = Array.isArray(res.data) ? res.data : [];
      setReservations(list.sort((a, b) => new Date(b.dateDebut) - new Date(a.dateDebut)));
    } catch {
      toast.error('Erreur chargement des reservations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReservations();
  }, [conducteurId]);

  const annuler = async (id) => {
    if (!confirm('Voulez-vous vraiment annuler cette reservation ?')) return;
    try {
      await api.put(`/reservations/${id}/annuler`);
      toast.success('Reservation annulee');
      loadReservations();
    } catch {
      toast.error('Erreur lors de l\'annulation');
    }
  };

  const selected = reservations.find(r => r.id === detailId);

  return (
    <main style={{ minHeight: '100vh', background: '#ffffff', color: '#1a1a1a', overflowX: 'hidden', position: 'relative', paddingTop: '5rem', paddingBottom: '3rem' }}>

      <header style={{ position: 'fixed', top: 0, left: 0, width: '100%', zIndex: 200, padding: '1.2rem 3rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(255,255,255,0.85)', backdropFilter: 'blur(12px)', borderBottom: '1px solid #e2e8f0' }}>
        <div><Image src="/images/logo.png" alt="Smart Parking" width={50} height={44} style={{ display: 'block' }} priority /></div>
        <nav style={{ display: 'flex', gap: '2.5rem', alignItems: 'center' }} className="nav-header">
          <Link href={homeHref} style={{ color: '#475569', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500, letterSpacing: '1px', textTransform: 'uppercase' }}>Accueil</Link>
          <Link href="/reservation" style={{ color: '#475569', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 500, letterSpacing: '1px', textTransform: 'uppercase' }}>Reservation</Link>
          <Link href="/mes-reservations" style={{ color: '#1a1a1a', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 700, letterSpacing: '1px', textTransform: 'uppercase' }}>Mes reservations</Link>
          <button onClick={logout} style={{ padding: '0.45rem 1.3rem', border: '1px solid #e2e8f0', borderRadius: '6px', color: '#1a1a1a', background: 'none', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 600, letterSpacing: '0.5px', textTransform: 'uppercase', cursor: 'pointer' }}>Deconnexion</button>
        </nav>
      </header>

      <div style={{ padding: '7rem 5rem 3rem', minHeight: '100vh', maxWidth: '100%', margin: '0 auto', position: 'relative', zIndex: 1 }}>
        <div style={{ marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '1.9rem', fontWeight: 800, letterSpacing: '0.5px', color: '#1a1a1a', textTransform: 'uppercase' }}>Mes reservations</h1>
          <p style={{ fontSize: '0.9rem', color: '#64748b', marginTop: '0.4rem' }}>Consultez l&apos;historique et les details de vos reservations.</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: detailId ? '1fr 380px' : '1fr', gap: '2rem', alignItems: 'start' }}>
          <div style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,0.35)' }}>
            <div style={{ background: '#f8fafc', padding: '1.4rem 2rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <h2 style={{ fontSize: '1.05rem', fontWeight: 700, color: '#1e293b', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Liste des reservations</h2>
              <span style={{ fontSize: '0.78rem', color: '#64748b', fontWeight: 600 }}>{reservations.length} reservation{reservations.length > 1 ? 's' : ''}</span>
            </div>

            {loading && <div style={{ padding: '3rem', textAlign: 'center', color: '#94a3b8', fontSize: '0.9rem' }}>Chargement...</div>}
            {!loading && reservations.length === 0 && (
              <div style={{ padding: '3rem', textAlign: 'center' }}>
                <div style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b', marginBottom: '0.5rem' }}>Aucune reservation</div>
                <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '1.5rem' }}>Vous n&apos;avez pas encore de reservation.</div>
                <Link href="/reservation" style={{ display: 'inline-block', padding: '0.6rem 1.5rem', background: '#3b82f6', color: '#fff', borderRadius: '8px', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 700 }}>Faire une reservation</Link>
              </div>
            )}

            {!loading && reservations.length > 0 && (
              <div style={{ display: 'flex', flexDirection: 'column' }}>
                {reservations.map(r => {
                  const st = statusLabels[r.statut] || { label: r.statut, color: '#64748b', bg: '#f8fafc' };
                  const isOpen = detailId === r.id;
                  return (
                    <div
                      key={r.id}
                      onClick={() => setDetailId(isOpen ? null : r.id)}
                      style={{
                        padding: '1.2rem 2rem',
                        borderBottom: '1px solid #f1f5f9',
                        cursor: 'pointer',
                        background: isOpen ? '#f0f9ff' : '#fff',
                        transition: 'background 0.15s',
                      }}
                      onMouseEnter={e => { if (!isOpen) e.currentTarget.style.background = '#f8fafc'; }}
                      onMouseLeave={e => { if (!isOpen) e.currentTarget.style.background = '#fff'; }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', minWidth: 0 }}>
                          <div style={{ width: '44px', height: '44px', borderRadius: '10px', background: st.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke={st.color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="4" width="18" height="18" rx="2" ry="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" /></svg>
                          </div>
                          <div style={{ minWidth: 0 }}>
                            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#1e293b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                              {r.parkingNom || 'Parking'} — Place {r.placeNumero || '—'}
                            </div>
                            <div style={{ fontSize: '0.78rem', color: '#64748b', marginTop: '0.15rem' }}>
                              {formatDate(r.dateDebut)} → {formatDate(r.dateFin)}
                            </div>
                          </div>
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', flexShrink: 0 }}>
                          <span style={{ padding: '0.25rem 0.7rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700, color: st.color, background: st.bg, border: `1px solid ${st.color}22`, whiteSpace: 'nowrap' }}>
                            {st.label}
                          </span>
                          <span style={{ fontSize: '0.85rem', fontWeight: 800, color: '#1e293b', whiteSpace: 'nowrap' }}>{(r.montantTotal ?? 0).toFixed(2)} MAD</span>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {detailId && selected && (
            <div style={{ background: '#fff', borderRadius: '16px', overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,0.35)', position: 'sticky', top: '6rem' }}>
              <div style={{ background: '#f8fafc', padding: '1.4rem 1.8rem', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1e293b' }}>Details</h3>
                <button onClick={() => setDetailId(null)} style={{ background: 'none', border: 'none', fontSize: '1.2rem', color: '#94a3b8', cursor: 'pointer', lineHeight: 1 }}>×</button>
              </div>
              <div style={{ padding: '1.5rem 1.8rem', display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <DetailRow label="N° Reservation" value={`#${selected.id}`} highlight />
                <DetailRow label="Statut" value={
                  <span style={{ padding: '0.2rem 0.6rem', borderRadius: '999px', fontSize: '0.72rem', fontWeight: 700, color: (statusLabels[selected.statut] || {}).color || '#64748b', background: (statusLabels[selected.statut] || {}).bg || '#f8fafc', border: `1px solid ${(statusLabels[selected.statut] || {}).color || '#64748b'}22` }}>
                    {(statusLabels[selected.statut] || {}).label || selected.statut}
                  </span>
                } />
                <DetailRow label="Parking" value={selected.parkingNom || '—'} />
                <DetailRow label="Place" value={selected.placeNumero || '—'} />
                <DetailRow label="Vehicule" value={selected.vehiculeMatricule || '—'} />
                <DetailRow label="Debut" value={formatDate(selected.dateDebut)} />
                <DetailRow label="Fin" value={formatDate(selected.dateFin)} />
                <DetailRow label="Montant" value={`${(selected.montantTotal ?? 0).toFixed(2)} MAD`} highlight />
              </div>

              {selected.statut === 'EN_ATTENTE' && (
                <div style={{ padding: '0 1.8rem 1.5rem' }}>
                  <button onClick={() => annuler(selected.id)}
                    style={{ width: '100%', padding: '0.75rem', background: '#ef4444', color: '#fff', border: 'none', borderRadius: '8px', fontFamily: 'inherit', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', transition: 'background 0.2s' }}
                    onMouseEnter={e => e.currentTarget.style.background = '#dc2626'}
                    onMouseLeave={e => e.currentTarget.style.background = '#ef4444'}>
                    Annuler la reservation
                  </button>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </main>
  );
}

function DetailRow({ label, value, highlight }) {
  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.5rem 0', borderBottom: '1px solid #f1f5f9' }}>
      <span style={{ fontSize: '0.78rem', fontWeight: 600, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.04em' }}>{label}</span>
      <span style={{ fontSize: '0.82rem', fontWeight: highlight ? 800 : 600, color: highlight ? '#3b82f6' : '#1e293b' }}>{value}</span>
    </div>
  );
}
