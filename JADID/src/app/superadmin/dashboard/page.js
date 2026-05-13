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
function IconUsers({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" /><circle cx="9" cy="7" r="4" /><path d="M23 21v-2a4 4 0 0 0-3-3.87" /><path d="M16 3.13a4 4 0 0 1 0 7.75" />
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
function IconSettings({ size = 20 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <circle cx="12" cy="12" r="3" /><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1 0 2.83 2 2 0 0 1-2.83 0l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-2 2 2 2 0 0 1-2-2v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83 0 2 2 0 0 1 0-2.83l.06-.06a1.65 1.65 0 0 0 .33-1.82 1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1-2-2 2 2 0 0 1 2-2h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 0-2.83 2 2 0 0 1 2.83 0l.06.06a1.65 1.65 0 0 0 1.82.33H9a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 2-2 2 2 0 0 1 2 2v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 0 2 2 0 0 1 0 2.83l-.06.06a1.65 1.65 0 0 0-.33 1.82V9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 2 2 2 2 0 0 1-2 2h-.09a1.65 1.65 0 0 0-1.51 1z" />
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

export default function SuperAdminDashboard() {
  const { user, logout } = useAuth();
  const [activeTab, setActiveTab] = useState('parkings');

  // Role guard: only SUPER_ADMIN allowed
  useEffect(() => {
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
    { key: 'parkings', label: 'Parkings', icon: IconParking },
    { key: 'admins', label: 'Admins', icon: IconUsers },
    { key: 'stats', label: 'Statistiques', icon: IconChart },
    { key: 'settings', label: 'Parametres', icon: IconSettings },
  ];

  return (
    <main style={{ minHeight: '100vh', color: '#1e293b', position: 'relative', fontFamily: 'system-ui, -apple-system, Segoe UI, Roboto, Helvetica, Arial, sans-serif', background: '#ffffff' }}>

      <GlobalStyles />

      <div style={{ display: 'flex', minHeight: '100vh' }}>
        <aside style={{ width: '260px', flexShrink: 0, background: '#000000', borderRight: '1px solid #333333', padding: '1.25rem 1rem', position: 'sticky', top: 0, height: '100vh' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', padding: '0.6rem 0.75rem', marginBottom: '1.25rem', background: 'linear-gradient(135deg, #3b82f6 0%, #8b5cf6 100%)', borderRadius: '12px', padding: '0.75rem 1rem' }}>
            <Image src="/images/logo.png" alt="Smart Parking" width={36} height={32} priority style={{ filter: 'brightness(0) invert(1)' }} />
            <div>
              <div style={{ fontWeight: 800, fontSize: '0.98rem', color: '#ffffff', lineHeight: 1.1 }}>Smart Parking</div>
              <div style={{ fontSize: '0.72rem', color: 'rgba(255,255,255,0.8)', marginTop: '0.15rem' }}>Super Admin</div>
            </div>
          </div>

          <div style={{ fontSize: '0.7rem', fontWeight: 700, color: '#94a3b8', textTransform: 'uppercase', letterSpacing: '0.08em', padding: '0 0.75rem', marginBottom: '0.6rem' }}>Menu</div>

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
                    border: '1px solid ' + (active ? '#3b82f6' : 'transparent'),
                    background: active ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)' : '#1a1a1a',
                    color: active ? '#ffffff' : '#e5e5e5',
                    fontSize: '0.85rem',
                    fontWeight: 650,
                    cursor: 'pointer',
                    textAlign: 'left',
                    transition: 'all 0.2s ease',
                    boxShadow: active ? '0 4px 12px rgba(59, 130, 246, 0.3)' : '0 1px 3px rgba(0,0,0,0.3)',
                  }}
                  onMouseEnter={(e) => {
                    if (!active) {
                      e.target.style.background = '#2a2a2a';
                      e.target.style.color = '#ffffff';
                    }
                  }}
                  onMouseLeave={(e) => {
                    if (!active) {
                      e.target.style.background = '#1a1a1a';
                      e.target.style.color = '#e5e5e5';
                    }
                  }}
                >
                  <span style={{ width: '34px', height: '34px', borderRadius: '10px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: active ? 'rgba(255,255,255,0.2)' : '#2a2a2a', color: active ? '#ffffff' : '#3b82f6', flexShrink: 0 }}>
                    <Icon size={18} />
                  </span>
                  <span style={{ flex: 1 }}>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid #333333' }}>
            <button onClick={logout} style={{ width: '100%', padding: '0.6rem 0.75rem', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', border: 'none', borderRadius: '10px', color: '#ffffff', fontSize: '0.85rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: '0 2px 8px rgba(239, 68, 68, 0.2)' }} onMouseEnter={(e) => { e.target.style.transform = 'translateY(-1px)'; e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)'; }} onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 2px 8px rgba(239, 68, 68, 0.2)'; }}>Deconnexion</button>
          </div>
        </aside>

        <div style={{ flex: 1, minWidth: 0, background: '#ffffff' }}>
          <header style={{ position: 'sticky', top: 0, zIndex: 50, padding: '0.9rem 1.5rem', background: '#ffffff', borderBottom: '1px solid #e2e8f0', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '1rem' }}>
            <div style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: '1.15rem', fontWeight: 900, color: '#1e293b', lineHeight: 1.1 }}>Dashboard</div>
              <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '0.15rem' }}>Espace super administrateur</div>
            </div>
          </header>

          <div style={{ maxWidth: '1200px', margin: '0 auto', padding: '1.5rem', paddingBottom: '3rem' }}>
            {activeTab === 'parkings' && <ParkingsTab />}
            {activeTab === 'admins' && <AdminsTab />}
            {activeTab === 'stats' && <StatsTab />}
            {activeTab === 'settings' && <SettingsTab />}
          </div>
        </div>
      </div>
    </main>
  );
}

const VILLES_MAROC = [
  'Agadir','Al Hoceima','Azrou','Beni Mellal','Berkane','Casablanca',
  'Chefchaouen','Dakhla','El Jadida','Essaouira','Fes','Ifrane',
  'Kénitra','Khemisset','Khouribga','Laayoune','Marrakech','Meknes',
  'Mohammedia','Nador','Oujda','Ouarzazate','Rabat','Safi',
  'Sale','Settat','Tanger','Taroudant','Taza','Tetouan','Tiznit'
];

function ParkingsTab() {
  const [parkings, setParkings] = useState([]);
  const [admins, setAdmins] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);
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
      toast.success('Image supprimee');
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
        toast.success('Parking modifie avec succes');
      } else {
        const res = await api.post('/parkings', payload);
        parkingId = res.data.id;
        toast.success('Parking cree avec succes');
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
      toast.error(err.response?.data?.message || `Erreur lors de la ${editingId ? 'modification' : 'creation'}`);
    }
  };

  const deleteParking = async (id) => {
    if (!confirm('Supprimer ce parking ?')) return;
    try {
      await api.delete(`/parkings/${id}`);
      toast.success('Parking supprime');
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

  return (
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <button onClick={() => setShowForm(!showForm)} style={{ padding: '0.55rem 1.2rem', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', color: '#fff', border: 'none', borderRadius: '8px', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: '0 2px 8px rgba(59, 130, 246, 0.2)' }} onMouseEnter={(e) => { e.target.style.transform = 'translateY(-1px)'; e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)'; }} onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.2)'; }}>
          + Nouveau Parking
        </button>
      </div>

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontSize: '0.85rem' }}>🔍</span>
          <input placeholder="Rechercher un parking..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.2rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.82rem', outline: 'none' }} />
        </div>
        <select value={villeFilter} onChange={e => setVilleFilter(e.target.value)}
          style={{ padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.82rem', outline: 'none', minWidth: '180px' }}>
          <option value="">Filtrer par ville</option>
          {VILLES_MAROC.map(v => (
            <option key={v} value={v}>{v}</option>
          ))}
        </select>
      </div>

      {showForm && (
        <div style={{ background: '#fff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid #e2e8f0', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b', marginBottom: '1rem' }}>{editingId ? 'Modifier le parking' : 'Creer un parking'}</h3>
          <form onSubmit={saveParking}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <input placeholder="Nom du parking" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required
                style={{ padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none' }} />
              <input placeholder="Capacite totale" type="number" value={form.capacite} onChange={e => setForm({ ...form, capacite: e.target.value })} required
                style={{ padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none' }} />
            </div>
            <input placeholder="Adresse complete" value={form.adresse} onChange={e => setForm({ ...form, adresse: e.target.value })} required
              style={{ width: '100%', padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none', marginBottom: '1rem' }} />
            <select value={form.ville} onChange={e => setForm({ ...form, ville: e.target.value })} required
              style={{ width: '100%', padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none', marginBottom: '1rem' }}>
              <option value="">Selectionner une ville</option>
              {VILLES_MAROC.map(v => (
                <option key={v} value={v}>{v}</option>
              ))}
            </select>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <input placeholder="Nombre d'etages" type="number" min="1" value={form.nbEtages} onChange={e => setForm({ ...form, nbEtages: e.target.value })} required
                style={{ padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none' }} />
              <input placeholder="Nombre d'entrees" type="number" min="1" value={form.nbEntrees} onChange={e => setForm({ ...form, nbEntrees: e.target.value })} required
                style={{ padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none' }} />
            </div>
            <select value={form.adminId} onChange={e => setForm({ ...form, adminId: e.target.value })} required
              style={{ width: '100%', padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none', marginBottom: '1rem' }}>
              <option value="">Selectionner un admin de parking</option>
              {admins.map(a => (
                <option key={a.id} value={a.id}>{a.prenom} {a.nom} ({a.email})</option>
              ))}
            </select>
            <div style={{ marginBottom: '1rem' }}>
              <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#1e293b', marginBottom: '0.5rem' }}>Images du parking (plusieurs)</label>
              <input type="file" accept="image/*" multiple onChange={e => setForm({ ...form, images: Array.from(e.target.files) })}
                style={{ width: '100%', padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none' }} />
              {form.images.length > 0 && (
                <div style={{ marginTop: '0.5rem', fontSize: '0.75rem', color: '#64748b' }}>
                  {form.images.length} nouvelle(s) image(s) sélectionnée(s)
                </div>
              )}
              {existingImages.length > 0 && (
                <div style={{ marginTop: '1rem' }}>
                  <label style={{ display: 'block', fontSize: '0.85rem', fontWeight: 600, color: '#1e293b', marginBottom: '0.5rem' }}>Images existantes ({existingImages.length})</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(100px, 1fr))', gap: '0.5rem' }}>
                    {existingImages.map(img => (
                      <div key={img.id} style={{ position: 'relative', borderRadius: '8px', overflow: 'hidden', border: '1px solid #e2e8f0' }}>
                        <img 
                          src={img.data ? `data:image/jpeg;base64,${img.data}` : (img.url ? (img.url.startsWith('http') ? img.url : `http://localhost:8081${img.url}`) : (img.path ? (img.path.startsWith('http') ? img.path : `http://localhost:8081${img.path}`) : `http://localhost:8081/api/images/${img.id}`))} 
                          alt={`Image ${img.id}`}
                          style={{ width: '100%', height: '100px', objectFit: 'cover' }}
                          onError={(e) => {
                            e.target.src = 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" width="100" height="100"><rect fill="%23e2e8f0" width="100" height="100"/><text fill="%2364748b" font-size="12" x="50%" y="50%" text-anchor="middle">Image</text></svg>';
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
              <button type="button" onClick={() => { setShowForm(false); setEditingId(null); setForm({ nom: '', adresse: '', ville: '', capacite: '', nbEtages: '', nbEntrees: '', adminId: '', images: [] }); setExistingImages([]); }} style={{ padding: '0.5rem 1rem', background: 'none', border: '1px solid #e2e8f0', borderRadius: '7px', fontFamily: 'inherit', fontSize: '0.8rem', color: '#64748b', cursor: 'pointer', transition: 'all 0.2s ease' }} onMouseEnter={(e) => { e.target.style.background = '#f1f5f9'; e.target.style.color = '#1e293b'; }} onMouseLeave={(e) => { e.target.style.background = 'none'; e.target.style.color = '#64748b'; }}>Annuler</button>
              <button type="submit" style={{ padding: '0.5rem 1.2rem', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', color: '#fff', border: 'none', borderRadius: '7px', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: '0 2px 8px rgba(59, 130, 246, 0.2)' }} onMouseEnter={(e) => { e.target.style.transform = 'translateY(-1px)'; e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)'; }} onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.2)'; }}>{editingId ? 'Enregistrer' : 'Creer'}</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ background: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #e2e8f0', background: 'linear-gradient(135deg, #f8fafc 0%, #f1f5f9 100%)' }}>
              <th style={{ padding: '1rem 1.2rem', textAlign: 'left', fontSize: '0.68rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Nom du Parking</th>
              <th style={{ padding: '1rem 1.2rem', textAlign: 'left', fontSize: '0.68rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Adresse</th>
              <th style={{ padding: '1rem 1.2rem', textAlign: 'left', fontSize: '0.68rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Admin</th>
              <th style={{ padding: '1rem 1.2rem', textAlign: 'left', fontSize: '0.68rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Status</th>
              <th style={{ padding: '1rem 1.2rem', textAlign: 'center', fontSize: '0.68rem', fontWeight: 700, color: '#475569', textTransform: 'uppercase', letterSpacing: '0.06em', width: '100px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {parkings.filter(p => {
              const matchesSearch = !search || p.nom.toLowerCase().includes(search.toLowerCase()) || p.adresse.toLowerCase().includes(search.toLowerCase());
              const matchesVille = !villeFilter || p.localisationParking === villeFilter;
              return matchesSearch && matchesVille;
            }).map(p => (
              <tr key={p.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s ease' }} onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={(e) => e.currentTarget.style.background = '#ffffff'}>
                <td style={{ padding: '1rem 1.2rem', fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>{p.nom}</td>
                <td style={{ padding: '1rem 1.2rem', fontSize: '0.82rem', color: '#64748b' }}>{p.adresse}</td>
                <td style={{ padding: '1rem 1.2rem', fontSize: '0.82rem', color: '#64748b' }}>{p.adminParkingNom || 'Non assigne'}</td>
                <td style={{ padding: '1rem 1.2rem' }}>
                  <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '0.25rem 0.7rem', borderRadius: '999px', background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)', color: '#ffffff' }}>Actif</span>
                </td>
                <td style={{ padding: '1rem 1.2rem', textAlign: 'center' }}>
                  <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                    <button onClick={() => startEdit(p)} style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', border: 'none', borderRadius: '6px', color: '#ffffff', fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: '0 2px 4px rgba(59, 130, 246, 0.2)' }} onMouseEnter={(e) => { e.target.style.transform = 'scale(1.1)'; e.target.style.boxShadow = '0 4px 8px rgba(59, 130, 246, 0.3)'; }} onMouseLeave={(e) => { e.target.style.transform = 'scale(1)'; e.target.style.boxShadow = '0 2px 4px rgba(59, 130, 246, 0.2)'; }}>✎</button>
                    <button onClick={() => deleteParking(p.id)} style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', border: 'none', borderRadius: '6px', color: '#ffffff', fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: '0 2px 4px rgba(239, 68, 68, 0.2)' }} onMouseEnter={(e) => { e.target.style.transform = 'scale(1.1)'; e.target.style.boxShadow = '0 4px 8px rgba(239, 68, 68, 0.3)'; }} onMouseLeave={(e) => { e.target.style.transform = 'scale(1)'; e.target.style.boxShadow = '0 2px 4px rgba(239, 68, 68, 0.2)'; }}>✕</button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

function AdminsTab() {
  const [admins, setAdmins] = useState([]);
  const [parkings, setParkings] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingAdminId, setEditingAdminId] = useState(null);
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [parkingFilter, setParkingFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 6;
  const [form, setForm] = useState({ nom: '', prenom: '', email: '', cin: '', numDeTelephone: '', motDePasse: '' });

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

  const handleAdminSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAdminId) {
        await api.put(`/super-admin/admin-parkings/${editingAdminId}`, form);
        toast.success('Admin mis a jour avec succes');
      } else {
        const generatedPassword = generatePassword();
        // Générer un numéro de téléphone valide (10 chiffres) si non fourni
        const phone = form.numDeTelephone && form.numDeTelephone.replace(/\D/g, '').length === 10 
          ? form.numDeTelephone.replace(/\D/g, '') 
          : '0' + Math.floor(Math.random() * 9000000000 + 1000000000).toString();
        const res = await api.post('/super-admin/admin-parkings', {
          ...form,
          motDePasse: generatedPassword,
          numDeTelephone: phone,
        });
        toast.success((t) => (
          <div>
            <div>Admin cree ! Mot de passe : <b>{generatedPassword}</b></div>
            <button onClick={() => { navigator.clipboard.writeText(generatedPassword); toast.dismiss(t.id); toast.success('Mot de passe copie !'); }} style={{ marginTop: '0.5rem', padding: '0.3rem 0.6rem', background: '#3b82f6', color: '#fff', border: 'none', borderRadius: '4px', cursor: 'pointer', fontSize: '0.75rem' }}>Copier le mot de passe</button>
          </div>
        ), { duration: 10000 });
      }
      setShowForm(false);
      setEditingAdminId(null);
      setForm({ nom: '', prenom: '', email: '', cin: '', numDeTelephone: '', motDePasse: '' });
      loadAdmins();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la sauvegarde');
    }
  };

  const deleteAdmin = async (id) => {
    if (!confirm('Supprimer cet admin ?')) return;
    try {
      await api.delete(`/super-admin/admin-parkings/${id}`);
      toast.success('Admin supprime');
      loadAdmins();
      loadParkings();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Erreur lors de la suppression');
    }
  };

  const generatePassword = () => {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789!@#$%';
    let pwd = '';
    for (let i = 0; i < 10; i++) pwd += chars.charAt(Math.floor(Math.random() * chars.length));
    return pwd;
  };

  const startEditAdmin = (admin) => {
    setEditingAdminId(admin.id);
    setForm({
      nom: admin.nom || '',
      prenom: admin.prenom || '',
      email: admin.email || '',
      cin: admin.cin || '',
      numDeTelephone: admin.numDeTelephone || '',
      motDePasse: '',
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
    <div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
        <button onClick={() => { setEditingAdminId(null); setForm({ nom: '', prenom: '', email: '', cin: '', numDeTelephone: '', motDePasse: '' }); setShowForm(!showForm); }} style={{ padding: '0.55rem 1.2rem', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', color: '#fff', border: 'none', borderRadius: '8px', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: '0 2px 8px rgba(59, 130, 246, 0.2)' }} onMouseEnter={(e) => { e.target.style.transform = 'translateY(-1px)'; e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)'; }} onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.2)'; }}>
          + Nouvel Admin
        </button>
      </div>

      {showForm && (
        <div style={{ background: '#ffffff', borderRadius: '12px', padding: '1.5rem', marginBottom: '1.5rem', border: '1px solid #e2e8f0', boxShadow: '0 4px 16px rgba(0,0,0,0.08)' }}>
          <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#1e293b', marginBottom: '1rem' }}>{editingAdminId ? 'Modifier un admin de parking' : 'Creer un admin de parking'}</h3>
          <form onSubmit={handleAdminSubmit}>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <input placeholder="Nom" value={form.nom} onChange={e => setForm({ ...form, nom: e.target.value })} required style={{ padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none' }} />
              <input placeholder="Prenom" value={form.prenom} onChange={e => setForm({ ...form, prenom: e.target.value })} required style={{ padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none' }} />
              <input placeholder="Email" type="email" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} required style={{ padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none' }} />
              <input placeholder="Telephone" value={form.numDeTelephone} onChange={e => setForm({ ...form, numDeTelephone: e.target.value })} required style={{ padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none' }} />
              <input placeholder="CIN" value={form.cin} onChange={e => setForm({ ...form, cin: e.target.value })} required style={{ padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none' }} />
              {editingAdminId && (
                <div style={{ display: 'flex', gap: '0.5rem', alignItems: 'center' }}>
                  <input placeholder="Nouveau mot de passe (laisser vide pour ne pas changer)" type="text" value={form.motDePasse} onChange={e => setForm({ ...form, motDePasse: e.target.value })} style={{ padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '7px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.85rem', outline: 'none', flex: 1 }} />
                  <button type="button" onClick={() => { const pwd = generatePassword(); setForm({ ...form, motDePasse: pwd }); toast.success(`Mot de passe genere : ${pwd}`); }} style={{ padding: '0.6rem 0.75rem', background: '#f59e0b', color: '#fff', border: 'none', borderRadius: '7px', fontFamily: 'inherit', fontSize: '0.75rem', fontWeight: 600, cursor: 'pointer', whiteSpace: 'nowrap' }}>Regenerer</button>
                </div>
              )}
            </div>
            <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'flex-end' }}>
              <button type="button" onClick={() => { setShowForm(false); setEditingAdminId(null); setForm({ nom: '', prenom: '', email: '', cin: '', numDeTelephone: '', motDePasse: '' }); }} style={{ padding: '0.5rem 1rem', background: 'none', border: '1px solid #e2e8f0', borderRadius: '7px', fontFamily: 'inherit', fontSize: '0.8rem', color: '#64748b', cursor: 'pointer', transition: 'all 0.2s ease' }} onMouseEnter={(e) => { e.target.style.background = '#f1f5f9'; e.target.style.color = '#1e293b'; }} onMouseLeave={(e) => { e.target.style.background = 'none'; e.target.style.color = '#64748b'; }}>Annuler</button>
              <button type="submit" style={{ padding: '0.5rem 1.2rem', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', color: '#fff', border: 'none', borderRadius: '7px', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: '0 2px 8px rgba(59, 130, 246, 0.2)' }} onMouseEnter={(e) => { e.target.style.transform = 'translateY(-1px)'; e.target.style.boxShadow = '0 4px 12px rgba(59, 130, 246, 0.3)'; }} onMouseLeave={(e) => { e.target.style.transform = 'translateY(0)'; e.target.style.boxShadow = '0 2px 8px rgba(59, 130, 246, 0.2)'; }}>{editingAdminId ? 'Enregistrer' : 'Creer'}</button>
            </div>
          </form>
        </div>
      )}

      <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
        <div style={{ flex: 1, minWidth: '220px', position: 'relative' }}>
          <span style={{ position: 'absolute', left: '0.75rem', top: '50%', transform: 'translateY(-50%)', color: '#64748b', fontSize: '0.85rem' }}>🔍</span>
          <input placeholder="Recherche..." value={search} onChange={e => { setSearch(e.target.value); setCurrentPage(1); }}
            style={{ width: '100%', padding: '0.6rem 0.75rem 0.6rem 2.2rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.82rem', outline: 'none' }} />
        </div>
        <select value={statusFilter} onChange={e => { setStatusFilter(e.target.value); setCurrentPage(1); }}
          style={{ padding: '0.6rem 0.75rem', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', color: '#1e293b', fontFamily: 'inherit', fontSize: '0.82rem', outline: 'none', minWidth: '160px' }}>
          <option value="">Status : Actif/Inactif</option>
          <option value="actif">Actif</option>
          <option value="inactif">Inactif</option>
        </select>
      </div>

      <div style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden', boxShadow: '0 8px 32px rgba(0,0,0,0.3)' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #e2e8f0', background: '#f8fafc' }}>
              <th style={{ padding: '1rem 1.2rem', textAlign: 'left', fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Nom</th>
              <th style={{ padding: '1rem 1.2rem', textAlign: 'left', fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Email</th>
              <th style={{ padding: '1rem 1.2rem', textAlign: 'left', fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Telephone</th>
              <th style={{ padding: '1rem 1.2rem', textAlign: 'left', fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Parking(s) Assigne(s)</th>
              <th style={{ padding: '1rem 1.2rem', textAlign: 'left', fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>Statut</th>
              <th style={{ padding: '1rem 1.2rem', textAlign: 'center', fontSize: '0.68rem', fontWeight: 700, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em', width: '100px' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {paginatedAdmins.map(a => {
              const assignedParkings = parkings.filter(p => p.adminParkingId === a.id).map(p => p.nom).join(', ');
              return (
                <tr key={a.id} style={{ borderBottom: '1px solid #f1f5f9', transition: 'background 0.2s ease' }} onMouseEnter={(e) => e.currentTarget.style.background = '#f8fafc'} onMouseLeave={(e) => e.currentTarget.style.background = '#ffffff'}>
                  <td style={{ padding: '1rem 1.2rem', fontSize: '0.85rem', fontWeight: 600, color: '#1e293b' }}>{a.prenom} {a.nom}</td>
                  <td style={{ padding: '1rem 1.2rem', fontSize: '0.82rem', color: '#64748b' }}>{a.email}</td>
                  <td style={{ padding: '1rem 1.2rem', fontSize: '0.82rem', color: '#64748b' }}>{a.numDeTelephone || '-'}</td>
                  <td style={{ padding: '1rem 1.2rem', fontSize: '0.82rem', color: '#64748b' }}>{assignedParkings || '-'}</td>
                  <td style={{ padding: '1rem 1.2rem' }}>
                    <span style={{ fontSize: '0.72rem', fontWeight: 600, padding: '0.25rem 0.7rem', borderRadius: '999px', background: a.active ? 'linear-gradient(135deg, #10b981 0%, #059669 100%)' : 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', color: '#ffffff' }}>
                      {a.active ? 'Actif' : 'Inactif'}
                    </span>
                  </td>
                  <td style={{ padding: '1rem 1.2rem', textAlign: 'center' }}>
                    <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center' }}>
                      <button onClick={() => startEditAdmin(a)} style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)', border: 'none', borderRadius: '6px', color: '#ffffff', fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: '0 2px 4px rgba(59, 130, 246, 0.2)' }} onMouseEnter={(e) => { e.target.style.transform = 'scale(1.1)'; e.target.style.boxShadow = '0 4px 8px rgba(59, 130, 246, 0.3)'; }} onMouseLeave={(e) => { e.target.style.transform = 'scale(1)'; e.target.style.boxShadow = '0 2px 4px rgba(59, 130, 246, 0.2)'; }}>✎</button>
                      <button onClick={() => deleteAdmin(a.id)} style={{ width: '28px', height: '28px', display: 'flex', alignItems: 'center', justifyContent: 'center', background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)', border: 'none', borderRadius: '6px', color: '#ffffff', fontSize: '0.8rem', cursor: 'pointer', transition: 'all 0.2s ease', boxShadow: '0 2px 4px rgba(239, 68, 68, 0.2)' }} onMouseEnter={(e) => { e.target.style.transform = 'scale(1.1)'; e.target.style.boxShadow = '0 4px 8px rgba(239, 68, 68, 0.3)'; }} onMouseLeave={(e) => { e.target.style.transform = 'scale(1)'; e.target.style.boxShadow = '0 2px 4px rgba(239, 68, 68, 0.2)'; }}>✕</button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.4rem', marginTop: '1.5rem' }}>
        {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
          <button key={page} onClick={() => setCurrentPage(page)}
            style={{
              width: '32px',
              height: '32px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              borderRadius: '6px',
              border: 'none',
              fontFamily: 'inherit',
              fontSize: '0.8rem',
              fontWeight: 600,
              cursor: 'pointer',
              background: currentPage === page ? '#3b82f6' : '#f8fafc',
              color: currentPage === page ? '#fff' : '#64748b',
            }}>
            {page}
          </button>
        ))}
        {totalPages > 1 && (
          <button onClick={() => setCurrentPage(p => Math.min(p + 1, totalPages))}
            style={{ width: '32px', height: '32px', display: 'flex', alignItems: 'center', justifyContent: 'center', borderRadius: '6px', border: 'none', fontFamily: 'inherit', fontSize: '0.8rem', fontWeight: 600, cursor: 'pointer', background: '#f8fafc', color: '#64748b' }}>
            {'\u00BB'}
          </button>
        )}
      </div>
    </div>
  );
}

function StatsTab() {
  const [stats, setStats] = useState([
    { label: 'Total Parkings', value: 0, color: '#3b82f6' },
    { label: 'Admins Actifs', value: 0, color: '#10b981' },
  ]);

  useEffect(() => {
    const loadStats = async () => {
      try {
        const [parkingsRes, adminsRes] = await Promise.all([
          api.get('/parkings').catch(() => ({ data: [] })),
          api.get('/super-admin/admin-parkings').catch(() => ({ data: [] })),
        ]);
        const parkings = Array.isArray(parkingsRes.data) ? parkingsRes.data : [];
        const admins = Array.isArray(adminsRes.data) ? adminsRes.data : [];
        const adminsActifs = admins.filter(a => a.active).length;
        setStats([
          { label: 'Total Parkings', value: parkings.length, color: '#3b82f6' },
          { label: 'Admins Actifs', value: adminsActifs, color: '#10b981' },
        ]);
      } catch {
        // keep defaults
      }
    };
    loadStats();
  }, []);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(220px, 1fr))', gap: '1.5rem' }}>
      {stats.map(s => (
        <div key={s.label} style={{ background: 'linear-gradient(135deg, #ffffff 0%, #f8fafc 100%)', borderRadius: '12px', padding: '2rem', boxShadow: '0 4px 16px rgba(0,0,0,0.08)', textAlign: 'center', border: '1px solid #e2e8f0', transition: 'all 0.2s ease' }} onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 8px 24px rgba(0,0,0,0.12)'; }} onMouseLeave={(e) => { e.currentTarget.style.transform = 'translateY(0)'; e.currentTarget.style.boxShadow = '0 4px 16px rgba(0,0,0,0.08)'; }}>
          <div style={{ fontSize: '2.5rem', fontWeight: 800, background: `linear-gradient(135deg, ${s.color} 0%, ${s.color}dd 100%)`, WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', backgroundClip: 'text', marginBottom: '0.5rem' }}>{s.value}</div>
          <div style={{ fontSize: '0.82rem', fontWeight: 600, color: '#64748b', textTransform: 'uppercase', letterSpacing: '0.06em' }}>{s.label}</div>
        </div>
      ))}
    </div>
  );
}

function SettingsTab() {
  return (
    <div style={{ background: '#ffffff', borderRadius: '12px', padding: '2rem', border: '1px solid #e2e8f0', color: '#64748b', textAlign: 'center' }}>
      Parametres du systeme - En cours de developpement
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
