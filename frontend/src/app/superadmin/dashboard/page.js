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
function IconParking({ size = 20, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21V5a2 2 0 0 0-2-2H7a2 2 0 0 0-2 2v16" /><path d="M12 7v6" /><path d="M10 9h4" />
    </svg>
  );
}
function IconUsers({ size = 20, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
function IconChart({ size = 20, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="18" y1="20" x2="18" y2="10" /><line x1="12" y1="20" x2="12" y2="4" /><line x1="6" y1="20" x2="6" y2="14" />
    </svg>
  );
}
function IconSettings({ size = 20, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
    </svg>
  );
}
function IconHome({ size = 20, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" /><polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}
function IconLogout({ size = 20, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4" /><polyline points="16 17 21 12 16 7" /><line x1="21" y1="12" x2="9" y2="12" />
    </svg>
  );
}
function IconSearch({ size = 20, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="11" cy="11" r="8" /><line x1="21" y1="21" x2="16.65" y2="16.65" />
    </svg>
  );
}
function IconChevronDown({ size = 16, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="6 9 12 15 18 9" />
    </svg>
  );
}
function IconMore({ size = 20, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="1" /><circle cx="19" cy="12" r="1" /><circle cx="5" cy="12" r="1" />
    </svg>
  );
}
function IconFilter({ size = 18, color = 'currentColor' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3" />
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

export default function SuperAdminDashboard() {
  const { logout } = useAuth();
  const [activeTab, setActiveTab] = useState('stats');
  const [mounted, setMounted] = useState(false);
  const [data, setData] = useState({ parkings: [], admins: [] });

  useEffect(() => {
    setMounted(true);
    const loadData = async () => {
      try {
        const [p, a] = await Promise.all([
          api.get('/parkings').catch(() => ({ data: [] })),
          api.get('/super-admin/admin-parkings').catch(() => ({ data: [] }))
        ]);
        setData({
          parkings: Array.isArray(p.data) ? p.data : [],
          admins: Array.isArray(a.data) ? a.data : []
        });
      } catch (err) { }
    };
    loadData();

    if (typeof window !== 'undefined') {
      const role = localStorage.getItem('role');
      if (!role) {
        window.location.href = '/login';
      } else if (role !== 'SUPER_ADMIN') {
        window.location.href = role === 'ADMIN_PARKING' ? '/admin/dashboard' : '/reservation';
      }
    }
  }, []);

  const tabs = [
    { key: 'stats', label: 'Dashboard', icon: IconChart },
    { key: 'parkings', label: 'Parkings', icon: IconParking, count: data.parkings.length },
    { key: 'admins', label: 'Admins', icon: IconUsers, count: data.admins.length },
    { key: 'settings', label: 'Paramètres', icon: IconSettings },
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
              <div style={{ fontSize: '0.75rem', color: '#6b7280', marginTop: '0.1rem' }}>Super Admin</div>
            </div>
          </div>

          {/* Menu */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', flex: 1 }}>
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
                  {tab.count !== undefined && (
                    <span style={{
                      fontSize: '0.75rem',
                      background: active ? '#f3f4f6' : '#2d2d2d',
                      color: '#1a1a1a',
                      padding: '2px 8px',
                      borderRadius: '8px',
                      fontWeight: 700
                    }}>
                      {tab.count}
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
              marginTop: '0.25rem',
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
              <IconLogout size={20} color="#9ca3af" />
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
                {activeTab === 'parkings' && 'Parkings'}
                {activeTab === 'admins' && 'Administrateurs'}
                {activeTab === 'stats' && 'Dashboard'}
                {activeTab === 'settings' && 'Paramètres'}
              </h1>
              <p style={{ fontSize: '0.875rem', color: '#6b7280', margin: '0.25rem 0 0 0' }}>
                {activeTab === 'parkings' && 'Gestion et Liste des Parkings'}
                {activeTab === 'admins' && 'Gestion des Admins de Parking'}
                {activeTab === 'stats' && 'Vue d\'ensemble du système'}
                {activeTab === 'settings' && 'Paramètres du système'}
              </p>
            </div>
          </header>

          {/* Contenu */}
          {activeTab === 'parkings' && <ParkingsTab />}
          {activeTab === 'admins' && <AdminsTab />}
          {activeTab === 'stats' && <StatsTab parkings={data.parkings} admins={data.admins} mounted={mounted} />}
          {activeTab === 'settings' && <SettingsTab />}
        </div>
      </div>
    </main>
  );
}

const VILLES_MAROC = [
  'Agadir', 'Al Hoceima', 'Azrou', 'Beni Mellal', 'Berkane', 'Casablanca',
  'Chefchaouen', 'Dakhla', 'El Jadida', 'Essaouira', 'Fes', 'Ifrane',
  'Kénitra', 'Khemisset', 'Khouribga', 'Laayoune', 'Marrakech', 'Meknes',
  'Mohammedia', 'Nador', 'Oujda', 'Ouarzazate', 'Rabat', 'Safi',
  'Sale', 'Settat', 'Tanger', 'Taroudant', 'Taza', 'Tetouan', 'Tiznit'
];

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

function ParkingsTab() {
  const [parkings, setParkings] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [localToast, setLocalToast] = useState(null);
  const [credentialsModal, setCredentialsModal] = useState(null);
  const [search, setSearch] = useState('');
  const [villeFilter, setVilleFilter] = useState('');
  const [form, setForm] = useState({ nom: '', adresse: '', ville: '', capacite: '', nbEtages: '', nbEntrees: '', adminId: '', images: [] });
  const [existingImages, setExistingImages] = useState([]);

  const loadParkings = async () => {
    try {
      const res = await api.get('/parkings');
      setParkings(Array.isArray(res.data) ? res.data : []);
    } catch {
      setParkings([]);
    }
  };

  const loadAdmins = async () => {
    try {
      const res = await api.get('/super-admin/admin-parkings');
      setAdmins(Array.isArray(res.data) ? res.data : []);
    } catch {
      setAdmins([]);
    }
  };

  const loadParkingImages = async (parkingId) => {
    try {
      const res = await api.get(`/images/parking/${parkingId}`);
      setExistingImages(Array.isArray(res.data) ? res.data : []);
    } catch {
      setExistingImages([]);
    }
  };

  const deleteImage = async (imageId) => {
    if (!confirm('Supprimer cette image ?')) return;
    try {
      await api.delete(`/images/${imageId}`);
      setExistingImages(existingImages.filter(img => img.id !== imageId));
      toast.success('Image supprimée');
    } catch (err) {
      toast.error('Erreur lors de la suppression de l\'image');
    }
  };

  useEffect(() => { loadParkings(); loadAdmins(); }, []);

  const saveParking = async (e) => {
    e.preventDefault();
    const payload = {
      nom: form.nom,
      adresse: form.adresse,
      localisationParking: form.ville,
      capaciteTotale: parseInt(form.capacite),
      nbEtages: parseInt(form.nbEtages),
      nbEntrees: parseInt(form.nbEntrees),
      adminParkingId: form.adminId ? parseInt(form.adminId) : null,
    };
    try {
      let parkingId;
      if (editingId) {
        await api.put(`/parkings/${editingId}`, payload);
        parkingId = editingId;
        toast.success('Parking modifié avec succès');
      } else {
        const res = await api.post('/parkings', payload);
        parkingId = res.data.id;
        toast.success('Parking créé avec succès');
      }
      // Upload des images si présentes
      if (form.images.length > 0) {
        for (const image of form.images) {
          const formData = new FormData();
          formData.append('file', image);
          formData.append('parkingId', parkingId);
          await api.post('/images', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
          });
        }
        toast.success(`${form.images.length} image(s) uploadée(s)`);
      }

      setShowForm(false);
      setEditingId(null);
      setForm({ nom: '', adresse: '', ville: '', capacite: '', nbEtages: '', nbEntrees: '', adminId: '', images: [] });
      setExistingImages([]);
      loadParkings();
    } catch (err) {
      toast.error(err.response?.data?.message || `Erreur lors de la ${editingId ? 'modification' : 'création'}`);
    }
  };

  const deleteParking = async (id) => {
    if (!confirm('Supprimer ce parking ?')) return;
    try {
      await api.delete(`/parkings/${id}`);
      toast.success('Parking supprimé');
      loadParkings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const startEdit = (p) => {
    setEditingId(p.id);
    setForm({
      nom: p.nom || '',
      adresse: p.adresse || '',
      ville: p.localisationParking || '',
      capacite: p.capaciteTotale ? String(p.capaciteTotale) : '',
      nbEtages: p.nbEtages ? String(p.nbEtages) : '',
      nbEntrees: p.nbEntrees ? String(p.nbEntrees) : '',
      adminId: p.adminParkingId ? String(p.adminParkingId) : '',
      images: [],
    });
    loadParkingImages(p.id);
    setShowForm(true);
  };

  const filteredParkings = parkings.filter(p => {
    const matchesSearch = !search || p.nom.toLowerCase().includes(search.toLowerCase()) || p.adresse.toLowerCase().includes(search.toLowerCase());
    const matchesVille = !villeFilter || p.localisationParking === villeFilter;
    return matchesSearch && matchesVille;
  });

  return (
    <div>
      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}>
              <IconSearch size={18} color="#9ca3af" />
            </span>
            <input
              placeholder="Rechercher un parking..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '280px',
                padding: '0.625rem 0.875rem 0.625rem 2.5rem',
                background: '#ffffff',
                border: '1px solid #e5e5e0',
                borderRadius: '12px',
                color: '#1a1a1a',
                fontFamily: 'inherit',
                fontSize: '0.875rem',
                outline: 'none',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
              }}
            />
          </div>
          <select
            value={villeFilter}
            onChange={e => setVilleFilter(e.target.value)}
            style={{
              padding: '0.625rem 0.875rem',
              background: '#ffffff',
              border: '1px solid #e5e5e0',
              borderRadius: '12px',
              color: '#1a1a1a',
              fontFamily: 'inherit',
              fontSize: '0.875rem',
              outline: 'none',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              cursor: 'pointer'
            }}
          >
            <option value="">Toutes les villes</option>
            {VILLES_MAROC.map(v => (
              <option key={v} value={v}>{v}</option>
            ))}
          </select>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          style={{
            padding: '0.625rem 1.25rem',
            background: '#1a1a1a',
            color: '#ffffff',
            border: 'none',
            borderRadius: '12px',
            fontFamily: 'inherit',
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}
        >
          + Nouveau Parking
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1a1a1a', marginBottom: '1.25rem', marginTop: 0 }}>
            {editingId ? 'Modifier le parking' : 'Créer un parking'}
          </h3>
          <form onSubmit={saveParking}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <input placeholder="Nom du parking" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required
                style={{ padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none' }} />
              <input placeholder="Capacité totale" type="number" value={form.capacite} onChange={e => setForm({ ...form, capacite: e.target.value })} required
                style={{ padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none' }} />
            </div>
            <input placeholder="Adresse complète" value={form.adresse} onChange={e => setForm({ ...form, adresse: e.target.value })} required
              style={{ width: '100%', padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none', marginBottom: '1rem' }} />
            <select value={form.ville} onChange={e => setForm({ ...form, ville: e.target.value })} required
              style={{ width: '100%', padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none', marginBottom: '1rem', cursor: 'pointer' }}>
              <option value="">Sélectionner une ville</option>
              {VILLES_MAROC.map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <input placeholder="Nombre d'étages" type="number" min="1" value={form.nbEtages} onChange={e => setForm({ ...form, nbEtages: e.target.value })} required
                style={{ padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none' }} />
              <input placeholder="Nombre d'entrées" type="number" min="1" value={form.nbEntrees} onChange={e => setForm({ ...form, nbEntrees: e.target.value })} required
                style={{ padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none' }} />
            </div>
            <select value={form.adminId} onChange={e => setForm({ ...form, adminId: e.target.value })} required
              style={{ width: '100%', padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none', marginBottom: '1rem', cursor: 'pointer' }}>
              <option value="">Sélectionner un admin de parking</option>
              {admins.map(a => (
                <option key={a.id} value={a.id}>{a.prenom} {a.nom} ({a.email})</option>
              ))}
            </select>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '0.5rem' }}>Images du parking (plusieurs)</label>
              <input type="file" accept="image/*" multiple onChange={e => setForm({ ...form, images: Array.from(e.target.files) })}
                style={{ width: '100%', padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none' }} />
              {form.images.length > 0 && (
                <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#6b7280' }}>
                  {form.images.length} nouvelle(s) image(s) sélectionnée(s)
                </div>
              )}
              {existingImages.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.875rem', fontWeight: 600, color: '#374151', marginBottom: '0.5rem' }}>Images existantes ({existingImages.length})</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.5rem' }}>
                    {existingImages.map(img => (
                      <div key={img.id} style={{ position: 'relative', borderRadius: '10px', overflow: 'hidden', border: '1px solid #e5e5e0' }}>
                        <img
                          src={img.data ? `data:image/jpeg;base64,${img.data}` : (img.url ? (img.url.startsWith('http') ? img.url : `http://localhost:8080${img.url}`) : (img.path ? (img.path.startsWith('http') ? img.path : `http://localhost:8080${img.path}`) : `http://localhost:8080/api/images/${img.id}`))}
                          alt={`Image ${img.id}`}
                          style={{ width: '100%', height: '100px', objectFit: 'cover' }}
                          onError={(e) => {
                            e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23f3f4f6" width="100" height="100"/><text fill="%239ca3af" font-size="12" x="50%" y="50%" text-anchor="middle">Image</text></svg>';
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => deleteImage(img.id)}
                          style={{
                            position: 'absolute', top: '4px', right: '4px',
                            width: '24px', height: '24px', background: 'rgba(239, 68, 68, 0.9)',
                            color: '#fff', border: 'none', borderRadius: '50%',
                            cursor: 'pointer', fontSize: '0.8rem', fontWeight: 'bold',
                            display: 'flex', alignItems: 'center', justifyContent: 'center'
                          }}
                        >
                          ✕
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => { setShowForm(false); setEditingId(null); setForm({ nom: '', adresse: '', ville: '', capacite: '', nbEtages: '', nbEntrees: '', adminId: '', images: [] }); setExistingImages([]); }}
                style={{ padding: '0.5rem 1rem', background: 'none', border: '1px solid #e5e5e0', borderRadius: '10px', fontFamily: 'inherit', fontSize: '0.875rem', color: '#6b7280', cursor: 'pointer', fontWeight: 500 }}>Annuler</button>
              <button type="submit"
                style={{ padding: '0.5rem 1.25rem', background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: '10px', fontFamily: 'inherit', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
                {editingId ? 'Enregistrer' : 'Créer'}
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Table */}
      <Card style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #f0f0eb' }}>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Nom du Parking</th>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Adresse</th>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Ville</th>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Admin</th>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Capacité</th>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Statut</th>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', width: '80px' }}></th>
            </tr>
          </thead>
          <tbody>
            {filteredParkings.map(p => (
              <tr key={p.id} style={{ borderBottom: '1px solid #f0f0eb', transition: 'background 0.15s' }}>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', fontWeight: 600, color: '#1a1a1a' }}>{p.nom}</td>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: '#6b7280' }}>{p.adresse}</td>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: '#6b7280' }}>{p.localisationParking}</td>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: '#6b7280' }}>{p.adminParkingNom || 'Non assigné'}</td>
                <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: '#6b7280' }}>{p.capaciteTotale} places</td>
                <td style={{ padding: '1rem 1.25rem' }}>
                  <StatusBadge status="actif" />
                </td>
                <td style={{ padding: '1rem 1.25rem', textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                    <button onClick={() => startEdit(p)} style={{
                      width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: '#f3f4f6', border: 'none', borderRadius: '8px', color: '#4b5563', fontSize: '0.875rem',
                      cursor: 'pointer', transition: 'all 0.15s'
                    }}>✎</button>
                    <button onClick={() => deleteParking(p.id)} style={{
                      width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                      background: '#fef2f2', border: 'none', borderRadius: '8px', color: '#dc2626', fontSize: '0.875rem',
                      cursor: 'pointer', transition: 'all 0.15s'
                    }}>✕</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {filteredParkings.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af', fontSize: '0.875rem' }}>
            Aucun parking trouvé
          </div>
        )}
      </Card>
    </div>
  );
}

function AdminsTab() {
  const [admins, setAdmins] = useState([]);
  const [parkings, setParkings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState(null);
  const [localToast, setLocalToast] = useState(null);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 8;
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', cin: '', numDeTelephone: '' });
  // Modal identifiants
  const [credentialsModal, setCredentialsModal] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadAdmins = async () => {
    try {
      const res = await api.get('/super-admin/admin-parkings');
      setAdmins(Array.isArray(res.data) ? res.data : []);
    } catch {
      setAdmins([]);
    }
  };

  const loadParkings = async () => {
    try {
      const res = await api.get('/parkings');
      setParkings(Array.isArray(res.data) ? res.data : []);
    } catch {
      setParkings([]);
    }
  };

  useEffect(() => { loadAdmins(); loadParkings(); }, []);


  const showToast = (message, type = 'success') => {
    setLocalToast({ message, type });
    setTimeout(() => setLocalToast(null), 5000);
  };

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAdminId) {
        await api.put(`/super-admin/admin-parkings/${editingAdminId}`, form);
        showToast('Admin mis à jour avec succès', 'success');
      } else {
        const phone = form.numDeTelephone && form.numDeTelephone.replace(/\D/g, '').length === 10
          ? form.numDeTelephone.replace(/\D/g, '')
          : '0' + Math.floor(Math.random() * 9000000000 + 1000000000).toString();
        const res = await api.post('/super-admin/admin-parkings', {
          nom: form.nom,
          prenom: form.prenom,
          email: form.email,
          cin: form.cin,
          numDeTelephone: phone,
        });

        // Logique : Si l'email semble réel (ex: gmail, outlook, etc.), on cache le mot de passe
        const realDomains = ['gmail.com', 'outlook.com', 'yahoo.com', 'yahoo.fr', 'hotmail.com', 'icloud.com'];
        const domain = form.email.split('@')[1];
        const isRealEmail = realDomains.includes(domain?.toLowerCase());

        const passwordDisplay = isRealEmail 
          ? "Identifiants envoyés par email ✉️" 
          : `Mot de passe : ${res.data.motDePasseGenere}`;
        
        showToast(`Admin créé avec succès ! ${passwordDisplay}`, 'success');

        setShowForm(false);
        loadAdmins();
      }
      setShowForm(false);
      setEditingAdminId(null);
      setForm({ nom: '', prenom: '', email: '', cin: '', numDeTelephone: '' });
      loadAdmins();
    } catch (err) {
      showToast(err.response?.data?.message || 'Erreur lors de la sauvegarde', 'error');
    }
  };

  const copyCredentials = () => {
    if (!credentialsModal) return;
    navigator.clipboard.writeText(`Email : ${credentialsModal.email}\nMot de passe : ${credentialsModal.password}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const deleteAdmin = async (id) => {
    if (!confirm('Supprimer cet admin ?')) return;
    try {
      await api.delete(`/super-admin/admin-parkings/${id}`);
      showToast('Admin supprimé avec succès', 'success');
      loadAdmins();
      loadParkings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const startEditAdmin = (admin) => {
    setEditingAdminId(admin.id);
    setForm({
      nom: admin.nom || '',
      prenom: admin.prenom || '',
      email: admin.email || '',
      cin: admin.cin || '',
      numDeTelephone: admin.numDeTelephone || '',
    });
    setShowForm(true);
  };

  const filteredAdmins = admins.filter(a => {
    const matchesSearch = !search || `${a.prenom} ${a.nom} ${a.email}`.toLowerCase().includes(search.toLowerCase());
    const matchesStatus = !statusFilter || (statusFilter === 'actif' && a.active) || (statusFilter === 'inactif' && !a.active);
    return matchesSearch && matchesStatus;
  });

  const totalPages = Math.ceil(filteredAdmins.length / itemsPerPage) || 1;
  const paginatedAdmins = filteredAdmins.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);

  return (
    <div style={{ position: 'relative' }}>
      {/* ─── Toast Notification (Style demandé) ──────────────── */}
      {localToast && (
        <div style={{
          position: 'fixed', top: '24px', right: '24px', zIndex: 9999,
          background: '#fff', padding: '12px 20px', borderRadius: '16px',
          boxShadow: '0 10px 25px rgba(0,0,0,0.1)', border: '1px solid #f0f0f0',
          display: 'flex', alignItems: 'center', gap: '12px',
          animation: 'slideInRight 0.3s ease forwards'
        }}>
          <div style={{
            width: '24px', height: '24px', background: localToast.type === 'error' ? '#ef4444' : '#10b981', borderRadius: '50%',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: '14px'
          }}>{localToast.type === 'error' ? '✕' : '✓'}</div>
          <div style={{ color: '#1f2937', fontWeight: 600, fontSize: '0.95rem' }}>{localToast.message}</div>
          <button onClick={() => setLocalToast(null)} style={{ background: 'none', border: 'none', color: '#9ca3af', cursor: 'pointer', padding: '4px' }}>✕</button>
        </div>
      )}

      {/* ─── Modal Identifiants (Optionnel, plus discret) ──────────────── */}
      {credentialsModal && (
        <div style={{
          position: 'fixed', inset: 0, zIndex: 1000,
          background: 'rgba(0,0,0,0.55)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center'
        }}>
          <div style={{
            background: '#fff', borderRadius: '20px', padding: '2.5rem',
            width: '100%', maxWidth: '480px', boxShadow: '0 25px 60px rgba(0,0,0,0.2)',
            animation: 'fadeIn 0.2s ease'
          }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.5rem' }}>
              <div style={{
                width: '48px', height: '48px', borderRadius: '14px',
                background: 'linear-gradient(135deg, #10b981, #059669)',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                fontSize: '1.5rem'
              }}>✓</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '1.1rem', color: '#1a1a1a' }}>Admin créé avec succès</div>
                <div style={{ fontSize: '0.85rem', color: '#6b7280' }}>{credentialsModal.nom}</div>
              </div>
            </div>

            <div style={{ background: '#f9f9f7', borderRadius: '14px', padding: '1.25rem', marginBottom: '1.5rem', border: '1px solid #e5e5e0' }}>
              <div style={{ fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '1rem' }}>
                Identifiants de connexion
              </div>
              <div style={{ marginBottom: '0.875rem' }}>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Email</div>
                <div style={{ fontWeight: 600, color: '#1a1a1a', fontSize: '0.95rem', wordBreak: 'break-all' }}>{credentialsModal.email}</div>
              </div>
              <div>
                <div style={{ fontSize: '0.75rem', color: '#9ca3af', marginBottom: '0.25rem' }}>Mot de passe</div>
                <div style={{
                  fontFamily: 'monospace', fontWeight: 700, color: '#1a1a1a', fontSize: '1.1rem',
                  background: '#fff', border: '2px solid #e5e5e0', borderRadius: '10px',
                  padding: '0.625rem 1rem', letterSpacing: '0.1em'
                }}>{credentialsModal.password}</div>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '0.75rem' }}>
              <button onClick={copyCredentials} style={{
                flex: 1, padding: '0.75rem', background: copied ? '#059669' : '#1a1a1a',
                color: '#fff', border: 'none', borderRadius: '12px',
                fontFamily: 'inherit', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer',
                transition: 'background 0.2s'
              }}>
                {copied ? '✓ Copié !' : '📋 Copier les identifiants'}
              </button>
              <button onClick={() => { setCredentialsModal(null); setCopied(false); }} style={{
                padding: '0.75rem 1.25rem', background: 'none',
                border: '1px solid #e5e5e0', borderRadius: '12px',
                fontFamily: 'inherit', fontSize: '0.875rem', color: '#6b7280', cursor: 'pointer', fontWeight: 500
              }}>Fermer</button>
            </div>
            <p style={{ fontSize: '0.75rem', color: '#9ca3af', textAlign: 'center', marginTop: '1rem', marginBottom: 0 }}>
              ⚠️ Notez bien ce mot de passe — il ne sera plus affiché après fermeture.
            </p>
          </div>
        </div>
      )}
      {/* Toolbar */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <span style={{ position: 'absolute', left: '0.875rem', top: '50%', transform: 'translateY(-50%)', color: '#9ca3af' }}>
              <IconSearch size={18} color="#9ca3af" />
            </span>
            <input
              placeholder="Rechercher..."
              value={search}
              onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
              style={{
                width: '280px',
                padding: '0.625rem 0.875rem 0.625rem 2.5rem',
                background: '#ffffff',
                border: '1px solid #e5e5e0',
                borderRadius: '12px',
                color: '#1a1a1a',
                fontFamily: 'inherit',
                fontSize: '0.875rem',
                outline: 'none',
                boxShadow: '0 1px 3px rgba(0,0,0,0.04)'
              }}
            />
          </div>
          <select
            value={statusFilter}
            onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
            style={{
              padding: '0.625rem 0.875rem',
              background: '#ffffff',
              border: '1px solid #e5e5e0',
              borderRadius: '12px',
              color: '#1a1a1a',
              fontFamily: 'inherit',
              fontSize: '0.875rem',
              outline: 'none',
              boxShadow: '0 1px 3px rgba(0,0,0,0.04)',
              cursor: 'pointer'
            }}
          >
            <option value="">Tous les statuts</option>
            <option value="actif">Actif</option>
            <option value="inactif">Inactif</option>
          </select>
        </div>
        <button
          onClick={() => { setEditingAdminId(null); setForm({ nom: '', prenom: '', email: '', cin: '', numDeTelephone: '', motDePasse: '' }); setShowForm(!showForm); }}
          style={{
            padding: '0.625rem 1.25rem',
            background: '#1a1a1a',
            color: '#ffffff',
            border: 'none',
            borderRadius: '12px',
            fontFamily: 'inherit',
            fontSize: '0.875rem',
            fontWeight: 600,
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}
        >
          + Nouvel Admin
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <Card style={{ padding: '1.5rem', marginBottom: '1.5rem' }}>
          <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#1a1a1a', marginBottom: '1.25rem', marginTop: 0 }}>
            {editingAdminId ? 'Modifier un admin' : 'Créer un admin'}
          </h3>
          <form onSubmit={handleAdminSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <input placeholder="Nom" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required
                style={{ padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none' }} />
              <input placeholder="Prénom" value={form.prenom} onChange={e => setForm({ ...form, prenom: e.target.value })} required
                style={{ padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none' }} />
              <input placeholder="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required
                style={{ padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none' }} />
              <input placeholder="Téléphone" value={form.numDeTelephone} onChange={e => setForm({ ...form, numDeTelephone: e.target.value })} required
                style={{ padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none' }} />
              <input placeholder="CIN" value={form.cin} onChange={e => setForm({ ...form, cin: e.target.value })} required
                style={{ padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none' }} />
              {editingAdminId && (
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input placeholder="Nouveau mot de passe (vide = inchangé)" type="text" value={form.motDePasse} onChange={e => setForm({ ...form, motDePasse: e.target.value })}
                    style={{ padding: '0.625rem 0.875rem', background: '#f9f9f7', border: '1px solid #e5e5e0', borderRadius: '10px', color: '#1a1a1a', fontFamily: 'inherit', fontSize: '0.875rem', outline: 'none', flex: 1 }} />
                  <button type="button" onClick={() => { const pwd = generatePassword(); setForm({ ...form, motDePasse: pwd }); toast.success(`Mot de passe généré : ${pwd}`); }}
                    style={{ padding: '0.625rem 0.875rem', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: '10px', fontFamily: 'inherit', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>Régénérer</button>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => { setShowForm(false); setEditingAdminId(null); setForm({ nom: '', prenom: '', email: '', cin: '', numDeTelephone: '', motDePasse: '' }); }}
                style={{ padding: '0.5rem 1rem', background: 'none', border: '1px solid #e5e5e0', borderRadius: '10px', fontFamily: 'inherit', fontSize: '0.875rem', color: '#6b7280', cursor: 'pointer', fontWeight: 500 }}>Annuler</button>
              <button type="submit"
                style={{ padding: '0.5rem 1.25rem', background: '#1a1a1a', color: '#fff', border: 'none', borderRadius: '10px', fontFamily: 'inherit', fontSize: '0.875rem', fontWeight: 600, cursor: 'pointer' }}>
                {editingAdminId ? 'Enregistrer' : 'Créer'}
              </button>
            </div>
          </form>
        </Card>
      )}

      {/* Table */}
      <Card style={{ overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #f0f0eb' }}>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Nom</th>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Email</th>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Téléphone</th>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Parking(s)</th>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'left', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Statut</th>
              <th style={{ padding: '1rem 1.25rem', textAlign: 'center', fontSize: '0.75rem', fontWeight: 600, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.05em', width: '80px' }}></th>
            </tr>
          </thead>
          <tbody>
            {paginatedAdmins.map(a => {
              const assignedParkings = parkings.filter(p => p.adminParkingId === a.id).map(p => p.nom).join(', ');
              return (
                <tr key={a.id} style={{ borderBottom: '1px solid #f0f0eb' }}>
                  <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', fontWeight: 600, color: '#1a1a1a' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                      <div style={{
                        width: '36px', height: '36px', borderRadius: '999px',
                        background: `linear-gradient(135deg, hsl(${a.id * 50 % 360}, 70%, 60%), hsl(${a.id * 50 % 360 + 40}, 70%, 50%))`,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        color: '#fff', fontWeight: 600, fontSize: '0.875rem'
                      }}>
                        {a.prenom?.charAt(0)}{a.nom?.charAt(0)}
                      </div>
                      <span>{a.prenom} {a.nom}</span>
                    </div>
                  </td>
                  <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: '#6b7280' }}>{a.email}</td>
                  <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: '#6b7280' }}>{a.numDeTelephone || '-'}</td>
                  <td style={{ padding: '1rem 1.25rem', fontSize: '0.875rem', color: '#6b7280' }}>{assignedParkings || '-'}</td>
                  <td style={{ padding: '1rem 1.25rem' }}>
                    <StatusBadge status={a.active ? 'actif' : 'inactif'} />
                  </td>
                  <td style={{ padding: '1rem 1.25rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                      <button onClick={() => startEditAdmin(a)} style={{
                        width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: '#f3f4f6', border: 'none', borderRadius: '8px', color: '#4b5563', fontSize: '0.875rem',
                        cursor: 'pointer'
                      }}>✎</button>
                      <button onClick={() => deleteAdmin(a.id)} style={{
                        width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center',
                        background: '#fef2f2', border: 'none', borderRadius: '8px', color: '#dc2626', fontSize: '0.875rem',
                        cursor: 'pointer'
                      }}>✕</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {paginatedAdmins.length === 0 && (
          <div style={{ padding: '3rem', textAlign: 'center', color: '#9ca3af', fontSize: '0.875rem' }}>
            Aucun administrateur trouvé
          </div>
        )}
      </Card>

      {/* Pagination */}
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.25rem', marginTop: '1.5rem' }}>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
          <button key={page} onClick={() => setCurrentPage(page)}
            style={{
              width: '36px',
              height: '36px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '10px',
              border: 'none',
              fontFamily: 'inherit',
              fontSize: '0.875rem',
              fontWeight: 600,
              cursor: 'pointer',
              background: currentPage === page ? '#1a1a1a' : '#ffffff',
              color: currentPage === page ? '#ffffff' : '#6b7280',
              boxShadow: currentPage === page ? '0 1px 3px rgba(0,0,0,0.1)' : '0 1px 3px rgba(0,0,0,0.04)',
              transition: 'all 0.15s'
            }}>
            {page}
          </button>
        ))}
      </div>
    </div>
  );
}

function StatsTab({ parkings, admins, mounted }) {
  if (!mounted) return null;

  const totalCapacity = parkings.reduce((sum, p) => sum + (p.capaciteTotale || 0), 0);
  const activeAdmins = admins.filter(a => a.active).length;

  // City Distribution
  const cityMap = parkings.reduce((acc, p) => {
    const city = p.localisationParking || 'Inconnu';
    acc[city] = (acc[city] || 0) + (p.capaciteTotale || 0);
    return acc;
  }, {});
  const cityData = Object.entries(cityMap).map(([name, value]) => ({ name, value }));

  // Top 5 Parkings
  const topParkings = [...parkings]
    .sort((a, b) => (b.capaciteTotale || 0) - (a.capaciteTotale || 0))
    .slice(0, 5)
    .map(p => ({ name: p.nom, capacity: p.capaciteTotale }));

  const COLORS = ['#6366f1', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981', '#06b6d4'];

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: '1.5rem' }}>

      {/* KPI Row */}
      <div style={{ gridColumn: 'span 12', display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '1.5rem' }}>
        <Card style={{ padding: '1.5rem', background: 'linear-gradient(135deg, #1a1a1a 0%, #374151 100%)', color: '#fff' }}>
          <div style={{ fontSize: '0.875rem', opacity: 0.8, fontWeight: 600 }}>Total Parkings</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 900, marginTop: '0.5rem' }}>{parkings.length}</div>
        </Card>
        <Card style={{ padding: '1.5rem' }}>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: 600 }}>Capacité Globale</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#6366f1', marginTop: '0.5rem' }}>{totalCapacity}</div>
        </Card>
        <Card style={{ padding: '1.5rem' }}>
          <div style={{ fontSize: '0.875rem', color: '#6b7280', fontWeight: 600 }}>Administrateurs Actifs</div>
          <div style={{ fontSize: '2.5rem', fontWeight: 900, color: '#10b981', marginTop: '0.5rem' }}>{activeAdmins}</div>
        </Card>
      </div>

      {/* Chart: City Distribution */}
      <Card style={{ gridColumn: 'span 4', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.5rem', color: '#111827' }}>Répartition par Ville</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <PieChart>
              <Pie data={cityData} innerRadius={60} outerRadius={80} paddingAngle={5} dataKey="value">
                {cityData.map((_, index) => <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />)}
              </Pie>
              <Tooltip contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Legend verticalAlign="bottom" height={36} />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </Card>

      {/* Chart: Top Parkings */}
      <Card style={{ gridColumn: 'span 8', padding: '1.5rem' }}>
        <h3 style={{ fontSize: '1.1rem', fontWeight: 800, marginBottom: '1.5rem', color: '#111827' }}>Top 5 Parkings (Capacité)</h3>
        <div style={{ width: '100%', height: 300 }}>
          <ResponsiveContainer>
            <BarChart data={topParkings}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
              <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#9ca3af', fontSize: 12 }} />
              <Tooltip cursor={{ fill: '#f9fafb' }} contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }} />
              <Bar dataKey="capacity" fill="#1a1a1a" radius={[6, 6, 0, 0]} barSize={40} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Card>

    </div>
  );
}

function SettingsTab() {
  const guideSections = [
    {
      title: '🏗️ Gestion des Parkings',
      tips: [
        'Ajoutez de nouveaux parkings via l\'onglet "Parkings".',
        'Définissez la capacité totale pour permettre au système de calculer les disponibilités.',
        'Importez des plans d\'étage (Images) pour permettre la visualisation aux conducteurs.'
      ]
    },
    {
      title: '👥 Administration & Sécurité',
      tips: [
        'Créez des comptes "Admin Parking" pour déléguer la gestion quotidienne.',
        'Un administrateur peut gérer plusieurs parkings simultanément.',
        'En cas d\'oubli, vous pouvez réinitialiser les mots de passe des admins.'
      ]
    },
    {
      title: '🛰️ Synchronisation IoT',
      tips: [
        'Le système se connecte aux capteurs Raspberry Pi via une API REST.',
        'Vérifiez le statut des capteurs dans l\'onglet Statistiques.',
        'L\'intervalle de rafraîchissement recommandé est de 5 secondes.'
      ]
    },
    {
      title: '🛠️ Maintenance Système',
      tips: [
        'Les sauvegardes de la base de données sont effectuées quotidiennement.',
        'Consultez les statistiques globales pour identifier les parkings saturés.',
        'Le mode maintenance (en développement) permettra de geler les réservations.'
      ]
    }
  ];

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      <Card style={{ padding: '2rem', background: 'linear-gradient(135deg, #1a1a1a 0%, #374151 100%)', color: '#fff' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 800, marginBottom: '0.5rem' }}>Centre d'Aide Super Admin</h2>
        <p style={{ fontSize: '0.9rem', opacity: 0.8 }}>Bienvenue dans votre guide de configuration. Cette section vous aide à comprendre et à exploiter pleinement la plateforme.</p>
      </Card>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '1.5rem' }}>
        {guideSections.map((section, idx) => (
          <Card key={idx} style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', fontWeight: 800, color: '#111827', marginBottom: '1rem' }}>
              {section.title}
            </h3>
            <ul style={{ paddingLeft: '1.25rem', margin: 0, display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {section.tips.map((tip, i) => (
                <li key={i} style={{ fontSize: '0.875rem', color: '#4b5563', lineHeight: 1.5 }}>
                  {tip}
                </li>
              ))}
            </ul>
          </Card>
        ))}
      </div>

      <Card style={{ padding: '1.5rem', background: '#f8fafc', border: '1px dashed #e2e8f0', textAlign: 'center' }}>
        <div style={{ fontSize: '0.875rem', color: '#64748b', fontWeight: 500 }}>
          💡 <strong style={{ color: '#1a1a1a' }}>Note importante :</strong> Les paramètres techniques avancés sont configurés directement dans le fichier <code>application.properties</code> du backend Spring Boot.
        </div>
      </Card>
    </div>
  );
}

/* ─── Spinner animation (injected once) ─────────────── */
function GlobalStyles() {
  return (
    <style>{`
      @keyframes spin { to { transform: rotate(360deg); } }
      @keyframes slideInRight {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
      }
    `}</style>
  );
}