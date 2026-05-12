'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { useAuth } from '@/hooks/useAuth';
import api from '@/services/api';
import toast from 'react-hot-toast';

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

  const tabs = [
    { key: 'parkings', label: 'Mes Parkings', icon: IconParking },
    { key: 'reservations', label: 'Reservations', icon: IconCalendar },
    { key: 'stats', label: 'Statistiques', icon: IconChart },
  ];

  return (
    <main style={{ minHeight: '100vh', color: '#fff', position: 'relative', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif' }}>
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: "url('/images/hero-illustration.png') center/cover no-repeat", zIndex: -2 }} />
      <div style={{ position: 'fixed', top: 0, left: 0, width: '100%', height: '100%', background: 'rgba(11,17,32,0.88)', zIndex: -1 }} />

      <GlobalStyles />

      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <aside style={{ width: '260px', flexShrink: 0, background: 'rgba(15,23,42,0.88)', backdropFilter: 'blur(16px)', borderRight: '1px solid rgba(255,255,255,0.06)', padding: '1.25rem 1rem', position: 'sticky', top: 0, height: '100vh' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', marginBottom: '1.25rem' }}>
            <Image src="/images/logo.png" alt="Smart Parking" width={36} height={32} priority />
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#f8fafc', lineHeight: 1.1 }}>Smart Parking</div>
              <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '0.15rem' }}>Admin dashboard</div>
            </div>
          </div>

          <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 0.75rem', marginBottom: '0.6rem' }}>Menu</div>

          <div style={{ display: 'grid', gap: '0.35rem' }}>
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.key;
              return (
                <button
                  key={tab.key}
                  onClick={() => setActiveTab(tab.key)}
                  style={{
                    width: '100%',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.65rem',
                    padding: '0.65rem 0.75rem',
                    borderRadius: '10px',
                    border: '1px solid ' + (active ? 'rgba(59,130,246,0.35)' : 'transparent'),
                    background: active ? 'rgba(59,130,246,0.14)' : 'transparent',
                    color: active ? '#e2e8f0' : '#94a3b8',
                    fontSize: '0.85rem',
                    fontWeight: 650,
                    cursor: 'pointer',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ width: '34px', height: '34px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: active ? 'rgba(59,130,246,0.18)' : 'rgba(255,255,255,0.04)', color: active ? '#60a5fa' : '#94a3b8', flexShrink: 0 }}>
                    <Icon size={18} />
                  </span>
                  <span style={{ flex: 1 }}>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
            <Link href="/" style={{ display: 'block', padding: '0.6rem 0.75rem', color: '#94a3b8', textDecoration: 'none', fontSize: '0.85rem', fontWeight: 600, borderRadius: '10px' }}>Accueil</Link>
            <button onClick={logout} style={{ width: '100%', marginTop: '0.4rem', padding: '0.6rem 0.75rem', background: 'none', border: '1px solid rgba(255,255,255,0.12)', borderRadius: '10px', color: '#f8fafc', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer' }}>Deconnexion</button>
          </div>
        </aside>

        <div style={{ flex: 1, minWidth: 0 }}>
          <header style={{ position: 'sticky', top: 0, zIndex: 50, padding: '0.9rem 1.5rem', background: 'rgba(15,23,42,0.55)', backdropFilter: 'blur(14px)', borderBottom: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#f8fafc', lineHeight: 1.1 }}>Dashboard</div>
              <div style={{ fontSize: '0.8rem', color: '#94a3b8', marginTop: '0.15rem' }}>Mon espace gestionnaire</div>
            </div>
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <div style={{ width: 'min(560px, 100%)', position: 'relative' }}>
                <input
                  placeholder="Rechercher..."
                  style={{ width: '100%', padding: '0.7rem 0.9rem', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.10)', borderRadius: '12px', outline: 'none', color: '#e2e8f0', fontSize: '0.85rem' }}
                />
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem', padding: '0.5rem 0.75rem', borderRadius: '12px', background: 'rgba(255,255,255,0.04)', border: '1px solid rgba(255,255,255,0.08)', cursor: 'pointer', transition: 'background 0.2s' }}
                   onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.06)'}
                   onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.04)'}>
                <div style={{ width: '40px', height: '40px', borderRadius: '999px', background: 'linear-gradient(135deg, #3b82f6, #1e40af)', border: '2px solid rgba(59,130,246,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontWeight: 700, fontSize: '0.9rem' }}>
                  {typeof window !== 'undefined' && localStorage.getItem('role') ? localStorage.getItem('role').charAt(0) : 'A'}
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#f8fafc', lineHeight: 1.2 }}>Admin</span>
                  <span style={{ fontSize: '0.73rem', color: '#94a3b8', lineHeight: 1 }}>Gestionnaire</span>
                </div>
                <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ color: '#94a3b8', flexShrink: 0 }}>
                  <polyline points="6 9 12 15 18 9" />
                </svg>
              </div>
            </div>
          </header>

          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem', paddingBottom: '3rem' }}>
            <div style={{ marginBottom: '1.75rem' }}>
              <h1 style={{ fontSize: '1.6rem', fontWeight: 900, color: '#f8fafc', marginBottom: '0.25rem' }}>Gérez vos parkings</h1>
              <p style={{ fontSize: '0.9rem', color: '#94a3b8' }}>Gérez vos parkings, vos réservations et consultez vos statistiques.</p>
            </div>

            {activeTab === 'parkings' && <MesParkingsTab />}
            {activeTab === 'reservations' && <ReservationsTab />}
            {activeTab === 'stats' && <StatsTab />}
          </div>
        </div>
      </div>
    </main>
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
      setParkings(Array.isArray(res.data) ? res.data : []);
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
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '1.5rem' }}>
      {parkings.map(p => {
        const total = p.capaciteTotale || 0;
        const free = p.nbPlacesDisponibles || 0;
        const occupied = total - free;
        const pct = total > 0 ? Math.round((occupied / total) * 100) : 0;
        return (
          <div key={p.id} style={{ background: '#1e293b', borderRadius: '16px', padding: '1.5rem', border: '1px solid rgba(255,255,255,0.06)', transition: 'transform 0.2s' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '1rem' }}>
              <div>
                <h3 style={{ fontSize: '1.1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '0.25rem' }}>{p.nom}</h3>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.4rem', fontSize: '0.8rem', color: '#94a3b8' }}>
                  <IconMapPin size={14} /> {p.adresse}
                </div>
              </div>
              <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.2rem 0.6rem', borderRadius: '999px', background: pct >= 90 ? 'rgba(239,68,68,0.15)' : pct >= 70 ? 'rgba(245,158,11,0.15)' : 'rgba(16,185,129,0.15)', color: pct >= 90 ? '#ef4444' : pct >= 70 ? '#f59e0b' : '#10b981' }}>
                {pct >= 90 ? 'Plein' : pct >= 70 ? 'Charge' : 'Disponible'}
              </span>
            </div>

            {/* Progress bar */}
            <div style={{ height: '6px', background: '#334155', borderRadius: '3px', marginBottom: '1rem', overflow: 'hidden' }}>
              <div style={{ height: '100%', width: `${pct}%`, background: pct >= 90 ? '#ef4444' : pct >= 70 ? '#f59e0b' : '#10b981', borderRadius: '3px', transition: 'width 0.5s' }} />
            </div>

            {/* Stats row */}
            <div style={{ display: 'flex', gap: '1.5rem', marginBottom: '1.25rem' }}>
              <div>
                <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>Capacite</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#f8fafc' }}>{total}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>Libres</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#10b981' }}>{free}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.7rem', color: '#64748b', textTransform: 'uppercase', fontWeight: 600, letterSpacing: '0.05em' }}>Occupes</div>
                <div style={{ fontSize: '1.2rem', fontWeight: 800, color: '#ef4444' }}>{occupied}</div>
              </div>
            </div>

            <Link href={`/admin/parking/${p.id}`} style={{ textDecoration: 'none' }}>
              <button style={{ width: '100%', padding: '0.65rem', border: 'none', borderRadius: '10px', background: '#3b82f6', color: '#fff', fontWeight: 600, fontSize: '0.85rem', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                Gerer les etages <IconArrowRight size={16} />
              </button>
            </Link>
          </div>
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
    <div style={{ background: '#1e293b', borderRadius: '16px', border: '1px solid rgba(255,255,255,0.06)', overflow: 'hidden' }}>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
            {['Parking', 'Place', 'Conducteur', 'Date debut', 'Date fin', 'Statut'].map(h => (
              <th key={h} style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.7rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{h}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {reservations.map(r => {
            const badge = badgeStyle(r.statut);
            return (
              <tr key={r.id} style={{ borderBottom: '1px solid rgba(255,255,255,0.04)', transition: 'background 0.15s' }}>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.85rem', fontWeight: 600, color: '#f8fafc' }}>{r._parkingNom || '-'}</td>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.85rem', color: '#94a3b8' }}>{r.placeNumero || r.placeId || '-'}</td>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.85rem', color: '#94a3b8' }}>{r.conducteurNom || r.conducteurId || '-'}</td>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.85rem', color: '#94a3b8' }}>{r.dateDebut ? new Date(r.dateDebut).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '-'}</td>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.85rem', color: '#94a3b8' }}>{r.dateFin ? new Date(r.dateFin).toLocaleString('fr-FR', { dateStyle: 'short', timeStyle: 'short' }) : '-'}</td>
                <td style={{ padding: '1rem 1.25rem' }}>
                  <span style={{ fontSize: '0.7rem', fontWeight: 700, padding: '0.25rem 0.7rem', borderRadius: '999px', background: badge.bg, color: badge.color, textTransform: 'uppercase', letterSpacing: '0.04em' }}>
                    {badge.label}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

/* ─── Stats Tab ─────────────────────────────────────── */
function StatsTab() {
  const [stats, setStats] = useState({ parkings: 0, totalCapacity: 0, totalFree: 0, totalReservations: 0, totalOccupied: 0 });
  const [loading, setLoading] = useState(true);

  const load = async () => {
    setLoading(true);
    try {
      const adminId = getAdminId();
      const parkRes = await api.get('/parkings/mes-parkings', { params: { adminId } });
      const parkings = Array.isArray(parkRes.data) ? parkRes.data : [];
      let totalRes = 0;
      for (const p of parkings) {
        try {
          const r = await api.get(`/reservations/parking/${p.id}`);
          totalRes += (Array.isArray(r.data) ? r.data : []).length;
        } catch { /* ignore */ }
      }
      setStats({
        parkings: parkings.length,
        totalCapacity: parkings.reduce((s, p) => s + (p.capaciteTotale || 0), 0),
        totalFree: parkings.reduce((s, p) => s + (p.nbPlacesDisponibles || 0), 0),
        totalReservations: totalRes,
        totalOccupied: parkings.reduce((s, p) => s + ((p.capaciteTotale || 0) - (p.nbPlacesDisponibles || 0)), 0),
      });
    } catch {
      toast.error('Erreur lors du chargement des statistiques');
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

  const cards = [
    { label: 'Parkings', value: stats.parkings, icon: IconParking, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)' },
    { label: 'Places totales', value: stats.totalCapacity, icon: IconCar, color: '#10b981', bg: 'rgba(16,185,129,0.1)' },
    { label: 'Places libres', value: stats.totalFree, icon: IconCheck, color: '#06b6d4', bg: 'rgba(6,182,212,0.1)' },
    { label: 'Places occupees', value: stats.totalOccupied, icon: IconX, color: '#ef4444', bg: 'rgba(239,68,68,0.1)' },
    { label: 'Reservations', value: stats.totalReservations, icon: IconCalendar, color: '#8b5cf6', bg: 'rgba(139,92,246,0.1)' },
  ];

  return (
    <div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))', gap: '1.25rem', marginBottom: '2rem' }}>
        {cards.map(c => {
          const Icon = c.icon;
          return (
            <div key={c.label} style={{ background: '#1e293b', borderRadius: '16px', padding: '1.5rem', border: '1px solid rgba(255,255,255,0.06)', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: c.bg, display: 'flex', alignItems: 'center', justifyContent: 'center', color: c.color, flexShrink: 0 }}>
                <Icon size={24} />
              </div>
              <div>
                <div style={{ fontSize: '1.6rem', fontWeight: 800, color: '#f8fafc', lineHeight: 1 }}>{c.value}</div>
                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.04em', marginTop: '0.2rem' }}>{c.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Simple occupancy summary */}
      <div style={{ background: '#1e293b', borderRadius: '16px', padding: '1.5rem', border: '1px solid rgba(255,255,255,0.06)' }}>
        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#f8fafc', marginBottom: '1rem' }}>Taux d'occupation global</h3>
        <div style={{ display: 'flex', alignItems: 'center', gap: '1.5rem' }}>
          <div style={{ flex: 1, height: '10px', background: '#334155', borderRadius: '5px', overflow: 'hidden' }}>
            <div style={{ height: '100%', width: `${stats.totalCapacity > 0 ? Math.round((stats.totalOccupied / stats.totalCapacity) * 100) : 0}%`, background: '#3b82f6', borderRadius: '5px', transition: 'width 0.5s' }} />
          </div>
          <span style={{ fontSize: '1.1rem', fontWeight: 800, color: '#f8fafc', minWidth: '50px', textAlign: 'right' }}>
            {stats.totalCapacity > 0 ? Math.round((stats.totalOccupied / stats.totalCapacity) * 100) : 0}%
          </span>
        </div>
      </div>
    </div>
  );
}

/* ─── Spinner animation (injected once) ─────────────── */
function GlobalStyles() {
  return (
    <style>{`
      @keyframes spin { to { transform: rotate(360deg); } }
    `}</style>
  );
}

