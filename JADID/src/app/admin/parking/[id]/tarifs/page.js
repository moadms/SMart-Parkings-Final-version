"use client";

import { useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import toast from "react-hot-toast";

const API = "http://localhost:8080/api";

const THEME = {
  bg: "#f5f5f0",
  surface: "#ffffff",
  border: "#e5e5e0",
  text: "#1a1a1a",
  muted: "#6b7280",
  faint: "#9ca3af",
  accent: "#1a1a1a",
  blue: "#3b82f6",
  green: "#10b981",
  red: "#dc2626",
  cardRadius: "16px",
  btnRadius: "12px",
  inputBg: "#f9f9f7",
  inputBorder: "#e5e5e0",
};

const VEHICULE_TYPES = [
  { value: "STANDARD", label: "Standard" },
  { value: "HANDICAP", label: "Handicap" },
  { value: "ELECTRIQUE", label: "Électrique" },
  { value: "VIP", label: "VIP" },
  { value: "MOTO", label: "Moto" },
];

function IconArrowLeft({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="19" y1="12" x2="5" y2="12" /><polyline points="12 19 5 12 12 5" />
    </svg>
  );
}
function IconLayers({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polygon points="12 2 2 7 12 12 22 7 12 2" /><polyline points="2 17 12 22 22 17" /><polyline points="2 12 12 17 22 12" />
    </svg>
  );
}
function IconTag({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M20.59 13.41l-7.17 7.17a2 2 0 0 1-2.83 0L2 12V2h10l8.59 8.59a2 2 0 0 1 0 2.82z" /><line x1="7" y1="7" x2="7.01" y2="7" />
    </svg>
  );
}
function IconPlus({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <line x1="12" y1="5" x2="12" y2="19" /><line x1="5" y1="12" x2="19" y2="12" />
    </svg>
  );
}
function IconSave({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M19 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h11l5 5v11a2 2 0 0 1-2 2z" /><polyline points="17 21 17 13 7 13 7 21" /><polyline points="7 3 7 8 15 8" />
    </svg>
  );
}
function IconTrash({ size = 16 }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="3 6 5 6 21 6" /><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2" />
    </svg>
  );
}

export default function TarifsPage() {
  const { id } = useParams();
  const router = useRouter();
  const [parking, setParking] = useState(null);
  const [tarifs, setTarifs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [form, setForm] = useState({
    typeVehicule: "STANDARD",
    prixHeure: "",
    prixJour: "",
    prixMois: "",
    reduction: "",
  });

  const token = typeof window !== "undefined" ? localStorage.getItem("token") : "";

  const fetchData = async () => {
    try {
      const [pRes, tRes] = await Promise.all([
        fetch(`${API}/parkings/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
        fetch(`${API}/tarifs/parking/${id}`, { headers: { Authorization: `Bearer ${token}` } }),
      ]);
      if (pRes.ok) setParking(await pRes.json());
      if (tRes.ok) setTarifs(await tRes.json());
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!id) return;
    fetchData();
  }, [id, token]);

  const resetForm = () => {
    setForm({ typeVehicule: "STANDARD", prixHeure: "", prixJour: "", prixMois: "", reduction: "" });
    setEditingId(null);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.prixHeure || !form.prixJour || !form.prixMois) {
      toast.error("Les 3 prix sont obligatoires");
      return;
    }

    if (!editingId && tarifs.some((t) => t.typeVehicule === form.typeVehicule)) {
      toast.error("Un tarif pour ce type de véhicule existe déjà");
      return;
    }

    setSaving(true);
    const payload = {
      parkingId: Number(id),
      typeVehicule: form.typeVehicule,
      prixHeure: Number(form.prixHeure),
      prixJour: Number(form.prixJour),
      prixMois: Number(form.prixMois),
      reduction: form.reduction ? Number(form.reduction) : null,
    };

    try {
      const url = editingId ? `${API}/tarifs/${editingId}` : `${API}/tarifs`;
      const method = editingId ? "PUT" : "POST";
      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      });
      if (res.ok) {
        toast.success(editingId ? "Tarif mis à jour" : "Tarif créé");
        resetForm();
        await fetchData();
      } else {
        const err = await res.text();
        toast.error(`Erreur: ${err || res.status}`);
      }
    } catch (e) {
      toast.error("Erreur réseau");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (tarifId) => {
    if (!confirm("Supprimer ce tarif ?")) return;
    try {
      const res = await fetch(`${API}/tarifs/${tarifId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        toast.success("Tarif supprimé");
        setTarifs((prev) => prev.filter((t) => t.id !== tarifId));
      } else {
        toast.error("Erreur suppression");
      }
    } catch (e) {
      toast.error("Erreur réseau");
    }
  };

  const startEdit = (t) => {
    setEditingId(t.id);
    setForm({
      typeVehicule: t.typeVehicule || "STANDARD",
      prixHeure: t.prixHeure ?? "",
      prixJour: t.prixJour ?? "",
      prixMois: t.prixMois ?? "",
      reduction: t.reduction ?? "",
    });
  };

  const logout = () => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("token");
      localStorage.removeItem("role");
      localStorage.removeItem("userId");
      window.location.href = "/login";
    }
  };

  if (loading) {
    return (
      <main style={{ minHeight: "100vh", color: THEME.text, position: "relative", background: THEME.bg, fontFamily: "Inter, system-ui, sans-serif" }}>
        <HeaderSimple logout={logout} id={id} />
        <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "8rem 2rem", color: THEME.muted }}>Chargement...</div>
      </main>
    );
  }

  return (
    <main style={{ minHeight: "100vh", color: THEME.text, position: "relative", background: THEME.bg, paddingBottom: "3rem", fontFamily: "Inter, system-ui, sans-serif" }}>
      <HeaderSimple logout={logout} id={id} />

      <div style={{ maxWidth: "1100px", margin: "0 auto", padding: "8rem 2rem 2rem 2rem" }}>
        {/* Breadcrumb */}
        <div style={{ marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.5rem", fontSize: "0.85rem", color: THEME.faint }}>
          <Link href="/admin/dashboard" style={{ color: THEME.muted, textDecoration: "none" }}>Tableau de bord</Link>
          <span>/</span>
          <Link href={`/admin/parking/${id}`} style={{ color: THEME.muted, textDecoration: "none" }}>{parking?.nom || "Parking"}</Link>
          <span>/</span>
          <span style={{ color: THEME.text }}>Tarifs</span>
        </div>

        {/* Title */}
        <div style={{ marginBottom: "2.5rem" }}>
          <h1 style={{ fontSize: "2rem", fontWeight: 800, color: THEME.text, marginBottom: "0.25rem" }}>Tarifs — {parking?.nom}</h1>
          <div style={{ fontSize: "1rem", color: THEME.muted }}>Gérez les tarifs par type de véhicule</div>
        </div>

        {/* Tabs */}
        <div style={{ display: "flex", gap: "0.5rem", marginBottom: "2.5rem", borderBottom: `1px solid ${THEME.border}`, paddingBottom: "0.5rem" }}>
          <Link href={`/admin/parking/${id}`} style={{ textDecoration: "none" }}>
            <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.75rem 1.5rem", borderRadius: "12px", color: THEME.muted, fontSize: "0.9rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }} onMouseEnter={e => e.currentTarget.style.color = THEME.text}>
              <IconLayers size={18} /> Étages
            </div>
          </Link>
          <div style={{ display: "flex", alignItems: "center", gap: "0.6rem", padding: "0.75rem 1.5rem", borderRadius: "12px", background: "#1a1a1a", color: "#fff", fontSize: "0.9rem", fontWeight: 600 }}>
            <IconTag size={18} /> Tarifs
          </div>
        </div>

        {/* Content Grid */}
        <div style={{ display: "grid", gridTemplateColumns: "400px 1fr", gap: "2rem" }}>
          {/* Form Card */}
          <div style={{ background: THEME.surface, borderRadius: THEME.cardRadius, border: `1px solid ${THEME.border}`, padding: "2rem", height: "fit-content", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1.5rem", display: "flex", alignItems: "center", gap: "0.6rem" }}>
              <IconTag size={20} color={THEME.accent} />
              {editingId ? "Modifier le tarif" : "Nouveau tarif"}
            </h3>
            <form onSubmit={handleSubmit} style={{ display: "flex", flexDirection: "column", gap: "1.25rem" }}>
              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: THEME.muted, marginBottom: "0.5rem" }}>Type de véhicule</label>
                <select
                  value={form.typeVehicule}
                  onChange={(e) => setForm((f) => ({ ...f, typeVehicule: e.target.value }))}
                  style={{ width: "100%", padding: "0.75rem 1rem", borderRadius: "10px", border: `1px solid ${THEME.inputBorder}`, background: THEME.inputBg, color: THEME.text, fontSize: "0.9rem", outline: "none", cursor: 'pointer' }}
                >
                  {VEHICULE_TYPES.map((t) => (
                    <option key={t.value} value={t.value}>{t.label}</option>
                  ))}
                </select>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: THEME.muted, marginBottom: "0.5rem" }}>Prix Heure</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.prixHeure}
                    onChange={(e) => setForm((f) => ({ ...f, prixHeure: e.target.value }))}
                    style={{ width: "100%", padding: "0.75rem 1rem", borderRadius: "10px", border: `1px solid ${THEME.inputBorder}`, background: THEME.inputBg, color: THEME.text, fontSize: "0.9rem", outline: "none" }}
                    required
                  />
                </div>
                <div>
                  <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: THEME.muted, marginBottom: "0.5rem" }}>Prix Jour</label>
                  <input
                    type="number"
                    step="0.01"
                    min="0"
                    value={form.prixJour}
                    onChange={(e) => setForm((f) => ({ ...f, prixJour: e.target.value }))}
                    style={{ width: "100%", padding: "0.75rem 1rem", borderRadius: "10px", border: `1px solid ${THEME.inputBorder}`, background: THEME.inputBg, color: THEME.text, fontSize: "0.9rem", outline: "none" }}
                    required
                  />
                </div>
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: THEME.muted, marginBottom: "0.5rem" }}>Prix Mois (MAD)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={form.prixMois}
                  onChange={(e) => setForm((f) => ({ ...f, prixMois: e.target.value }))}
                  style={{ width: "100%", padding: "0.75rem 1rem", borderRadius: "10px", border: `1px solid ${THEME.inputBorder}`, background: THEME.inputBg, color: THEME.text, fontSize: "0.9rem", outline: "none" }}
                  required
                />
              </div>
              <div>
                <label style={{ display: "block", fontSize: "0.8rem", fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.05em", color: THEME.muted, marginBottom: "0.5rem" }}>Réduction (%)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  max="100"
                  value={form.reduction}
                  onChange={(e) => setForm((f) => ({ ...f, reduction: e.target.value }))}
                  style={{ width: "100%", padding: "0.75rem 1rem", borderRadius: "10px", border: `1px solid ${THEME.inputBorder}`, background: THEME.inputBg, color: THEME.text, fontSize: "0.9rem", outline: "none" }}
                  placeholder="0"
                />
              </div>
              <div style={{ display: "flex", gap: "0.75rem", marginTop: "0.5rem" }}>
                <button
                  type="submit"
                  disabled={saving}
                  style={{ flex: 1, padding: "0.8rem", border: "none", borderRadius: THEME.btnRadius, background: "#1a1a1a", color: "#fff", fontWeight: 600, fontSize: "0.9rem", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center", gap: "0.5rem", transition: "opacity 0.2s", opacity: saving ? 0.6 : 1 }}
                  onMouseEnter={e => e.currentTarget.style.opacity = '0.9'}
                  onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                >
                  <IconSave size={18} /> {saving ? "Enregistrement..." : (editingId ? "Mettre à jour" : "Créer")}
                </button>
                {editingId && (
                  <button
                    type="button"
                    onClick={resetForm}
                    style={{ padding: "0.8rem 1.25rem", border: `1px solid ${THEME.border}`, borderRadius: THEME.btnRadius, background: "transparent", color: THEME.muted, fontWeight: 600, fontSize: "0.9rem", cursor: "pointer", transition: "all 0.2s" }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = THEME.text; e.currentTarget.style.color = THEME.text; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = THEME.border; e.currentTarget.style.color = THEME.muted; }}
                  >
                    Annuler
                  </button>
                )}
              </div>
            </form>
          </div>

          {/* List Card */}
          <div style={{ background: THEME.surface, borderRadius: THEME.cardRadius, border: `1px solid ${THEME.border}`, padding: "2rem", boxShadow: "0 1px 3px rgba(0,0,0,0.04)" }}>
            <h3 style={{ fontSize: "1.1rem", fontWeight: 700, marginBottom: "1.5rem" }}>Tarifs existants ({tarifs.length})</h3>
            {tarifs.length === 0 ? (
              <div style={{ textAlign: "center", padding: "4rem 1rem", color: THEME.faint }}>
                <div style={{ marginBottom: '1rem' }}><IconTag size={40} /></div>
                Aucun tarif configuré pour ce parking.
                <div style={{ fontSize: "0.9rem", marginTop: "0.5rem" }}>Créez votre premier tarif à gauche.</div>
              </div>
            ) : (
              <div style={{ overflowX: "auto" }}>
                <table style={{ width: "100%", borderCollapse: "separate", borderSpacing: "0 0.5rem", fontSize: "0.9rem" }}>
                  <thead>
                    <tr>
                      <th style={{ textAlign: "left", padding: "1rem", color: THEME.muted, fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>Type</th>
                      <th style={{ textAlign: "right", padding: "1rem", color: THEME.muted, fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>Heure</th>
                      <th style={{ textAlign: "right", padding: "1rem", color: THEME.muted, fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>Jour</th>
                      <th style={{ textAlign: "right", padding: "1rem", color: THEME.muted, fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>Mois</th>
                      <th style={{ textAlign: "right", padding: "1rem", color: THEME.muted, fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>Réduc.</th>
                      <th style={{ textAlign: "center", padding: "1rem", color: THEME.muted, fontWeight: 700, textTransform: 'uppercase', fontSize: '0.75rem', letterSpacing: '0.05em' }}>Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {tarifs.map((t) => (
                      <tr key={t.id} style={{ background: '#f9f9f7', borderRadius: '12px' }}>
                        <td style={{ padding: "1rem", fontWeight: 700, color: THEME.text, borderTopLeftRadius: '12px', borderBottomLeftRadius: '12px' }}>{t.typeVehicule}</td>
                        <td style={{ padding: "1rem", textAlign: "right", color: THEME.text, fontWeight: 600 }}>{t.prixHeure?.toFixed(2)} MAD</td>
                        <td style={{ padding: "1rem", textAlign: "right", color: THEME.text, fontWeight: 600 }}>{t.prixJour?.toFixed(2)} MAD</td>
                        <td style={{ padding: "1rem", textAlign: "right", color: THEME.text, fontWeight: 600 }}>{t.prixMois?.toFixed(2)} MAD</td>
                        <td style={{ padding: "1rem", textAlign: "right" }}>
                          <span style={{ padding: '0.25rem 0.5rem', borderRadius: '6px', background: t.reduction ? '#dcfce7' : '#f3f4f6', color: t.reduction ? '#166534' : '#6b7280', fontSize: '0.8rem', fontWeight: 700 }}>
                            {t.reduction ? `${t.reduction}%` : "—"}
                          </span>
                        </td>
                        <td style={{ padding: "1rem", textAlign: "center", borderTopRightRadius: '12px', borderBottomRightRadius: '12px' }}>
                          <div style={{ display: "flex", gap: "0.5rem", justifyContent: "center" }}>
                            <button
                              onClick={() => startEdit(t)}
                              style={{ padding: "0.4rem 0.75rem", border: `1px solid ${THEME.border}`, borderRadius: "8px", background: "#fff", color: THEME.text, fontSize: "0.8rem", fontWeight: 700, cursor: "pointer", transition: 'all 0.2s' }}
                              onMouseEnter={e => { e.currentTarget.style.borderColor = THEME.text; e.currentTarget.style.background = '#f9f9f7'; }}
                              onMouseLeave={e => { e.currentTarget.style.borderColor = THEME.border; e.currentTarget.style.background = '#fff'; }}
                            >
                              Modifier
                            </button>
                            <button
                              onClick={() => handleDelete(t.id)}
                              style={{ padding: "0.4rem 0.75rem", border: "none", borderRadius: "8px", background: "#fee2e2", color: THEME.red, fontSize: "0.8rem", fontWeight: 700, cursor: "pointer", transition: 'opacity 0.2s' }}
                              onMouseEnter={e => e.currentTarget.style.opacity = '0.8'}
                              onMouseLeave={e => e.currentTarget.style.opacity = '1'}
                            >
                              <IconTrash size={14} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </div>
    </main>
  );
}

function HeaderSimple({ logout, id }) {
  return (
    <header style={{ position: "fixed", top: 0, left: 0, width: "100%", zIndex: 200, padding: "0 2rem", display: "flex", alignItems: "center", justifyContent: "space-between", height: "72px", background: "#1a1a1a", borderBottom: "1px solid #2d2d2d" }}>
      <div style={{ display: "flex", alignItems: "center", gap: "1rem" }}>
        <Image
          src="/images/logo.png"
          alt="Smart Parking"
          width={40}
          height={35}
          priority
          style={{ objectFit: 'contain' }}
        />
        <span style={{ fontWeight: 700, fontSize: "1.1rem", color: "#ffffff" }}>Smart Parking</span>
      </div>
      <nav style={{ display: "flex", gap: "1.5rem", alignItems: "center" }}>
        <Link href="/" style={{ color: "#9ca3af", textDecoration: "none", fontSize: "0.9rem", fontWeight: 500, transition: "color 0.2s" }} onMouseEnter={e => e.currentTarget.style.color = '#fff'}>Accueil</Link>
        <Link href="/admin/dashboard" style={{ color: "#9ca3af", textDecoration: "none", fontSize: "0.9rem", fontWeight: 500, transition: "color 0.2s" }} onMouseEnter={e => e.currentTarget.style.color = '#fff'}>Tableau de bord</Link>
        <Link href={`/admin/parking/${id}`} style={{ color: "#9ca3af", textDecoration: "none", fontSize: "0.9rem", fontWeight: 500, transition: "color 0.2s" }} onMouseEnter={e => e.currentTarget.style.color = '#fff'}>Parking</Link>
        <button onClick={logout} style={{ padding: "0.6rem 1.25rem", border: "1px solid #374151", borderRadius: "10px", color: "#fff", background: "none", fontSize: "0.85rem", fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }} onMouseEnter={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#1a1a1a'; }}>Déconnexion</button>
      </nav>
    </header>
  );
}
