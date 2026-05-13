'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import api from '@/services/api';
import toast from 'react-hot-toast';
import {
  ResponsiveContainer,
  PieChart, Pie, Cell,
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, Legend,
  AreaChart, Area
} from 'recharts';

/* ─── Icons ─────────────────────────────────────────── */
function IconParking({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16" /><path d="M12 7v6" /><path d="M10 9h4" />
    </svg>
  );
}
function IconCalendar({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="3" y="4" width="18" height="18" rx="2" /><line x1="16" y1="2" x2="16" y2="6" /><line x1="8" y1="2" x2="8" y2="6" /><line x1="3" y1="10" x2="21" y2="10" />
    </svg>
  );
}
function IconChart({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}
function IconCar({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M14 16H9m10 0h3v-3.15a1 1 0 0 0-.84-.99L16 11l-2.7-3.6a1 1 0 0 0-.8-.4H5.24a2 2 0 0 0-1.8 1.1l-.8 1.63A6 6 0 0 0 2 12.42V16h2" /><circle cx="6.5" cy="16.5" r="2.5" /><circle cx="16.5" cy="16.5" r="2.5" />
    </svg>
  );
}
function IconMapPin({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z" /><circle cx="12" cy="10" r="3" />
    </svg>
  );
}
function IconUsers({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function IconCheck({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}
function IconX({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
    </svg>
  );
}
function IconClock({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="10" /><polyline points="12 6 12 12 16 14" />
    </svg>
  );
}
function IconArrowRight({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="5" y1="12" x2="19" y2="12" /><polyline points="12 5 19 12 12 19" />
    </svg>
  );
}

/* ─── Helpers ───────────────────────────────────────── */
function getAdminId() {
  if (typeof window === 'undefined') return null;
  const userId = localStorage.getItem('userId');
  if (userId) return Number(userId);
  const token = localStorage.getItem('token');
  if (!token) return null;
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.sub ? Number(payload.sub) : null;
  } catch { return null; }
}

/* ─── Main Dashboard ────────────────────────────────── */
export default function AdminParkingDashboard() {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState('parkings');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const role = localStorage.getItem('role');
      if (!role) window.location.href = '/login';
      else if (role !== 'ADMIN_PARKING') {
        window.location.href = role === 'SUPER_ADMIN' ? '/superadmin/dashboard' : '/reservation';
      }
    }
  }, []);

  const [mounted, setMounted] = useState(false);
  const [sidebarStats, setSidebarStats] = useState({ count: 0, occupancy: 0, parkings: [] });

  useEffect(() => {
    setMounted(true);
    const loadSidebar = async () => {
      try {
        const adminId = getAdminId();
        const res = await api.get('/parkings/mes-parkings', { params: { adminId } });
        const ps = Array.isArray(res.data) ? res.data : [];
        const total = ps.reduce((s, x) => s + (x.capaciteTotale || 0), 0);
        const free = ps.reduce((s, x) => s + (x.nbPlacesDisponibles || 0), 0);
        setSidebarStats({
          parkings: ps,
          count: ps.length,
          occupancy: total > 0 ? Math.round(((total - free) / total) * 100) : 0
        });
      } catch { }
    };
    loadSidebar();
  }, []);

  const tabs = [
    { key: 'parkings', label: 'Mes Parkings', icon: IconParking },
    { key: 'reservations', label: 'Reservations', icon: IconCalendar },
    { key: 'stats', label: 'Statistiques', icon: IconChart },
  ];

  return (
    <main style={{ minHeight: '100vh', color: '#1a1a1a', position: 'relative', fontFamily: 'Inter, system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif', background: '#f5f5f0' }}>

      <div style={{ display: 'flex', minHeight: '100vh' }}>
        {/* ─── Sidebar Noir Élégant ─────────────────────── */}
        <aside style={{
          width: '230px',
          flexShrink: 0,
          background: '#1a1a1a',
          padding: '2rem 1.25rem',
          position: 'sticky',
          top: 0,
          height: '100vh',
          display: 'flex',
          flexDirection: 'column'
        }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0 0.75rem', marginBottom: '2.5rem' }}>
            <Image
              src="/images/logo.png"
              alt="Smart Parking"
              width={40}
              height={35}
              priority
              style={{ objectFit: 'contain' }}
            />
            <div>
              <div style={{ fontWeight: 700, fontSize: '1rem', color: '#ffffff', lineHeight: 1.2 }}>Smart Parking</div>
              <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.1rem' }}>Admin Parking</div>
            </div>
          </div>

          {/* Menu */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;

              let badge = null;
              if (tab.key === 'parkings') badge = sidebarStats.count;
              if (tab.key === 'stats') badge = `${sidebarStats.occupancy}%`;

              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    padding: '1rem',
                    borderRadius: '20px',
                    border: 'none',
                    background: active ? '#ffffff' : 'transparent',
                    color: active ? '#1a1a1a' : '#9ca3af',
                    fontSize: '0.85rem',
                    fontWeight: active ? 700 : 500,
                    cursor: 'pointer',
                    transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                    boxShadow: active ? '0 10px 25px -5px rgba(0,0,0,0.3)' : 'none',
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
                    <Icon size={20} color={active ? '#1a1a1a' : '#9ca3af'} />
                    <span>{tab.label}</span>
                  </div>
                  {badge !== null && (
                    <span style={{
                      fontSize: '0.75rem',
                      background: active ? '#f3f4f6' : '#2d2d2d',
                      color: '#1a1a1a',
                      padding: '2px 8px',
                      borderRadius: '8px',
                      fontWeight: 700
                    }}>
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Bottom Links */}
          <div style={{ marginTop: 'auto', paddingTop: '1.5rem', borderTop: '1px solid #2d2d2d' }}>
            <button onClick={logout} style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '0.75rem',
              padding: '0.75rem 1rem',
              background: 'none',
              border: 'none',
              borderRadius: '12px',
              color: '#9ca3af',
              fontSize: '0.9rem',
              fontWeight: 500,
              cursor: 'pointer',
              transition: 'all 0.2s'
            }}>
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
              </svg>
              Déconnexion
            </button>
          </div>
        </aside>

        {/* ─── Contenu Principal ────────────────────────── */}
        <div style={{ flex: 1, minWidth: 0, padding: '2rem' }}>

          {/* Header */}
          <header style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            gap: '1rem',
            marginBottom: '2rem'
          }}>
            <div>
              <h1 style={{ fontSize: '1.75rem', fontWeight: 700, color: '#1a1a1a', lineHeight: 1.2, margin: 0 }}>
                {activeTab === 'parkings' && 'Mes Parkings'}
                {activeTab === 'reservations' && 'Réservations'}
                {activeTab === 'stats' && 'Statistiques'}
              </h1>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0.25rem 0 0 0' }}>
                {activeTab === 'parkings' && 'Gérez vos parkings assignés'}
                {activeTab === 'reservations' && 'Liste des réservations de vos parkings'}
                {activeTab === 'stats' && 'Vue d\'ensemble des statistiques'}
              </p>
            </div>
          </header>

          {/* Contenu */}
          {activeTab === 'parkings' && <MesParkingsTab />}
          {activeTab === 'reservations' && <ReservationsTab />}
          {activeTab === 'stats' && <StatsTab parkings={sidebarStats.parkings} mounted={mounted} />}
        </div>
      </div>
    </main>
  );
}

/* ─── Status Badge Component ───────────────────────── */
function StatusBadge({ status }) {
  const styles = {
    actif: { bg: '#fef3c7', color: '#92400e', label: 'Actif' },
    inactif: { bg: '#fee2e2', color: '#991b1b', label: 'Inactif' },
    complet: { bg: '#d1fae5', color: '#065f46', label: 'Complété' },
    livre: { bg: '#ffedd5', color: '#9a3412', label: 'Livré' },
  };
  const s = styles[status] || styles.actif;

  return (
    <span style={{
      fontSize: '0.75rem',
      fontWeight: 600,
      padding: '0.35rem 0.875rem',
      borderRadius: '999px',
      background: s.bg,
      color: s.color,
      display: 'inline-block'
    }}>
      {s.label}
    </span>
  );
}

/* ─── Card Component ─────────────────────────────────── */
function Card({ children, style = {} }) {
  return (
    <div style={{
      background: '#ffffff',
      borderRadius: '16px',
      border: '1px solid #e5e5e0',
      boxShadow: '0 1px 3px rgba(0,0,0,0.04), 0 4px 12px rgba(0,0,0,0.02)',
      ...style
    }}>
      {children}
    </div>
  );
}

/* ─── Parkings Tab ──────────────────────────────────── */
function MesParkingsTab() {
  const [parkings, setParkings] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const adminId = getAdminId();
      const res = await api.get('/parkings/mes-parkings', { params: { adminId } });
      const parkingsList = Array.isArray(res.data) ? res.data : [];

      // Récupérer la première image pour chaque parking
      const parkingsWithImages = await Promise.all(parkingsList.map(async (p) => {
        try {
          const imgRes = await api.get(`/images/parking/${p.id}`);
          const firstImg = imgRes.data?.[0];
          return {
            ...p,
            _image: firstImg || null
          };
        } catch {
          return { ...p, _image: null };
        }
      }));

      setParkings(parkingsWithImages);
    } catch {
      setParkings([]);
      toast.error('Erreur lors du chargement des parkings');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0', color: '#94a3b8' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '20px', height: '20px', border: '2px solid #334155', borderTopColor: '#60a5fa', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          Chargement...
        </div>
      </div>
    );
  }

  if (!parkings.length) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: '#94a3b8' }}>
        <IconCar size={48} />
        <p style={{ marginTop: '1rem', fontSize: '1rem' }}>Aucun parking assigné.</p>
        <p style={{ fontSize: '0.85rem', marginTop: '0.25rem' }}>Contactez le super administrateur pour vous attribuer un parking.</p>
      </div>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(320px, 1fr))', gap: '1.5rem' }}>
      {parkings.map(p => {
        const total = p.capaciteTotale || 0;
        const free = p.nbPlacesDisponibles || 0;
        const occupied = total - free;
        const pct = total > 0 ? Math.round((occupied / total) * 100) : 0;

        // Image source handling (matching SuperAdmin logic)
        let imageSrc = null;
        if (p._image) {
          const img = p._image;
          if (img.data) {
            imageSrc = `data:image/jpeg;base64,${img.data}`;
          } else {
            const path = img.url || img.path || `/api/images/${img.id}`;
            imageSrc = path.startsWith('http') ? path : `http://localhost:8080${path}`;
          }
        }

        return (
          <Card key={p.id} style={{ overflow: 'hidden', transition: 'transform 0.2s' }}>
            {/* Image Preview */}
            <div style={{ width: '100%', height: '160px', background: '#f3f4f6', position: 'relative', overflow: 'hidden' }}>
              {imageSrc ? (
                <img
                  src={imageSrc}
                  alt={p.nom}
                  style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                  onError={(e) => {
                    e.target.style.display = 'none';
                    e.target.parentElement.style.background = '#f3f4f6';
                  }}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#9ca3af' }}>
                  <IconParking size={40} />
                </div>
              )}
              <div style={{ position: 'absolute', top: '0.75rem', right: '0.75rem' }}>
                <span style={{
                  fontSize: '0.7rem',
                  fontWeight: 700,
                  padding: '0.25rem 0.75rem',
                  borderRadius: '999px',
                  background: pct >= 90 ? '#ef4444' : pct >= 70 ? '#f59e0b' : '#10b981',
                  color: '#fff',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
                }}>
                  {pct >= 90 ? 'Plein' : pct >= 70 ? 'Chargé' : 'Disponible'}
                </span>
              </div>
            </div>

            <div style={{ padding: '1.25rem' }}>
              <div style={{ marginBottom: '1rem' }}>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#1a1a1a', marginBottom: '0.25rem' }}>{p.nom}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#6b7280' }}>
                  <IconMapPin size={14} /> {p.adresse}
                </div>
              </div>

              {/* Progress bar */}
              <div style={{ height: '6px', background: '#f0f0eb', borderRadius: '3px', marginBottom: '1rem', overflow: 'hidden' }}>
                <div style={{ height: '100%', width: `${pct}%`, background: pct >= 90 ? '#dc2626' : pct >= 70 ? '#f59e0b' : '#10b981', borderRadius: '3px', transition: 'width 0.5s' }} />
              </div>

              {/* Stats row */}
              <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.25rem' }}>
                <div>
                  <div style={{ fontSize: '0.65rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Capacité</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#1a1a1a' }}>{total}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.65rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Libres</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#10b981' }}>{free}</div>
                </div>
                <div>
                  <div style={{ fontSize: '0.65rem', color: '#9ca3af', textTransform: 'uppercase', fontWeight: 700, letterSpacing: '0.05em' }}>Occupés</div>
                  <div style={{ fontSize: '1.1rem', fontWeight: 800, color: '#dc2626' }}>{occupied}</div>
                </div>
              </div>

              <Link href={`/admin/parking/${p.id}`} style={{ textDecoration: 'none' }}>
                <button style={{ width: '100%', padding: '0.75rem', border: 'none', borderRadius: '10px', background: '#1a1a1a', color: '#fff', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', transition: 'background 0.2s' }}>
                  Gérer les étages <IconArrowRight size={16} />
                </button>
              </Link>
            </div>
          </Card>
        );
      })}
    </div>
  );
}

/* ─── Reservations Tab ──────────────────────────────── */
function ReservationsTab() {
  const [reservations, setReservations] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const adminId = getAdminId();
      const parkRes = await api.get('/parkings/mes-parkings', { params: { adminId } });
      const parkings = Array.isArray(parkRes.data) ? parkRes.data : [];
      const all = [];
      for (const p of parkings) {
        try {
          const r = await api.get(`/reservations/parking/${p.id}`);
          const list = Array.isArray(r.data) ? r.data : [];
          for (const item of list) {
            all.push({ ...item, _parkingNom: p.nom });
          }
        } catch { /* ignore */ }
      }
      all.sort((a, b) => new Date(b.dateDebut || 0) - new Date(a.dateDebut || 0));
      setReservations(all);
    } catch {
      toast.error('Erreur lors du chargement des réservations');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const badgeStyle = (statut) => {
    const s = (statut || '').toUpperCase();
    if (s === 'CONFIRMEE' || s === 'ACTIVE') return { bg: 'rgba(16,185,129,0.15)', color: '#10b981', label: 'Confirmee' };
    if (s === 'EN_ATTENTE') return { bg: 'rgba(245,158,11,0.15)', color: '#f59e0b', label: 'En attente' };
    if (s === 'ANNULEE') return { bg: 'rgba(239,68,68,0.15)', color: '#ef4444', label: 'Annulee' };
    if (s === 'TERMINEE') return { bg: 'rgba(100,116,139,0.15)', color: '#94a3b8', label: 'Terminee' };
    return { bg: 'rgba(148,163,184,0.15)', color: '#94a3b8', label: s || 'Inconnu' };
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', padding: '4rem 0', color: '#94a3b8' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
          <div style={{ width: '20px', height: '20px', border: '2px solid #334155', borderTopColor: '#60a5fa', borderRadius: '50%', animation: 'spin 0.8s linear infinite' }} />
          Chargement...
        </div>
      </div>
    );
  }

  if (!reservations.length) {
    return (
      <div style={{ textAlign: 'center', padding: '4rem 0', color: '#94a3b8' }}>
        <IconCalendar size={48} />
        <p style={{ marginTop: '1rem', fontSize: '1rem' }}>Aucune réservation pour le moment.</p>
      </div>
    );
  }

  return (
    <Card style={{ overflow: 'hidden' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid #f0f0eb' }}>
            {['Parking', 'Place', 'Conducteur', 'Date début', 'Date fin', 'Statut'].map(h => (
              <th key={h} style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {reservations.map(r => {
            const badge = badgeStyle(r.statut);
            return (
              <tr key={r.id} style={{ borderBottom: '1px solid #f0f0eb', transition: 'background 0.15s' }}>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.85rem', fontWeight: 600, color: '#1a1a1a' }}>{r._parkingNom || '-'}</td>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.85rem', color: '#6b7280' }}>{r.placeNumero || r.placeId || '-'}</td>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.85rem', color: '#6b7280' }}>{r.conducteurNom || r.conducteurId || '-'}</td>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.85rem', color: '#6b7280' }}>{r.dateDebut ? new Date(r.dateDebut).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '-'}</td>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.85rem', color: '#6b7280' }}>{r.dateFin ? new Date(r.dateFin).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '-'}</td>
                <td style={{ padding: '1rem 1.25rem' }}>
                  <span style={{ fontSize: '0.75rem', fontWeight: 700, padding: '0.35rem 0.875rem', borderRadius: '999px', background: badge.bg, color: badge.color }}>
                    {badge.label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </Card>
  );
}

/* ─── Stats Tab ─────────────────────────────────────── */
function StatsTab({ parkings, mounted }) {
  if (!mounted) return null;

  const totalCapacity = parkings.reduce((s, p) => s + (p.capaciteTotale || 0), 0);
  const totalFree = parkings.reduce((s, p) => s + (p.nbPlacesDisponibles || 0), 0);
  const totalOccupied = totalCapacity - totalFree;

  // Data for Occupancy Pie
  const occupancyData = [
    { name: 'Places Libres', value: totalFree, color: '#10b981' },
    { name: 'Places Occupées', value: totalOccupied, color: '#ef4444' },
  ];

  // Data for Bar Chart: Occupancy by Parking
  const parkingOccupancy = parkings.map(p => ({
    name: p.nom,
    occupé: (p.capaciteTotale || 0) - (p.nbPlacesDisponibles || 0),
    libre: p.nbPlacesDisponibles || 0
  }));

  // Hourly trend (Simulated)
  const hourlyTrend = [
    { time: '08h', value: 12 }, { time: '10h', value: 34 }, { time: '12h', value: 78 },
    { time: '14h', value: 65 }, { time: '16h', value: 89 }, { time: '18h', value: 45 },
    { time: '20h', value: 20 }
  ];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem' }}>

      {/* KPI Cards */}
      <div style={{ gridColumn: 'span 12', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1.25rem' }}>
        <Card style={{ padding: '1.5rem', borderLeft: '4px solid #1a1a1a' }}>
          <div style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 700 }}>PARKINGS</div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#111827' }}>{parkings.length}</div>
        </Card>
        <Card style={{ padding: '1.5rem', borderLeft: '4px solid #10b981' }}>
          <div style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 700 }}>CAPACITÉ</div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#10b981' }}>{totalCapacity}</div>
        </Card>
        <Card style={{ padding: '1.5rem', borderLeft: '4px solid #ef4444' }}>
          <div style={{ fontSize: '0.75rem', color: '#9ca3af', fontWeight: 700 }}>OCCUPATION</div>
          <div style={{ fontSize: '2rem', fontWeight: 900, color: '#ef4444' }}>{totalCapacity > 0 ? Math.round((totalOccupied / totalCapacity) * 100) : 0}%</div>
        </Card>
      </div>

      {/* Trend Area Chart */}
      <Card style={{ gridColumn: 'span 8', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.5rem' }}>Affluence du jour</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <AreaChart data={hourlyTrend}>
              <defs>
                <linearGradient id="colorVal" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#1a1a1a" stopOpacity={0.1} />
                  <stop offset="95%" stopColor="#1a1a1a" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="time" axisLine={false} tickLine={false} />
              <YAxis hide />
              <Tooltip />
              <Area type="monotone" dataKey="value" stroke="#1a1a1a" strokeWidth={3} fillOpacity={1} fill="url(#colorVal)" />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Occupancy Pie Chart */}
      <Card style={{ gridColumn: 'span 4', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.5rem' }}>État Actuel</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={occupancyData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {occupancyData.map((e, index) => <Cell key={`cell-${index}`} fill={e.color} />)}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Detail per Parking */}
      <Card style={{ gridColumn: 'span 12', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.5rem' }}>Disponibilité par Parking</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={parkingOccupancy}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fontSize: 12 }} />
              <Tooltip cursor={{ fill: '#f9fafb' }} />
              <Legend />
              <Bar dataKey="occupé" stackId="a" fill="#ef4444" radius={[0, 0, 0, 0]} barSize={40} />
              <Bar dataKey="libre" stackId="a" fill="#10b981" radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>
    </div>
  );
}

/* ─── Global Styles ─────────────────────────────────── */
function GlobalStyles() {
  return (
    <style>{`
      @keyframes spin { to { transform: rotate(360deg); } }
    `}</style>
  );
}

